import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Activity, Users, Wallet, CalendarCheck, ShieldCheck } from "lucide-react";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <section>
      <div className="page-heading">
        <div>
          <span className="eyebrow">INSTITUTE OVERVIEW</span>
          <h1>Good day, {user.name.split(" ")[0]}</h1>
          <p>Welcome to your institute workspace. Your access is governed by your assigned role.</p>
        </div>
        <span className="date-chip">{new Intl.DateTimeFormat("en-IN", { dateStyle: "full" }).format(new Date())}</span>
      </div>
      <div className="welcome-banner">
        <div className="welcome-icon"><ShieldCheck size={22} /></div>
        <div>
          <b>Secure workspace is active</b>
          <p>You are signed in as {user.role === "SUPER_ADMIN" ? "Super Admin" : "an Employee"}. Operational modules will appear as their database workflows are enabled.</p>
        </div>
      </div>
      <div className="section-title"><h2>Module readiness</h2><span>Implementation status</span></div>
      <div className="module-grid">
        <article className="module-card"><div className="module-icon blue"><Users size={20} /></div><span className="module-state">NEXT MILESTONE</span><h3>Student management</h3><p>Canonical student profiles, multiple registration codes, admissions and Student 360.</p></article>
        <article className="module-card"><div className="module-icon green"><Wallet size={20} /></div><span className="module-state">PLANNED</span><h3>Fees & finance</h3><p>Enrollment-linked ledger, receipts, collection reports and audited adjustments.</p></article>
        <article className="module-card"><div className="module-icon violet"><CalendarCheck size={20} /></div><span className="module-state">PLANNED</span><h3>Courses & batches</h3><p>Course structures, batch series, schedules, faculty and attendance.</p></article>
        <article className="module-card"><div className="module-icon amber"><Activity size={20} /></div><span className="module-state">PLANNED</span><h3>Reports & operations</h3><p>Verified live metrics, imports, exports, ID cards and institute operations.</p></article>
      </div>
      <div className="notice-panel">
        <b>Data integrity first</b>
        <p>Live admission and collection totals will only be shown after the student and financial ledgers are implemented. This dashboard deliberately does not display sample or fabricated KPIs.</p>
      </div>
    </section>
  );
}
