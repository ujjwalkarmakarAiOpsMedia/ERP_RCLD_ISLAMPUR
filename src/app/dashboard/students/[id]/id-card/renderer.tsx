"use client";
import { useEffect, useMemo, useRef, useState } from "react";
type CardField={key:string;label:string;x:number;y:number;width:number;fontSize:number;color:string;weight:"normal"|"bold";align:"left"|"center"|"right";visible:boolean};
type CardTemplate={key:string;name:string;courseMatcher:string;background:string;width:number;height:number;photo:{x:number;y:number;width:number;height:number};fields:CardField[];active:boolean};
type Props={student:{name:string;photoUrl:string;registration:string;idCardNumber:string;course:string;phone:string;guardian:string}};
const asset=(file:string)=>"/assets/icardtemplates/"+encodeURIComponent(file);
const templates:CardTemplate[]=[
 ...Array.from({length:6},(_,i)=>({key:"cfk-sm-"+(i+1),name:"Coding for Kids — SM "+(i+1),courseMatcher:"SM "+(i+1),background:asset("ID Card Sem-"+(i+1)+".jpg"),width:638,height:1011,photo:{x:9,y:27,width:28,height:28},fields:[],active:true})),
 ...[1,2,3].map(n=>({key:"robotics-"+n,name:"Robotics "+n+" Year",courseMatcher:"ROBOTICS "+n+" YEAR",background:asset("ID Card Robotics "+(n===1?"1st":n===2?"2nd":"3rd")+" year.jpg"),width:638,height:1011,photo:{x:9,y:27,width:28,height:28},fields:[],active:true})),
 {key:"school-course",name:"School Course",courseMatcher:"SCHOOL COURSE",background:asset("ID Card School Course.jpg"),width:638,height:1011,photo:{x:9,y:27,width:28,height:28},fields:[],active:true},
 {key:"diploma",name:"Diploma / Other Courses",courseMatcher:"*",background:asset("ID Card Diploma.jpg"),width:638,height:1011,photo:{x:9,y:27,width:28,height:28},fields:[],active:true}
];
const defaults:CardField[]=[
 {key:"name",label:"Student name",x:8,y:62,width:84,fontSize:16,color:"#111827",weight:"bold",align:"center",visible:true},
 {key:"registration",label:"Registration number",x:8,y:69,width:84,fontSize:12,color:"#111827",weight:"normal",align:"center",visible:true},
 {key:"course",label:"Course",x:8,y:75,width:84,fontSize:12,color:"#111827",weight:"normal",align:"center",visible:true},
 {key:"phone",label:"Mobile number",x:8,y:81,width:84,fontSize:11,color:"#111827",weight:"normal",align:"center",visible:true},
 {key:"idCardNumber",label:"ID card number",x:8,y:86,width:84,fontSize:10,color:"#111827",weight:"normal",align:"center",visible:true}
];
function choose(course:string,list:CardTemplate[]){
 const text=course.toUpperCase().replace(/SEMESTER|SEM\.?/g,"SM").replace(/\s+/g," ").trim();
 const configured=list.find(t=>{if(!t.courseMatcher||t.courseMatcher==="*")return false;const matcher=t.courseMatcher.toUpperCase().trim();return new RegExp("(^|[^A-Z0-9])"+matcher.replace(/\s+/g,"\\s+")+"($|[^A-Z0-9])").test(text)});
 if(configured)return configured;
 if(text.includes("SCHOOL COURSE"))return list.find(x=>x.key==="school-course")||list[list.length-1];
 if(text.includes("ROBOTICS")){const year=text.includes("3")?"3":text.includes("2")?"2":"1";return list.find(x=>x.key==="robotics-"+year)||list[list.length-1];}
 const m=text.match(/SM\s*([1-6]|I{1,3}|IV|V|VI)/);
 if(m){const raw=m[1];const n=/^\d$/.test(raw)?Number(raw):({I:1,II:2,III:3,IV:4,V:5,VI:6} as Record<string,number>)[raw]||0;return list.find(x=>x.key==="cfk-sm-"+n)||list[list.length-1];}
 return list.find(x=>x.key==="diploma")||list[list.length-1];
}
export default function StudentICardRenderer({student}:Props){
 const canvas=useRef<HTMLCanvasElement>(null);const [list,setList]=useState<CardTemplate[]>(templates);const [chosen,setChosen]=useState("");const [status,setStatus]=useState("Preparing card preview…");const [cardNumber,setCardNumber]=useState(student.idCardNumber);
 useEffect(()=>{if(!cardNumber){const studentId=window.location.pathname.split("/")[3];if(!studentId)return;fetch(`/api/students/${encodeURIComponent(studentId)}/icard-number`,{method:"POST"}).then(r=>r.ok?r.json():null).then(data=>{if(data?.idCardNumber)setCardNumber(data.idCardNumber)}).catch(()=>{})}},[cardNumber]);
 useEffect(()=>{fetch("/api/id-card-templates").then(r=>r.ok?r.json():null).then(data=>{if(data?.items?.length){const saved=data.items as CardTemplate[];const merged=templates.map(base=>{const override=saved.find(x=>x.key===base.key);return override?{...base,...override}:base}).filter(x=>x.active);const extras=saved.filter(x=>!templates.some(base=>base.key===x.key)&&x.active);setList([...merged,...extras])}}).catch(()=>{});},[]);
 const automatic=useMemo(()=>choose(student.course,list),[student.course,list]);
 const selected=list.find(x=>x.key===chosen)||automatic;
 useEffect(()=>{
  let cancelled=false;const canvasEl=canvas.current;if(!canvasEl)return;
  const draw=async()=>{
   const width=selected.width||638,height=selected.height||1011;canvasEl.width=width;canvasEl.height=height;
   const ctx=canvasEl.getContext("2d");if(!ctx)return;
   const load=(src:string)=>new Promise<HTMLImageElement>((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;if(/^https?:/.test(src))img.crossOrigin="anonymous";img.src=src;});
   try{
    const bg=await load(selected.background);if(cancelled)return;ctx.drawImage(bg,0,0,width,height);
    if(student.photoUrl){try{const photo=await load(student.photoUrl);if(!cancelled){const p=selected.photo;const x=width*p.x/100,y=height*p.y/100,w=width*p.width/100,h=height*p.height/100;const scale=Math.max(w/photo.width,h/photo.height),sw=w/scale,sh=h/scale,sx=(photo.width-sw)/2,sy=(photo.height-sh)/2;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(photo,sx,sy,sw,sh,x,y,w,h);ctx.restore();}}catch{}}
    const values:Record<string,string>={name:student.name,registration:student.registration,idCardNumber:cardNumber,course:student.course,phone:student.phone,guardian:student.guardian};
    for(const f of (selected.fields?.length?selected.fields:defaults)){if(!f.visible)continue;const value=values[f.key];if(!value)continue;const x=width*f.x/100,y=height*f.y/100,max=width*f.width/100;let size=f.fontSize;ctx.font=(f.weight==="bold"?"700 ":"400 ")+size+"px Arial, sans-serif";while(ctx.measureText(value).width>max&&size>7){size-=1;ctx.font=(f.weight==="bold"?"700 ":"400 ")+size+"px Arial, sans-serif";}ctx.fillStyle=f.color;ctx.textAlign=f.align;ctx.textBaseline="middle";const tx=f.align==="left"?x:f.align==="right"?x+max:x+max/2;ctx.fillText(value,tx,y,max);}
    if(!cancelled)setStatus("Preview ready · "+width+" × "+height+" px");
   }catch{if(!cancelled)setStatus("Template image could not be loaded. Check the template asset path.");}
  };draw();return()=>{cancelled=true};
 },[selected,student,cardNumber]);
 const download=(type:"image/png"|"image/jpeg")=>{const el=canvas.current;if(!el)return;el.toBlob(blob=>{if(!blob){setStatus("Image export failed. Check whether the background/photo allows same-origin canvas export.");return;}const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=(student.registration||"STUDENT")+"_"+student.name.trim().replace(/[^a-z0-9]+/gi,"_")+"_ICARD."+(type==="image/png"?"png":"jpg");a.click();URL.revokeObjectURL(url);},type,.94);};
 return <section className="space-y-4"><div className="page-heading"><div><span className="eyebrow">STUDENT IDENTITY</span><h1>ID Card Preview</h1><p>{student.name} · {student.course}{cardNumber?" · "+cardNumber:""}</p></div></div><div className="profile-panel space-y-3"><label className="block text-sm font-semibold">Template (auto-selected by course; override if authorized)<select className="mt-1 w-full rounded-lg border p-3" value={selected.key} onChange={e=>setChosen(e.target.value)}>{list.map(t=><option key={t.key} value={t.key}>{t.name}</option>)}</select></label><div className="mx-auto w-full max-w-[320px]"><canvas ref={canvas} className="block h-auto w-full rounded-lg border shadow"/></div><p className="text-center text-xs text-slate-500">{status}</p><div className="flex flex-wrap justify-center gap-2"><button onClick={()=>download("image/png")} className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white">Download PNG</button><button onClick={()=>download("image/jpeg")} className="rounded-lg border px-5 py-3 font-semibold">Download JPG</button><button onClick={()=>window.print()} className="rounded-lg border px-5 py-3 font-semibold">Print card</button></div><style>{`@media print{.page-heading,.profile-panel label,.profile-panel .text-center,.profile-panel .flex{display:none!important}.profile-panel{border:0!important;box-shadow:none!important;padding:0!important}.profile-panel canvas{width:54mm!important;height:85.6mm!important;max-width:none!important;border:0!important;box-shadow:none!important;margin:0 auto!important}@page{size:54mm 85.6mm;margin:0}}`}</style></div></section>;
}
