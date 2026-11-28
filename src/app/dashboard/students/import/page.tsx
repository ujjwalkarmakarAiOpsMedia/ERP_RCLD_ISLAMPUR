import { requirePermission } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileSpreadsheet, ShieldCheck } from "lucide-react";
export default async function StudentImportPage() {
  try { await requirePermission("students.create"); }
  catch (error) { if (error instanceof Error && error.message === "UNAUTHENTICATED") redirect("/login"); return <div className="notice-panel"><b>Access restricted</b><p>You do not have permission to import student records.</p></div>; }
  return <section>
    <div className="page-heading"><div><span className="eyebrow">STUDENT MANAGEMENT / DATA MIGRATION</span><h1>Bulk import students</h1><p>Universal workbook import is being connected to the reviewed import pipeline.</p></div><Link href="/dashboard/students" className="date-chip profile-back"><ArrowLeft size={14}/> Back to students</Link></div>
    <div className="workspace-grid">
      <article className="workspace-card"><div className="workspace-card-icon"><FileSpreadsheet size={19}/></div><h3>Admission workbook</h3><p>Expected legacy sheet: Student Data with St_Code, St_Name, D.O.B, Sex, St_Father, Address, Ph_No, Qualification, Form_no, D.O.A and Course.</p><ul><li>3,226 source rows in the supplied workbook</li><li>Duplicate registration and form codes require review</li><li>Missing values remain blank; no personal data is invented</li></ul></article>
      <article className="workspace-card"><div className="workspace-card-icon"><ShieldCheck size={19}/></div><h3>Safe import requirements</h3><p>Imports must be staged before production records change.</p><ul><li>Analyze → preview → explicit commit</li><li>Idempotent student and identifier matching</li><li>Preserve original workbook values and source row references</li><li>Report ambiguous matches instead of auto-merging people</li></ul></article>
    </div>
    <div className="notice-panel"><b>Import execution is not enabled yet</b><p>This repository currently has the legacy field-mapping validator, but it does not yet have the persisted import-job/staging workflow required to safely process the 3,226-student workbook and 15,366 payment rows. I have not exposed a button that pretends to import data or writes unreviewed rows into production. The next implementation step is the staging model, workbook parser, preview/commit APIs and reconciliation report.</p></div>
  </section>;
}