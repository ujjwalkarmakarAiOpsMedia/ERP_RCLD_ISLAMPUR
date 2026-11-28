import Link from "next/link";
import {requirePermission} from "@/lib/auth";
import {connectToDatabase} from "@/lib/db";
import Student from "@/models/Student";
import StudentIdentifier from "@/models/StudentIdentifier";
import Enrollment from "@/models/Enrollment";
import {Users,UserPlus,Upload,ImagePlus} from "lucide-react";
export const dynamic="force-dynamic";
export default async function StudentsPage(){
 let denied=false;try{await requirePermission("students.read");}catch{denied=true;}
 if(denied)return <section><div className="page-heading"><div><span className="eyebrow">STUDENT MANAGEMENT</span><h1>Students</h1></div></div><div className="notice-panel"><b>Access restricted</b><p>Your account does not have permission to view student records. Ask the Super Admin to grant students.read.</p></div></section>;
 await connectToDatabase();
 const [count,latest]=await Promise.all([Student.countDocuments({status:{$ne:"ARCHIVED"}}),Student.find({status:{$ne:"ARCHIVED"}}).sort({createdAt:-1}).limit(25).select("fullName fatherName phoneNumbers status photoUrl").lean()]);
 const ids=latest.map(s=>s._id);
 const [codes,enrollments]=await Promise.all([StudentIdentifier.find({studentId:{$in:ids}}).select("studentId code").lean(),Enrollment.find({studentId:{$in:ids},status:"ACTIVE"}).select("studentId courseNameSnapshot").lean()]);
 return <section><div className="page-heading"><div><span className="eyebrow">ACADEMIC RECORDS</span><h1>Students</h1><p>Student register, identifiers, course enrolments, profile photos and Student 360 records.</p></div><span className="date-chip">{count.toLocaleString("en-IN")} records</span></div>
 <div className="student-actions"><Link href="/dashboard/students/new" className="primary-action"><UserPlus size={16}/> Register student</Link><Link href="/dashboard/students/import" className="secondary-action"><Upload size={16}/> Bulk import students</Link><Link href="/dashboard/students/photos" className="secondary-action"><ImagePlus size={16}/> Bulk upload photos</Link></div>
 <div className="welcome-banner"><div className="welcome-icon"><Users size={22}/></div><div><b>Student 360</b><p>Open a student record to see personal details, identifiers, course enrolments and available fee-ledger history.</p></div></div>
 <div className="section-title"><h2>Recently added</h2><span>Latest 25 student records</span></div>
 {latest.length===0?<div className="notice-panel"><b>No student records yet</b><p>Register a student or import reviewed historical records once the staged workbook import module is enabled.</p></div>:<div className="student-table-wrap"><table className="student-table"><thead><tr><th>Student</th><th>Father / guardian</th><th>Identifiers</th><th>Active courses</th><th>Status</th><th>Profile</th></tr></thead><tbody>{latest.map(student=><tr key={String(student._id)}><td><div className="student-cell-identity">{student.photoUrl?<img src={student.photoUrl} alt="" width="36" height="36"/>:<span className="student-cell-placeholder">{student.fullName.slice(0,1).toUpperCase()}</span>}<span><b>{student.fullName}</b><small>{(student.phoneNumbers||[]).join(" · ")||"No phone recorded"}</small></span></div></td><td>{student.fatherName||"—"}</td><td>{codes.filter(c=>String(c.studentId)===String(student._id)).map(c=>c.code).join(", ")||"—"}</td><td>{enrollments.filter(e=>String(e.studentId)===String(student._id)).map(e=>e.courseNameSnapshot).join(", ")||"—"}</td><td><span className="student-status">{student.status}</span></td><td><Link href={"/dashboard/students/"+student._id} className="table-link">Open profile →</Link></td></tr>)}</tbody></table></div>}
 </section>;
}