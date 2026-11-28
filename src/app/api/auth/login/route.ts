import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { createSession } from "@/lib/auth";
import User from "@/models/User";
import LoginAttempt, { type LoginAttemptDocument } from "@/models/LoginAttempt";
import { compare } from "bcryptjs";
import { createHash } from "node:crypto";

export const runtime = "nodejs";
const schema = z.object({ identifier: z.string().trim().min(1).max(160), password: z.string().min(1).max(200) });
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 8;

export async function POST(request: Request) {
  try {
    const body = schema.safeParse(await request.json());
    if (!body.success) return NextResponse.json({ error: "Invalid sign-in details." }, { status: 400 });
    await connectToDatabase();
    const identifier = body.data.identifier.toLowerCase();
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const key = createHash("sha256").update(`${ip}:${identifier}`).digest("hex");
    const attempt = await LoginAttempt.findOne({ key }).lean<LoginAttemptDocument | null>();
    if (attempt?.lockedUntil && new Date(attempt.lockedUntil).getTime() > Date.now()) {
      return NextResponse.json({ error: "Unable to sign in. Try again later." }, { status: 429 });
    }

    const user = await User.findOne({ $or: [{ email: identifier }, { employeeCode: identifier.toUpperCase() }] })
      .select("+passwordHash name email role status sessionVersion");
    const passwordOk = user ? await compare(body.data.password, user.passwordHash) : false;
    if (!user || !passwordOk || user.status !== "ACTIVE") {
      const now = new Date();
      const sameWindow = attempt && now.getTime() - new Date(attempt.windowStartedAt).getTime() < WINDOW_MS;
      const failures = sameWindow ? attempt.failures + 1 : 1;
      await LoginAttempt.findOneAndUpdate({ key }, {
        $set: { failures, windowStartedAt: sameWindow ? attempt.windowStartedAt : now,
          lockedUntil: failures >= MAX_FAILURES ? new Date(now.getTime() + WINDOW_MS) : null,
          expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000) }
      }, { upsert: true, new: true, setDefaultsOnInsert: true });
      return NextResponse.json({ error: "Unable to sign in with those details." }, { status: 401 });
    }

    await LoginAttempt.deleteOne({ key });
    user.lastLoginAt = new Date();
    await user.save();
    await createSession({ id: String(user._id), role: user.role, sessionVersion: user.sessionVersion });
    return NextResponse.json({ ok: true, redirectTo: "/dashboard" });
  } catch {
    return NextResponse.json({ error: "Sign-in service is temporarily unavailable." }, { status: 500 });
  }
}
