import {notFound,redirect} from "next/navigation";
import Link from "next/link";
import {requirePermission} from "@/lib/auth";
import {connectToDatabase} from "@/lib/db";
import Student from "@/models/Student";
import StudentIdentifier from "@/models/StudentIdentifier";
import Enrollment from "@/models/Enrollment";
import FeeLedgerEntry from "@/models/FeeLedgerEntry";
import {ArrowLeft,UserRound,GraduationCap,Wallet,Fingerprint} from "lucide-react";
export const dynamic="force-dynamic";
export default async function StudentProfilePage({params}:{params:Promise<{id:string}>}){
 try{await requirePermission("students.read");}catch(error){if(error instanceof Error&&error.message==="UNAUTHENTICATED")redirect("/login");return <div className="notice-panel"><b>Access restricted</b><p>You do not have permission to view student profiles.</p></div>;}
 const {id}=await params;await connectToDatabase();const student=await Student.findById(id).lean();if(!student)notFound();
 const [identifiers,enrollments,payments]=await Promise.all([StudentIdentifier.find({studentId:student._id}).sort({isPrimary:-1,createdAt:1}).lean(),Enrollment.find({studentId:student._id}).sort({createdAt:-1}).lean(),FeeLedgerEntry.find({studentId:student._id}).sort({paidAt:-1}).limit(50).lean()]);
 const paidPaise=payments.reduce((sum,entry)=>sum+(entry.kind==="PAYMENT"?entry.amountPaise:entry.kind==="REFUND"||entry.kind==="REVERSAL"?-entry.amountPaise:0),0);
 const details:[string,string][]=[["Student number",student.studentNumber||""],["ID card number",student.idCardNumber||""],["Date of birth",student.dateOfBirth?new Date(student.dateOfBirth).toLocaleDateString("en-IN"):""],["Gender",student.gender||""],["Mother's name",student.motherName||""],["Phone",student.phoneNumbers?.join(", ")||""],["Email",student.email||""],["Address",student.address||""],["Qualification",student.qualification||""]];
 return <section><div className="page-heading"><div><span className="eyebrow">STUDENT 360 / PROFILE</span><h1>{student.fullName}</h1><p>Personal details, registration identifiers, course enrolments and fee-ledger history.</p></div><div className="flex flex-wrap gap-2"><Link className="date-chip profile-back" href={`/dashboard/students/${id}/id-card`}>Generate ID card</Link><Link className="date-chip profile-back" href={`/dashboard/students/${id}/registration-print`}>Print registration form</Link><Link className="date-chip profile-back" href="/dashboard/students"><ArrowLeft size={14}/> Back to students</Link></div></div>
 <div className="profile-hero"><div className="profile-avatar"><UserRound size={28}/></div><div><h2>{student.fullName}</h2><p>{student.fatherName?"Father / guardian: "+student.fatherName:"Guardian details not recorded"}</p><span className="student-status">{student.status}</span></div></div>
 <div className="profile-grid">
 <article className="profile-panel"><div className="profile-panel-title"><Fingerprint size={17}/><h3>Personal information</h3></div><dl>{details.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value||"Not recorded"}</dd></div>)}</dl></article>
 <article className="profile-panel"><div className="profile-panel-title"><Fingerprint size={17}/><h3>Registration identifiers</h3></div>{identifiers.length?<ul className="profile-list">{identifiers.map(item=><li key={String(item._id)}><b>{item.code}</b><span>{item.type}{item.isPrimary?" · Primary":""}</span></li>)}</ul>:<p className="empty-copy">No registration identifiers linked.</p>}</article>
 <article className="profile-panel"><div className="profile-panel-title"><GraduationCap size={17}/><h3>Course enrolments</h3></div>{enrollments.length?<ul className="profile-list">{enrollments.map(item=><li key={String(item._id)}><b>{item.courseNameSnapshot}</b><span>{item.registrationCode||"No registration code"} · {item.status}</span></li>)}</ul>:<p className="empty-copy">No enrolments linked.</p>}</article>
 <article className="profile-panel"><div className="profile-panel-title"><Wallet size={17}/><h3>Fee ledger</h3></div><div className="profile-total">₹{(paidPaise/100).toLocaleString("en-IN",{maximumFractionDigits:2})}<small>Net recorded payments (latest 50 entries)</small></div>{payments.length?<ul className="profile-list">{payments.map(item=><li key={String(item._id)}><b>{item.kind} · ₹{(item.amountPaise/100).toLocaleString("en-IN",{maximumFractionDigits:2})}</b><span>{new Date(item.paidAt).toLocaleDateString("en-IN")} · {item.receiptNumber||"No receipt number"} · {item.kind==="PAYMENT"?<Link href={`/dashboard/students/${id}/fee-receipt/${String(item._id)}`}>Print receipt</Link>:"No receipt for this entry"}</span></li>)}</ul>:<p className="empty-copy">No fee ledger entries recorded.</p>}</article>
 </div></section>;
}