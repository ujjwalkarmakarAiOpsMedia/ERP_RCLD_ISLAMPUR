import { notFound, redirect } from "next/navigation";
import PrintButton from "@/components/PrintButton";
import { requirePermission } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import Student from "@/models/Student";
import StudentIdentifier from "@/models/StudentIdentifier";
import Enrollment from "@/models/Enrollment";
export const dynamic = "force-dynamic";
export default async function RegistrationPrintPage({params}:{params:Promise<{id:string}>}) {
 try { await requirePermission("students.read"); } catch(e) { if(e instanceof Error&&e.message==="UNAUTHENTICATED") redirect("/login"); return <p>Access restricted.</p>; }
 const {id}=await params; if(!/^[a-f\d]{24}$/i.test(id)) notFound();
 await connectToDatabase();
 const student=await Student.findById(id).lean(); if(!student) notFound();
 const [identifier,enrollment]=await Promise.all([
  StudentIdentifier.findOne({studentId:student._id,isPrimary:true}).sort({createdAt:1}).lean(),
  Enrollment.findOne({studentId:student._id,status:"ACTIVE"}).sort({createdAt:-1}).lean()
 ]);
 const phone=student.phoneNumbers?.[0]||"";
 return <main className="registration-print">
  <div className="print-actions"><PrintButton label="Print registration form" /><a href={`/dashboard/students/${id}`}>Back to student</a></div>
  <article className="form-sheet">
   <header className="form-header"><div className="logo-mark">RCLD</div><div><h1>RASHTRIYA COMPUTER LITERACY DRIVE</h1><h2>Student Registration Form</h2><strong>RCLD Islampur</strong></div></header>
   <section><h3>Office / Registration Details <span>To be filled by HO</span></h3><div className="office-grid"><p>AEC Code <b>RCLD/ISL-001</b></p><p>Course and course code <b>{enrollment?.courseNameSnapshot||""}</b></p><p>Registration No (AEC) <b>{identifier?.code||enrollment?.registrationCode||""}</b></p><p>Date <b>{enrollment?.admissionDate?new Date(enrollment.admissionDate).toLocaleDateString("en-IN"):""}</b></p><p>Reference <b></b></p><p>Form No. <b></b></p><p>Registration No. (HO) <b></b></p></div></section>
   <section><h3>Applicant Details</h3><div className="applicant"><div className="applicant-fields">{[["Full Name",student.fullName],["Father's Name",student.fatherName],["Mother's Name",student.motherName],["Date of Birth",student.dateOfBirth?new Date(student.dateOfBirth).toLocaleDateString("en-IN"):""],["Nationality","Indian"],["Gender",student.gender],["Aadhar No.",""]].map(([k,v])=><p key={k}><span>{k}</span><b>{v||""}</b></p>)}</div><div className="photo">{student.photoUrl?<img src={student.photoUrl} alt="Student"/>:"PHOTO"}</div></div></section>
   <section><h3>Address Details</h3><div className="address-columns"><div><h4>Present Address</h4><p>Town/Ward/Village <b>{student.address||""}</b></p><p>Post Office <b></b></p><p>Police Station <b></b></p><p>District <b></b></p><p>State <b></b> Pin <b></b></p><p>Nearest Landmark <b></b></p></div><div><h4>Permanent Address</h4><p>Town/Ward/Village <b>{student.address||""}</b></p><p>Post Office <b></b></p><p>Police Station <b></b></p><p>District <b></b></p><p>State <b></b> Pin <b></b></p><p>Nearest Landmark <b></b></p></div></div></section>
   <section><h3>Contact Details</h3><div className="contact-grid"><p>Student Mobile No. <b>{phone}</b></p><p>Whatsapp Number <b>{phone}</b></p><p>Guardian Mobile No. <b></b></p><p>Email Address <b>{student.email||""}</b></p></div></section>
   <section><h3>Qualification Details</h3><table><thead><tr>{["Class/Semester/Course","Institute/School/College","Board/Council/University","Year","Percentage"].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody><tr><td>{student.qualification||""}</td><td></td><td></td><td></td><td></td></tr></tbody></table></section>
   <section><h3>Enclosures</h3><div className="enclosures"><span>Passport Size Photograph</span><span>Aadhar/Birth Certificate</span><span>Marksheet / Certificate</span></div></section>
   <footer><span>Date</span><span>Place</span><span>Student Signature</span></footer>
  </article>
  <style>{`
  .registration-print{color:#111827;font:14px Arial,sans-serif}.print-actions{display:flex;gap:16px;margin:16px auto;max-width:900px;align-items:center}.print-button{background:#0757a5;color:white;border:0;padding:10px 18px;border-radius:6px}.form-sheet{max-width:900px;margin:0 auto;padding:14px;border:1px solid #cbd5e1;background:white}.form-header{display:flex;gap:18px;align-items:center;text-align:center;border-bottom:4px solid #0757a5;padding-bottom:10px}.form-header h1{color:#0757a5;font-size:24px;margin:0}.form-header h2{font-size:20px;margin:4px}.form-header strong{display:block;background:#0757a5;color:white;border-radius:22px;padding:5px 50px}.logo-mark{border:2px solid #0757a5;color:#0757a5;border-radius:50%;padding:20px 10px;font-weight:bold}section{margin-top:8px;border:1px solid #0757a5;border-radius:4px;overflow:hidden}section h3{background:#0757a5;color:white;padding:6px 10px;margin:0;font-size:16px}section h3 span{float:right}.office-grid{display:grid;grid-template-columns:2fr 1fr;gap:2px 20px;padding:6px 12px}.office-grid p,.contact-grid p{margin:5px 0}.office-grid b,.applicant-fields b,.address-columns b,.contact-grid b{display:inline-block;min-width:45%;border-bottom:1px solid #64748b;min-height:20px}.applicant{display:flex;padding:8px;gap:12px}.applicant-fields{flex:1}.applicant-fields p{display:flex;gap:10px;margin:7px 0}.applicant-fields span{width:130px;font-weight:bold}.applicant-fields b{flex:1}.photo{width:145px;height:155px;border:1px solid #94a3b8;display:grid;place-items:center;color:#94a3b8}.photo img{width:100%;height:100%;object-fit:cover}.address-columns{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:6px}.address-columns>div{border:1px solid #93c5fd;padding:5px}.address-columns h4{margin:0;background:#dbeafe;color:#0757a5;padding:5px}.address-columns p{display:flex;justify-content:space-between;gap:6px;margin:7px 0}.address-columns b{flex:1}.contact-grid{display:grid;grid-template-columns:1fr 1fr;padding:6px 12px}.contact-grid b{min-width:50%}table{width:100%;border-collapse:collapse}th,td{border:1px solid #111;padding:8px;text-align:left;height:38px}.enclosures{display:grid;grid-template-columns:repeat(3,1fr);padding:22px 10px;text-align:center;font-weight:bold}footer{display:grid;grid-template-columns:1fr 1fr 2fr;gap:12px;margin-top:28px;text-align:center;font-weight:bold}footer span{border-top:1px solid #111;padding-top:5px;min-height:24px}@media print{.print-actions{display:none!important}.form-sheet{border:0;max-width:none;margin:0;padding:5mm} @page{size:A4 portrait;margin:7mm}}`}</style>
 </main>;
}
