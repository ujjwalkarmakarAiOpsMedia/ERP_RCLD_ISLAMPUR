# Implementation roadmap and persistent build context

## Confirmed owner decisions
Next.js App Router + TypeScript strict; MongoDB/Mongoose; Cloudinary; Vercel first for testing; Hostinger Node.js Web Hosting later; one `main` branch; staff Super Admin/Employee login initially; student/guardian login disabled initially; JPG-only ID cards. Uploaded ZIP is the reference for pages, workflows and legacy behavior, not a codebase to copy wholesale.

## Required navigation
All 17 requested dashboard routes are present: Dashboard, AI Copilot, Students, Pending Admissions, I-Cards, ID Card Issue, Employees, Batches & Timetable, Courses, Course Content, Subjects, Attendance, Marketing CRM, Referrals, Task Assignment, Dropouts & Movement, Reports & Analytics.

## Delivery status
### S0 — Foundation
- [x] Next.js/TypeScript skeleton, login routing, environment and MongoDB helpers
- [x] Staff login/logout APIs and Super Admin bootstrap
- [x] Student, identifier, enrollment, fee ledger and course schemas
- [x] Permission-protected student/course API foundations and catalogue screens
- [ ] MFA, opaque revocable sessions, full audit platform, secure file service and complete CI validation

### S1 — Admissions
- [ ] Registration workflow, completeness rules, pending review and Student 360
- [ ] Universal workbook import, staging, preview, duplicate resolution and idempotent commit
- [ ] CRM leads/referrals and follow-up pipeline

### S2 — Academics and timetable
- [x] Course master schema, permission-protected list/create API and catalogue
- [x] Appendix B weekly timetable generator and assertion script
- [ ] Course editing, subjects, chapters, course content, batches, series, faculty assignment, conflict-safe scheduling and roster history

### S3 — Student identity cards
- [ ] Versioned template studio, course templates, JPG rendering, issue counter and reprint register

### S4 — Attendance, HR and operations
- [ ] Student/employee attendance, leave, employee CRUD, roles, task assignment and notifications

### S5 — Finance and lifecycle
- [ ] Fee plans, counter, receipts, discount approval, refund/reversal, day close, expenses, dropout and rejoining workflows

### S6 — Reports and AI
- [ ] Permission-scoped reports and exports
- [ ] AI Copilot with authorized retrieval, source citations, read-only default and confirmed writes

### S7 — Release hardening
- [ ] Permission matrix tests, integration tests, accessibility, load tests, backup/restore and deployment rehearsal

## Latest ZIP review and route batch
Reviewed the ZIP and inventoried all requested routes plus legacy sub-pages/API workflow groups. Added route workspaces for AI Copilot, pending admissions, I-Cards, ID card issue, employees, batches, course content, subjects, attendance, marketing CRM, referrals, task assignment, dropouts and reports. Expanded dashboard navigation to expose all requested routes. These route pages define work areas and disclose missing integrations; they are not yet operational CRUD workflows.

## Quality gate follow-up
CI at commit `f12d9ae` failed typecheck because the inferred lean Course type did not expose `_id`. The course list React key is changed to the unique course code. Re-run typecheck, lint, timetable assertions and production build on this batch.
