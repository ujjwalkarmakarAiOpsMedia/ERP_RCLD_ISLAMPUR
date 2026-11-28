"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {ArrowLeft,LoaderCircle,Save} from "lucide-react";
export default function NewStudentPage(){
 const [form,setForm]=useState({fullName:"",fatherName:"",phone:"",email:"",dateOfBirth:"",gender:"UNSPECIFIED",address:"",qualification:"",identifier:""});
 const [error,setError]=useState("");const [busy,setBusy]=useState(false);const router=useRouter();
 function update(key:keyof typeof form,value:string){setForm(current=>({...current,[key]:value}));}
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();setBusy(true);setError("");try{const response=await fetch("/api/students",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to register student.");router.push("/dashboard/students/"+data.id);router.refresh();}catch(e){setError(e instanceof Error?e.message:"Unable to register student.");}finally{setBusy(false);}}
 return <section><div className="page-heading"><div><span className="eyebrow">ADMISSIONS / NEW RECORD</span><h1>Register student</h1><p>Create a canonical student profile and optionally attach a registration code.</p></div><Link className="date-chip profile-back" href="/dashboard/students"><ArrowLeft size={14}/> Back</Link></div><form className="student-form" onSubmit={submit}><div className="form-section-title">Personal information</div><div className="student-form-grid">
 <label>Student full name *<input required maxLength={160} value={form.fullName} onChange={e=>update("fullName",e.target.value)}/></label>
 <label>Father / guardian name<input maxLength={160} value={form.fatherName} onChange={e=>update("fatherName",e.target.value)}/></label>
 <label>Phone number<input value={form.phone} onChange={e=>update("phone",e.target.value)} inputMode="tel"/></label>
 <label>Email<input type="email" value={form.email} onChange={e=>update("email",e.target.value)}/></label>
 <label>Date of birth<input type="date" value={form.dateOfBirth} onChange={e=>update("dateOfBirth",e.target.value)}/></label>
 <label>Gender<select value={form.gender} onChange={e=>update("gender",e.target.value)}><option value="UNSPECIFIED">Not specified</option><option value="M">Male</option><option value="F">Female</option><option value="OTHER">Other</option></select></label>
 <label>Qualification<input value={form.qualification} onChange={e=>update("qualification",e.target.value)}/></label>
 <label>Registration / legacy code<input value={form.identifier} onChange={e=>update("identifier",e.target.value.toUpperCase())} placeholder="Optional"/></label>
 <label className="form-full">Address<textarea rows={3} value={form.address} onChange={e=>update("address",e.target.value)}/></label>
 </div>{error&&<p className="form-error" role="alert">{error}</p>}<div className="form-actions"><Link href="/dashboard/students" className="secondary-action">Cancel</Link><button className="primary-action" disabled={busy}>{busy?<LoaderCircle className="spin" size={16}/>:<Save size={16}/>} Save student</button></div></form></section>;
}