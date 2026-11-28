import { requirePermission } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import Student from "@/models/Student";
import StudentIdentifier from "@/models/StudentIdentifier";
import Enrollment from "@/models/Enrollment";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentsPage() {
  let accessError = false;
  try {
    await requirePermission("students.read");
  } catch {
    accessError = true;
  }

  if (accessError) {
    return (
      <section>
        <div className="page-heading"><div><span className="eyebrow">STUDENT MANAGEMENT</span><h1>Students</h1></div></div>
        <div className="notice-panel">
          <b>Access restricted</b>
          <p>Your account does not have permission to view student records. Ask the Super Admin to grant students.read.</p>
        </div>
      </section>
    );
  }

  await connectToDatabase();
  const [count, latest] = await Promise.all([
    Student.countDocuments({ status: { $ne: "ARCHIVED" } }),
    Student.find({ status: { $ne: "ARCHIVED" } })
      .sort({ createdAt: -1 })
      .limit(12)
      .select("fullName fatherName phoneNumbers status")
      .lean(),
  ]);
  const ids = latest.map((student) => student._id);
  const [codes, enrollments] = await Promise.all([
    StudentIdentifier.find({ studentId: { $in: ids } }).select("studentId code").lean(),
    Enrollment.find({ studentId: { $in: ids }, status: "ACTIVE" })
      .select("studentId courseNameSnapshot")
      .lean(),
  ]);

  return (
    <section>
      <div className="page-heading">
        <div><span className="eyebrow">ACADEMIC RECORDS</span><h1>Students</h1><p>Canonical student records with linked registration identifiers and active enrollments.</p></div>
        <span className="date-chip">{count.toLocaleString("en-IN")} records</span>
      </div>
      <div className="welcome-banner">
        <div className="welcome-icon"><Users size={22} /></div>
        <div><b>Student 360 data structure is ready</b><p>Multiple legacy/registration codes are linked to one person. Historical payment migration and admission creation are not enabled yet.</p></div>
      </div>
      <div className="section-title"><h2>Recently added</h2><span>Latest 12 student records</span></div>
      {latest.length === 0 ? (
        <div className="notice-panel"><b>No student records yet</b><p>Records will appear here after the reviewed import workflow or manual admission module is delivered. No sample students are inserted.</p></div>
      ) : (
        <div className="student-table-wrap">
          <table className="student-table">
            <thead><tr><th>Student</th><th>Father / guardian</th><th>Identifiers</th><th>Active courses</th><th>Status</th></tr></thead>
            <tbody>
              {latest.map((student) => (
                <tr key={String(student._id)}>
                  <td><b>{student.fullName}</b><small>{(student.phoneNumbers || []).join(" · ") || "No phone recorded"}</small></td>
                  <td>{student.fatherName || "—"}</td>
                  <td>{codes.filter((code) => String(code.studentId) === String(student._id)).map((code) => code.code).join(", ") || "—"}</td>
                  <td>{enrollments.filter((enrollment) => String(enrollment.studentId) === String(student._id)).map((enrollment) => enrollment.courseNameSnapshot).join(", ") || "—"}</td>
                  <td><span className="student-status">{student.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
