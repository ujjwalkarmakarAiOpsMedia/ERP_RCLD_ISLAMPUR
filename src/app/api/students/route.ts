import { NextResponse } from "next/server";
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
