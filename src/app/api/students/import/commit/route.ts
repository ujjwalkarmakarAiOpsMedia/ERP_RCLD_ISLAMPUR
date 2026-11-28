import {NextResponse} from "next/server";
import mongoose from "mongoose";
import {requirePermission} from "@/lib/auth";
import {connectToDatabase} from "@/lib/db";
import Student,{type StudentDocument} from "@/models/Student";
import StudentIdentifier from "@/models/StudentIdentifier";
import Enrollment from "@/models/Enrollment";
import StudentMaster,{type StudentMasterDocument} from "@/models/StudentMaster";
import StudentEnrollment from "@/models/StudentEnrollment";
import StudentFeePayment from "@/models/StudentFeePayment";
import StudentImportStaging from "@/models/StudentImportStaging";
import ImportLog from "@/models/ImportLog";
import FeeLedgerEntry from "@/models/FeeLedgerEntry";
import {courseFeeForLegacyLabel,normalizeLegacyCode} from "@/lib/import/student-import";
import {buildStudentPreview,buildPaymentPreview} from "@/lib/import/workbook";
export const runtime="nodejs";export const maxDuration=300;
const batches=<T,>(a:T[],n=300)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,(i+1)*n));
const identity=(name:string,father:string)=>((name||"").trim().replace(/\s+/g," ").toUpperCase()+"|"+(father||"").trim().replace(/\s+/g," ").toUpperCase());
const date=(v:unknown)=>{if(!v)return undefined;const d=new Date(String(v));return Number.isNaN(d.getTime())?undefined:d;};
const category=(course:string)=>/^(SM-|SC-|ROBOTICS)/i.test(course)?"CODING_FOR_KIDS":course.toUpperCase().startsWith("DOM")?"DIPLOMA":course.toUpperCase();
export async function POST(request:Request){
 let actorId="";
 try{
  const actor=await requirePermission("students.create");actorId=actor.id;const body=await request.json() as {batchId?:string};if(!body.batchId)return NextResponse.json({error:"A staged batchId is required."},{status:400});
  await connectToDatabase();const stages=await StudentImportStaging.find({batchId:body.batchId,createdBy:actor.id}).sort({kind:1,chunkNo:1}).lean();const meta=stages.find(x=>x.kind==="META");if(!meta)return NextResponse.json({error:"Import staging batch was not found."},{status:404});if(meta.status==="COMMITTED")return NextResponse.json({success:true,alreadyCommitted:true,stats:meta.counts});
  const lock=await StudentImportStaging.findOneAndUpdate({batchId:body.batchId,kind:"META",status:"PREVIEWED",createdBy:actor.id},{$set:{status:"COMMITTING"}},{new:true});
  if(!lock)return NextResponse.json({error:"This import batch is already being committed or is no longer available."},{status:409});
  await StudentImportStaging.updateMany({batchId:body.batchId,createdBy:actor.id},{$set:{status:"COMMITTING"}});
  const students=(stages.flatMap(x=>x.kind==="STUDENTS"?x.studentRows:[]) as ReturnType<typeof buildStudentPreview>[number][]).sort((a,b)=>String(a.admissionDate||"").localeCompare(String(b.admissionDate||"")));const payments=stages.flatMap(x=>x.kind==="PAYMENTS"?x.paymentRows:[]) as ReturnType<typeof buildPaymentPreview>[number][];
  const stats={studentsCreated:0,studentsMatched:0,enrollmentsCreated:0,legacyStudentsCreated:0,paymentsCreated:0,duplicatePaymentsSkipped:0,errors:[] as string[]};
  const studentByCode=new Map<string,{studentId:mongoose.Types.ObjectId;masterId:mongoose.Types.ObjectId}>();
  for(const chunk of batches(students)){
   for(const row of chunk){
    try{
     const code=normalizeLegacyCode(row.registrationCode);const name=String(row.fullName||"").trim();const father=String(row.fatherName||"").trim();if(!code||!name)continue;
     const linked=await StudentIdentifier.findOne({normalizedCode:code}).select("studentId").lean();
     let master:mongoose.HydratedDocument<StudentMasterDocument>|null=null;let student:mongoose.HydratedDocument<StudentDocument>|null=null;
     if(linked){student=await Student.findById(linked.studentId);if(student){master=student.masterId?await StudentMaster.findById(student.masterId):null;stats.studentsMatched++;}}
     const identityKey=identity(name,father);
     if(!master)master=await StudentMaster.findOne({identityKey});
     if(!student&&master?.studentId)student=await Student.findById(master.studentId);
     if(!master){master=await StudentMaster.create({fullName:name,fatherName:father,identityKey,primaryStCode:code,currentStCode:code,currentAdmissionDate:date(row.admissionDate),allRegistrationCodes:[code],previousCodes:[]});}
     if(!student){student=await Student.create({fullName:name,fatherName:father||undefined,dateOfBirth:date(row.dateOfBirth),gender:row.gender==="M"?"M":row.gender==="F"?"F":"UNSPECIFIED",phoneNumbers:row.phoneNumbers||[],mobileNumber:row.mobileNumber||undefined,guardianContactNumber:row.guardianContactNumber||undefined,address:row.address||undefined,wardVillage:row.parsedAddress?.wardVillage||undefined,postOffice:row.parsedAddress?.postOffice||undefined,policeStation:row.parsedAddress?.policeStation||undefined,district:row.parsedAddress?.district||undefined,pinCode:row.parsedAddress?.pinCode||undefined,qualification:row.qualification||undefined,regnNo:code,normalizedStCode:code,admissionDate:date(row.admissionDate),formNumber:row.formNumber||undefined,masterId:master._id,source:"IMPORT",sourceReferences:[body.batchId],legacyStatus:"CURRENT"});master.studentId=student._id;stats.studentsCreated++;}
     if(!linked){await StudentIdentifier.updateOne({normalizedCode:code},{$setOnInsert:{studentId:student._id,code,normalizedCode:code,type:"LEGACY_STUDENT",source:"IMPORT",isPrimary:!master.primaryStCode}},{upsert:true});}
     const course=String(row.courseLabel||"Previous Course (Legacy)").trim();const fee=courseFeeForLegacyLabel(course);const adm=date(row.admissionDate);
     const existing=await StudentEnrollment.findOne({stCode:code,course});
     let enrollment=existing;
     if(!enrollment){enrollment=await StudentEnrollment.create({studentId:student._id,masterId:master._id,stCode:code,course,courseCategory:category(course),semesterLabel:course,admissionDate:adm,feeConfig:{totalFeePaise:fee.totalFeePaise},summary:{totalFeePaise:fee.totalFeePaise??0,totalPaidPaise:0,dueAmountPaise:fee.totalFeePaise??0,feeStatus:fee.totalFeePaise===0?"Paid":"Not Paid"},source:"IMPORT"});stats.enrollmentsCreated++;}
     await Enrollment.updateOne({studentId:student._id,registrationCode:code},{$setOnInsert:{studentId:student._id,courseNameSnapshot:course,registrationCode:code,admissionDate:adm,status:"ACTIVE",source:"IMPORT",sourceReference:body.batchId}},{upsert:true});
     const codes=[...new Set([...(master.allRegistrationCodes||[]),code])];const latestIsNew=!master.currentAdmissionDate||(!!adm&&adm.getTime()>new Date(master.currentAdmissionDate).getTime());
     const current=latestIsNew?code:(master.currentStCode||code);const previous=codes.filter(x=>x!==current);
     await StudentMaster.updateOne({_id:master._id},{$set:{currentStCode:current,currentAdmissionDate:latestIsNew?adm:master.currentAdmissionDate,allRegistrationCodes:codes,previousCodes:previous,studentId:student._id},$addToSet:{enrollments:{stCode:code,course,enrollmentId:enrollment._id,admissionDate:adm}}});
     await Student.updateOne({_id:student._id},{$set:{masterId:master._id,normalizedStCode:current,regnNo:current,previousCodes:previous,currentCourse:latestIsNew?course:student.currentCourse,admissionDate:latestIsNew?adm:student.admissionDate}});
     studentByCode.set(code,{studentId:student._id,masterId:master._id});
    }catch(e){stats.errors.push("Student row "+row.sourceRow+": "+(e instanceof Error?e.message:"write failed"));}
   }
  }
  for(const paymentChunk of batches(payments,300)){
   const paymentOps:Parameters<typeof StudentFeePayment.bulkWrite>[0]=[];const ledgerDocs:Parameters<typeof FeeLedgerEntry.bulkWrite>[0]=[];
   for(const row of paymentChunk){
    try{
     const code=normalizeLegacyCode(row.registrationCode);if(!code||!row.normalizedPaymentKey||!row.paymentDate){stats.errors.push("Payment row "+row.sourceRow+": missing registration code, payment key or payment date.");continue;}
     const priorPayment=await StudentFeePayment.findOne({normalizedPaymentKey:row.normalizedPaymentKey}).lean();if(priorPayment){if(!await FeeLedgerEntry.exists({sourceFile:row.normalizedPaymentKey,sourceRow:1}))await FeeLedgerEntry.create({studentId:priorPayment.studentId,enrollmentId:priorPayment.enrollmentId,studentIdentifier:code,kind:"PAYMENT",amountPaise:priorPayment.amountPaid,paidAt:priorPayment.paymentDate,receiptNumber:priorPayment.mrNo,paymentMethod:"UNKNOWN",source:"IMPORT",sourceFile:row.normalizedPaymentKey,sourceRow:1,createdBy:new mongoose.Types.ObjectId(actor.id)});stats.duplicatePaymentsSkipped++;continue;}
     let link=studentByCode.get(code);
     if(!link){const identifier=await StudentIdentifier.findOne({normalizedCode:code}).select("studentId").lean();if(identifier){const linkedStudent=await Student.findById(identifier.studentId).select("masterId fullName fatherName").lean();let masterId=linkedStudent?.masterId as mongoose.Types.ObjectId|undefined;if(linkedStudent&&!masterId){const identityKey=identity(linkedStudent.fullName,linkedStudent.fatherName||"");let master=await StudentMaster.findOne({identityKey});if(!master)master=await StudentMaster.create({fullName:linkedStudent.fullName,fatherName:linkedStudent.fatherName||"",identityKey,primaryStCode:code,currentStCode:code,allRegistrationCodes:[code],previousCodes:[]});master.studentId=identifier.studentId;await master.save();masterId=master._id as mongoose.Types.ObjectId;await Student.updateOne({_id:identifier.studentId},{$set:{masterId}});}if(masterId)link={studentId:identifier.studentId as mongoose.Types.ObjectId,masterId};}}
     if(!link){
      const name=String(row.studentName||"Unknown Legacy Student").trim();const key=identity(name,"");let master=await StudentMaster.findOne({identityKey:key});if(!master)master=await StudentMaster.create({fullName:name,fatherName:"",identityKey:key,primaryStCode:code,currentStCode:code,allRegistrationCodes:[code],previousCodes:[]});
      let student=master.studentId?await Student.findById(master.studentId):null;if(!student){student=await Student.create({fullName:name,regnNo:code,normalizedStCode:code,masterId:master._id,source:"IMPORT",sourceReferences:[body.batchId],legacyStatus:"LEGACY"});master.studentId=student._id;await master.save();stats.legacyStudentsCreated++;}
      await StudentIdentifier.updateOne({normalizedCode:code},{$setOnInsert:{studentId:student._id,code,normalizedCode:code,type:"LEGACY_STUDENT",source:"IMPORT"}},{upsert:true});link={studentId:student._id,masterId:master._id};
     }
     let enrollment=await StudentEnrollment.findOne({stCode:code});if(!enrollment){const existingEnrollment=await Enrollment.findOne({registrationCode:code}).lean();const legacyCourse=existingEnrollment?.courseNameSnapshot||"Previous Course (Legacy)";const legacyFee=courseFeeForLegacyLabel(legacyCourse);enrollment=await StudentEnrollment.create({studentId:link.studentId,masterId:link.masterId,stCode:code,course:legacyCourse,courseCategory:category(legacyCourse),semesterLabel:legacyCourse,admissionDate:existingEnrollment?.admissionDate,feeConfig:{totalFeePaise:legacyFee.totalFeePaise},summary:{totalFeePaise:legacyFee.totalFeePaise??0,totalPaidPaise:0,dueAmountPaise:legacyFee.totalFeePaise??0,feeStatus:"Not Paid"},status:existingEnrollment?"ACTIVE":"LEGACY",source:"IMPORT"});}
     const payment={normalizedPaymentKey:row.normalizedPaymentKey,financialYear:row.financialYear||"UNKNOWN",mrNo:row.mrNo||"0",normalizedStCode:code,amountPaid:row.amountPaid,paymentDate:new Date(row.paymentDate),enrollmentId:enrollment._id,studentId:link.studentId,sourceRow:row.sourceRow,sourceFile:body.batchId};
     paymentOps.push({updateOne:{filter:{normalizedPaymentKey:row.normalizedPaymentKey},update:{$setOnInsert:payment},upsert:true}});
     ledgerDocs.push({insertOne:{document:{studentId:link.studentId,enrollmentId:enrollment._id,studentIdentifier:code,kind:"PAYMENT",amountPaise:row.amountPaid,paidAt:new Date(row.paymentDate),receiptNumber:row.mrNo,paymentMethod:"UNKNOWN",source:"IMPORT",sourceFile:row.normalizedPaymentKey,sourceRow:1,createdBy:new mongoose.Types.ObjectId(actor.id)}}});
    }catch(e){stats.errors.push("Payment row "+row.sourceRow+": "+(e instanceof Error?e.message:"write failed"));}
   }
   if(paymentOps.length){
    const result=await StudentFeePayment.bulkWrite(paymentOps,{ordered:false});
    const insertedIndexes=new Set(Object.keys(result.upsertedIds||{}).map(Number));
    const ledgerOps=ledgerDocs.filter((_,index)=>insertedIndexes.has(index));
    if(ledgerOps.length)await FeeLedgerEntry.bulkWrite(ledgerOps,{ordered:false});
    stats.paymentsCreated+=result.upsertedCount||0;
    stats.duplicatePaymentsSkipped+=paymentOps.length-(result.upsertedCount||0);
   }
  }
  const paidByEnrollment=await FeeLedgerEntry.aggregate([{$match:{kind:"PAYMENT"}},{$group:{_id:"$enrollmentId",paid:{$sum:"$amountPaise"}}}]);const paidMap=new Map(paidByEnrollment.map(x=>[String(x._id),x.paid]));
  const allEnrollments=await StudentEnrollment.find({}).select("_id studentId summary feeConfig").lean();const totals=new Map<string,{fee:number;paid:number}>();
  for(const en of allEnrollments){const fee=Number(en.feeConfig?.totalFeePaise??0);const paid=Number(paidMap.get(String(en._id))??0);const due=Math.max(0,fee-paid);await StudentEnrollment.updateOne({_id:en._id},{$set:{"summary.totalFeePaise":fee,"summary.totalPaidPaise":paid,"summary.dueAmountPaise":due,"summary.feeStatus":due===0?"Paid":paid>0?"Partial":"Not Paid"}});const k=String(en.studentId);const t=totals.get(k)||{fee:0,paid:0};t.fee+=fee;t.paid+=paid;totals.set(k,t);}
  for(const [id,t] of totals){const due=Math.max(0,t.fee-t.paid);await Student.updateOne({_id:id},{$set:{totalFee:t.fee/100,totalPaid:t.paid/100,dueAmount:due/100,feeStatus:due===0?"Paid":t.paid>0?"Partial":"Not Paid"}});}
  const summary={...stats,studentRows:students.length,paymentRows:payments.length};await StudentImportStaging.updateMany({batchId:body.batchId},{$set:{status:"COMMITTED",committedAt:new Date()}});await ImportLog.create({batchId:body.batchId,fileName:meta.fileName,actorId:actor.id,status:"COMMITTED",stats:summary,warnings:meta.warnings||[],completedAt:new Date()});
  return NextResponse.json({success:true,batchId:body.batchId,stats:summary});
 }catch(error){const m=error instanceof Error?error.message:"";if(m==="UNAUTHENTICATED")return NextResponse.json({error:"Authentication required."},{status:401});if(m==="FORBIDDEN")return NextResponse.json({error:"Import permission required."},{status:403});console.error("[import/commit]",error);return NextResponse.json({error:"Import commit failed. Review server logs and staged rows."},{status:500});}
}
