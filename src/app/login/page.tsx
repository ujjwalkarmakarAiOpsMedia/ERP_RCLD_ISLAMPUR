import { ShieldCheck, GraduationCap, LockKeyhole } from "lucide-react";

export default function LoginPage() {
  return (
    <main className="login-shell">
      <section className="login-aside">
        <div className="brand-lockup">
          <div className="brand-mark"><GraduationCap size={25} /></div>
          <div><strong>RCLD ISLAMPUR</strong><span>INSTITUTE ERP</span></div>
        </div>
        <div className="aside-copy">
          <span className="eyebrow">INSTITUTE OPERATIONS</span>
          <h1>Everything connected.<br /><em>One institute.</em></h1>
          <p>A unified workspace for admissions, student records, fee management and daily institute operations.</p>
        </div>
        <div className="aside-foot"><ShieldCheck size={16} /> Secure staff access · Role-based permissions</div>
      </section>
      <section className="login-main">
        <div className="login-card">
          <div className="mobile-brand"><div className="brand-mark"><GraduationCap size={22} /></div><strong>RCLD ISLAMPUR</strong></div>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in to your workspace</h2>
          <p className="muted">Use your institute account to continue.</p>
          <div className="role-options">
            <div className="role-option active"><ShieldCheck size={18} /><span><b>Super Admin</b><small>Full institute administration</small></span><i /></div>
            <div className="role-option"><LockKeyhole size={18} /><span><b>Employee</b><small>Access based on assigned permissions</small></span></div>
          </div>
          <label htmlFor="email">Email or employee ID</label>
          <input id="email" type="text" placeholder="Enter your institute ID" autoComplete="username" disabled />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" placeholder="Enter your password" autoComplete="current-password" disabled />
          <button className="sign-in" disabled>Authentication setup in progress</button>
          <p className="setup-note">Secure account provisioning is being implemented. No default or shared credentials are enabled.</p>
          <div className="login-footer">© {new Date().getFullYear()} RCLD Islampur · Internal system</div>
        </div>
      </section>
    </main>
  );
}
