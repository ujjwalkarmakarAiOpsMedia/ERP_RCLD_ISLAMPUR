import {requirePermission} from "@/lib/auth";
import {connectToDatabase} from "@/lib/db";
import Course from "@/models/Course";
import {BookOpen,GraduationCap,Clock3} from "lucide-react";
export const dynamic="force-dynamic";
export default async function CoursesPage(){
 let denied=false;try{await requirePermission("courses.read");}catch{denied=true;}
 if(denied)return <section><div className="page-heading"><div><span className="eyebrow">ACADEMICS</span><h1>Courses</h1></div></div><div className="notice-panel"><b>Access restricted</b><p>Your account does not have permission to view the course catalogue.</p></div></section>;
 await connectToDatabase();const courses=await Course.find({branchId:"ISLAMPUR"}).sort({active:-1,code:1}).lean();
 return <section><div className="page-heading"><div><span className="eyebrow">ACADEMIC MASTER DATA</span><h1>Courses</h1><p>Course catalogue and fee defaults configured for the Islampur branch.</p></div><span className="date-chip">{courses.length} courses</span></div>
 <div className="welcome-banner"><div className="welcome-icon"><BookOpen size={22}/></div><div><b>Course master</b><p>Fees are stored as integer paise. DCPP is intentionally left without a fee because the source specification says its fee is not set.</p></div></div>
 {courses.length===0?<div className="notice-panel"><b>No course master records found</b><p>Run the reviewed course seed command or add courses through the authorized course-management workflow.</p></div>:<div className="course-grid">{courses.map((c:any)=><article className="course-card" key={String(c._id)}><div className="course-card-top"><span className="course-code">{c.code}</span><span className={c.active?"course-active":"course-inactive"}>{c.active?"ACTIVE":"INACTIVE"}</span></div><h3>{c.name}</h3><p>{c.category}</p><div className="course-meta"><span><Clock3 size={14}/>{c.durationMonths} months</span><span><GraduationCap size={14}/>{c.classesPerWeek} classes/week</span></div><div className="course-fee">{c.totalFeePaise===null||c.totalFeePaise===undefined?"Fee to be configured":new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(c.totalFeePaise/100)}</div><div className="course-skills">{(c.requiredSkills||[]).slice(0,5).map((s:string)=><span key={s}>{s}</span>)}</div></article>)}</div>}</section>;
}
