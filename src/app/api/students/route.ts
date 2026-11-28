import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import Student from "@/models/Student";
import StudentIdentifier from "@/models/StudentIdentifier";
import Enrollment from "@/models/Enrollment";
export const runtime="nodejs";
const querySchema=z.object({q:z.string().trim().max(100).optional(),page:z.coerce.number().int().min(1).max(10000).default(1)});
export async function GET(request:Request){
  try{
    await requirePermission("students.read");
    const params=Object.fromEntries(new URL(request.url).searchParams.entries());
    const parsed=querySchema.safeParse(params);
    if(!parsed.success)return NextResponse.json({error:"Invalid search parameters."},{status:400});
    await connectToDatabase();
    const {q,page}=parsed.data; const limit=25;
    let filter:Record<string,unknown>={status:{$ne:"ARCHIVED"}};
    if(q){
      const escaped=q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
      const regex=new RegExp(escaped,"i");
      const matched=await StudentIdentifier.find({normalizedCode:regex}).select("studentId").limit(100).lean();
      filter={$and:[{status:{$ne:"ARCHIVED"}},{$or:[{fullName:regex},{fatherName:regex},{phoneNumbers:regex},{_id:{$in:matched.map(x=>x.studentId)}}]}]};
    }
    const [students,total]=await Promise.all([
      Student.find(filter).sort({createdAt:-1}).skip((page-1)*limit).limit(limit).select("fullName fatherName phoneNumbers status createdAt").lean(),
      Student.countDocuments(filter)
    ]);
    const ids=students.map(s=>s._id);
    const [codes,enrollments]=await Promise.all([
      StudentIdentifier.find({studentId:{$in:ids}}).select("studentId code type isPrimary").lean(),
      Enrollment.find({studentId:{$in:ids},status:"ACTIVE"}).select("studentId courseNameSnapshot registrationCode").lean()
    ]);
    return NextResponse.json({items:students.map(s=>({...s,id:String(s._id),identifiers:codes.filter(c=>String(c.studentId)===String(s._id)).map(c=>({code:c.code,type:c.type,primary:c.isPrimary})),activeEnrollments:enrollments.filter(e=>String(e.studentId)===String(s._id)).map(e=>({course:e.courseNameSnapshot,registrationCode:e.registrationCode}))})),pagination:{page,limit,total,pages:Math.ceil(total/limit)}});
  }catch(error){
    const message=error instanceof Error?error.message:"";
    if(message==="UNAUTHENTICATED")return NextResponse.json({error:"Authentication required."},{status:401});
    if(message==="FORBIDDEN")return NextResponse.json({error:"You do not have permission to view students."},{status:403});
    return NextResponse.json({error:"Unable to load student records."},{status:500});
  }
}

const createSchema=z.object({fullName:z.string().trim().min(2).max(160),fatherName:z.string().trim().max(160).optional().default(""),phone:z.string().trim().max(30).optional().default(""),email:z.string().trim().email().optional().or(z.literal("")),dateOfBirth:z.string().optional().default(""),gender:z.enum(["M","F","OTHER","UNSPECIFIED"]).default("UNSPECIFIED"),address:z.string().trim().max(2000).optional().default(""),qualification:z.string().trim().max(120).optional().default(""),identifier:z.string().trim().max(80).optional().default("")});
export async function POST(request:Request){
 try{
  const actor=await requirePermission("students.create");
  const parsed=createSchema.safeParse(await request.json());
  if(!parsed.success)return NextResponse.json({error:"Check the required student fields and try again.",issues:parsed.error.flatten()},{status:400});
  await connectToDatabase();
  const data=parsed.data;
  const normalized=data.identifier.replace(/\s+/g,"").toUpperCase();
  if(normalized&&await StudentIdentifier.exists({normalizedCode:normalized}))return NextResponse.json({error:"This registration/legacy code is already linked to another record."},{status:409});
  const student=await Student.create({fullName:data.fullName,fatherName:data.fatherName||undefined,phoneNumbers:data.phone?[data.phone]:[],email:data.email||undefined,dateOfBirth:data.dateOfBirth?new Date(data.dateOfBirth):undefined,gender:data.gender,address:data.address||undefined,qualification:data.qualification||undefined,source:"MANUAL",createdBy:new mongoose.Types.ObjectId(actor.id),updatedBy:new mongoose.Types.ObjectId(actor.id)});
  try{if(normalized)await StudentIdentifier.create({studentId:student._id,code:data.identifier,normalizedCode:normalized,type:"REGISTRATION",source:"MANUAL",isPrimary:true});}
  catch(error){await Student.deleteOne({_id:student._id});throw error;}
  return NextResponse.json({ok:true,id:String(student._id)},{status:201});
 }catch(error){
  const message=error instanceof Error?error.message:"";
  if(message==="UNAUTHENTICATED")return NextResponse.json({error:"Authentication required."},{status:401});
  if(message==="FORBIDDEN")return NextResponse.json({error:"You do not have permission to create student records."},{status:403});
  console.error("[students/create]",message);
  return NextResponse.json({error:"Unable to create student record. Check duplicate registration codes and database availability."},{status:500});
 }
}