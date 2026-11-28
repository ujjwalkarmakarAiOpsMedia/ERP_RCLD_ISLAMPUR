import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import IdCardTemplate from "@/models/IdCardTemplate";

export const runtime = "nodejs";
const field = z.object({
  key: z.string().min(1).max(40), label: z.string().min(1).max(60),
  x: z.number().min(0).max(100), y: z.number().min(0).max(100), width: z.number().min(1).max(100),
  fontSize: z.number().min(6).max(48), color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  weight: z.enum(["normal","bold"]), align: z.enum(["left","center","right"]), visible: z.boolean()
});
const bodySchema = z.object({
  key: z.string().regex(/^[a-z0-9-]{2,50}$/), name: z.string().min(2).max(100),
  courseMatcher: z.string().min(2).max(100), background: z.string().regex(/^\\/assets\\/icardtemplates\\/[A-Za-z0-9%._ -]+$/, "Template background must be an institute asset."),
  width: z.number().int().min(300).max(2400), height: z.number().int().min(500).max(3600),
  photo: z.object({x:z.number().min(0).max(100),y:z.number().min(0).max(100),width:z.number().min(1).max(100),height:z.number().min(1).max(100)}),
  fields: z.array(field).max(30), active: z.boolean()
});
export async function GET() {
  try {
    const user = await requireUser();
    await connectToDatabase();
    const templates = await IdCardTemplate.find(user.role === "SUPER_ADMIN" ? {} : {active:true}).sort({name:1}).lean();
    return NextResponse.json({items: templates.map(t=>({...t,id:String(t._id)}))});
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    return NextResponse.json({error:message==="UNAUTHENTICATED"?"Authentication required.":"Unable to load ID card templates."},{status:message==="UNAUTHENTICATED"?401:500});
  }
}
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (user.role !== "SUPER_ADMIN") return NextResponse.json({error:"Only the super admin can manage ID card templates."},{status:403});
    const parsed = bodySchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({error:"Invalid template settings.",issues:parsed.error.flatten()},{status:400});
    await connectToDatabase();
    const data = parsed.data;
    const saved = await IdCardTemplate.findOneAndUpdate(
      {key:data.key},
      {...data,updatedBy:new mongoose.Types.ObjectId(user.id)},
      {upsert:true,new:true,runValidators:true,setDefaultsOnInsert:true}
    ).lean();
    return NextResponse.json({ok:true,item:{...saved,id:String(saved?._id)}});
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    return NextResponse.json({error:message==="UNAUTHENTICATED"?"Authentication required.":"Unable to save template."},{status:message==="UNAUTHENTICATED"?401:500});
  }
}
