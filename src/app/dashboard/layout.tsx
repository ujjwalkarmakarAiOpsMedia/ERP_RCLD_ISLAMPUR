import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { GraduationCap, LayoutDashboard, Users, Wallet, BookOpen, CalendarDays, Settings } from "lucide-react";
import LogoutButton from "./logout-button";

const nav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/students", label: "Students", icon: Users },
  { href: "/dashboard/fees", label: "Fees & receipts", icon: Wallet },
  { href: "/dashboard/courses", label: "Courses & batches", icon: BookOpen },
  { href: "/dashboard/attendance", label: "Attendance", icon: CalendarDays },
  { href: "/dashboard/settings", label: "Settings", icon: Settings }
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="erp-shell">
      <aside className="erp-sidebar">
        <div className="erp-brand">
          <span className="erp-brand-icon"><GraduationCap size={21} /></span>
          <span><b>RCLD ISLAMPUR</b><small>INSTITUTE ERP</small></span>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav>
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={item.href === "/dashboard" ? "nav-link active" : "nav-link"}>
                <Icon size={18} />{item.label}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-avatar">{user.name.slice(0, 1).toUpperCase()}</div>
          <div className="user-meta"><b>{user.name}</b><small>{user.role === "SUPER_ADMIN" ? "Super Admin" : "Employee"}</small></div>
          <LogoutButton />
        </div>
      </aside>
      <main className="erp-main">
        <header className="erp-topbar">
          <div><span className="topbar-kicker">RCLD ISLAMPUR / WORKSPACE</span><b>Institute management</b></div>
          <span className="secure-pill">● Secure session</span>
        </header>
        <div className="erp-content">{children}</div>
      </main>
    </div>
  );
}
