import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import Student from "@/models/Student";
import IdCardCounter from "@/models/IdCardCounter";
export const runtime="nodejs";
export async function POST(_request:Request,{params}:{params:Promise<{id:string}>}) {
 try {
  const user=await requireUser();
  if(user.role!=="SUPER_ADMIN"&&!user.permissions.includes("students.update"))return NextResponse.json({error:"You do not have permission to issue ID cards."},{status:403});
  const {id}=await params;if(!mongoose.isValidObjectId(id))return NextResponse.json({error:"Invalid student ID."},{status:400});
  await connectToDatabase();
  const student=await Student.findById(id);if(!student)return NextResponse.json({error:"Student not found."},{status:404});
  if(student.idCardNumber)return NextResponse.json({idCardNumber:student.idCardNumber,existing:true});
  const counter=await IdCardCounter.findOneAndUpdate({key:"RCLD/ID-NO"},{$inc:{value:1}},{upsert:true,new:true,setDefaultsOnInsert:true});
  const number="RCLD/ID-NO/"+String(counter.value).padStart(4,"0");
  const assigned=await Student.findOneAndUpdate({_id:id,$or:[{idCardNumber:{$exists:false}},{idCardNumber:null},{idCardNumber:""}]},{$set:{idCardNumber:number}},{new:true});
  if(!assigned){const latest=await Student.findById(id).select("idCardNumber").lean();return NextResponse.json({idCardNumber:latest?.idCardNumber||null,existing:true});}
  return NextResponse.json({idCardNumber:number,existing:false});
 } catch(error) {
  const message=error instanceof Error?error.message:"";
  return NextResponse.json({error:message==="UNAUTHENTICATED"?"Authentication required.":"Unable to assign ID card number."},{status:message==="UNAUTHENTICATED"?401:500});
 }
}
