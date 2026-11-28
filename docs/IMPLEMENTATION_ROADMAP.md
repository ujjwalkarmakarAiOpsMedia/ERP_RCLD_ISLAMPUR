# Implementation roadmap and persistent build context

## Confirmed owner decisions
Next.js App Router + TypeScript strict; MongoDB/Mongoose; Cloudinary; Vercel first for testing; Hostinger Node.js Web Hosting later; one `main` branch; staff Super Admin/Employee login initially; student/guardian login disabled initially; JPG-only ID cards; uploaded ZIP is reference/assets only, never copied wholesale.

The master prompt originally described PostgreSQL/Drizzle and Docker hosting. The owner later explicitly chose MongoDB/Mongoose and Hostinger Node.js Web Hosting. These newer decisions are authoritative and the trade-off is documented in `docs/DECISIONS.md`.

## Delivery status
### S0 — Foundation
- [x] Next.js/TypeScript skeleton, login routing, environment and MongoDB helpers
- [x] Staff login/logout APIs, bcrypt, signed cookie, session-version validation and one-time Super Admin bootstrap
- [x] Student, identifier, enrollment and fee ledger schemas
- [x] Permission-protected student listing API and page
- [ ] MFA, opaque revocable sessions, full audit platform, secure file service, i18n, auth matrix and CI validation

### S1 — Admissions core
- [ ] Paper-form admission workflow, completeness/pending queue, Student 360 and immutable history
- [ ] Universal Excel import pipeline with preview, duplicate resolution, idempotent commit and reconciliation
- [ ] CRM leads/referrals, public enquiry and certificate verification

### S2 — Academics and timetable
- [x] Course master schema, permission-protected list/create API and catalogue page
- [x] Appendix B deterministic 7-day × 10-hour timetable generator
- [x] Standalone timetable assertion script and npm test command
- [ ] Course edit/deactivate, subjects, chapters, terms, batches, series, constrained scheduling and roster movement history

### S3 — Finance
- [x] Integer-paise fee ledger schema (service-level immutability intent)
- [ ] Fee plans, counter, receipts, discount approval, refund/reversal, day close and payment import

### S4 — Attendance, HR, tasks, notifications
- [ ] Student/employee attendance, leave, employee directory, tasks and notifications

### S5 — Exams, certificates, ID cards and portals
- [ ] Exams, results, certificates, verification, ID-card studio/JPG issue register and feature-flagged student/guardian portal

### S6 — Accounts, payroll and reports
- [ ] Unified income/expense, payroll, dashboards and report exports

### S7 — AI and release hardening
- [ ] Permission-filtered AI copilot, security review, load/accessibility tests, backup/restore and deployment rehearsal

## Latest instruction
Owner requests every page and file to be completed and project context updated after every batch. Continue in verified, incremental commits; do not mark a screen complete if its business workflow is not implemented.

## Latest batch
Added Course schema, permission-protected GET/POST API, database-backed course catalogue, Appendix B timetable generator and assertion script. DCPP fee remains unset because the supplied master prompt says it is not set. Runtime test, install, lint, typecheck and production build remain unverified.
