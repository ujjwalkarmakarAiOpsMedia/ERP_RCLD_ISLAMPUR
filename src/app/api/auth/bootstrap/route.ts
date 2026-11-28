import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { hash } from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
function matchesSecret(provided: string, expected: string) {
  const left = Buffer.from(provided); const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}
export async function POST(request: Request) {
  const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD;
  const name = process.env.SUPER_ADMIN_NAME?.trim();
  const token = process.env.SUPER_ADMIN_BOOTSTRAP_TOKEN;
  if (!email || !password || password.length < 8 || !name || !token)
    return NextResponse.json({ error: "Initial administrator setup is not configured.", code: "BOOTSTRAP_NOT_CONFIGURED" }, { status: 503 });
  const authorization = request.headers.get("authorization") ?? "";
  const provided = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!provided || !matchesSecret(provided, token))
    return NextResponse.json({ error: "Not authorized.", code: "UNAUTHORIZED" }, { status: 401 });
  try {
    await connectToDatabase();
    if (await User.exists({ role: "SUPER_ADMIN" }))
      return NextResponse.json({ error: "A Super Admin already exists. Initial setup is permanently closed.", code: "ALREADY_BOOTSTRAPPED" }, { status: 409 });
    await User.create({ name, email, passwordHash: await hash(password, 12), role: "SUPER_ADMIN", status: "ACTIVE", permissions: [] });
    return NextResponse.json({ ok: true, message: "Initial Super Admin created. Remove all SUPER_ADMIN_* bootstrap environment variables and redeploy now." }, { status: 201 });
  } catch (error) {
    console.error("[auth/bootstrap]", error instanceof Error ? error.message : "unknown_error");
    return NextResponse.json({ error: "Initial administrator could not be created. Check database connectivity and whether this email already exists.", code: "BOOTSTRAP_FAILED" }, { status: 503 });
  }
}