# Implementation roadmap and delivery context

Update this file after every coding prompt and milestone. A feature is complete only after tests and evidence exist.

## Confirmed architecture
Next.js App Router, TypeScript strict mode, MongoDB/Mongoose, Cloudinary, ExcelJS, Vercel for initial testing and Hostinger Node.js Web Hosting as the later hosting target. Work on `main` only. Initial access is Super Admin and Employee. Student/Guardian portal remains disabled until enabled by Super Admin. Root opens login. ID cards are JPG-only with a persistent Super Admin layout.

## Milestones

### 0. Foundation
- [x] Next.js TypeScript scaffold, environment validation and MongoDB helper
- [x] Responsive login shell and database health endpoint
- [ ] Install dependencies, generate lockfile, lint, typecheck, build and CI

### 1. Authentication foundation (code committed; tests pending)
- [x] User model with Super Admin/Employee role, status, permissions and session version
- [x] bcrypt password hashing and one-time CLI Super Admin bootstrap
- [x] Signed HTTP-only session cookie and logout endpoint
- [x] Database-backed user/session validation and role-aware server helper
- [x] Login endpoint with generic failures and MongoDB-backed lockout window
- [x] Dashboard route guard and functional login/dashboard UI
- [ ] Automated auth tests, CSRF/origin hardening, MFA and password reset
- [ ] Admin UI for employee management and permission assignment

### 2. Student identity, admissions and import
- [ ] Student, Identifier and Enrollment models
- [ ] Student 360 profile and admission workflow
- [ ] Excel import wizard, source provenance, duplicate review and unmatched payment queue
- [ ] Historical admission/payment migration with reconciliation

### 3. Fees and finance
- [ ] Integer-paise immutable fee ledger, receipt snapshots and enrollment balances
- [ ] Discounts, refunds, audited adjustments, daily collection and finance reports

### 4. Courses, batches and attendance
- [ ] Course/subject/chapter, batch/series/schedule, faculty allocation and attendance
- [ ] Employee directory, attendance and leave

### 5. ID card studio
- [ ] Classify supplied templates, visual editor, versioned layouts and course assignment
- [ ] Single/bulk JPG generation and reprint history

### 6. Institute operations
- [ ] Expenses/accounts, CRM/tasks, exams/results/certificates, reports/exports
- [ ] Feature-flagged Student/Guardian portal and permission-scoped AI tools

### 7. Release readiness
- [ ] End-to-end, authorization, import and finance tests
- [ ] Accessibility/responsive checks, Vercel smoke test and Hostinger plan-specific verification
- [ ] Backup/restore drill, monitoring and release notes

## Latest owner instruction
"Complete the project end to end now." Continue implementing in the repository and report verified delivery status honestly. A feature is not complete merely because a screen or schema exists.

## Latest implementation
Authentication foundation added: User and LoginAttempt models, login/logout/me APIs, bcrypt hashing, signed JWT cookie, database session-version check, route middleware, functional sign-in and a dashboard that intentionally avoids fabricated financial/admission KPIs. One-time Super Admin bootstrap script added. Dependency installation, lint, typecheck, build and runtime tests have not been run through the GitHub connector. Credentials and live MongoDB are required for execution.
