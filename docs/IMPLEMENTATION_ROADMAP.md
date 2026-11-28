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
- [x] Dashboard route guard and functional sign-in UI
- [ ] Automated auth tests, CSRF/origin hardening, MFA/password reset and employee admin UI

### 2. Student and finance domain foundation (schemas committed; workflows pending)
- [x] Canonical Student schema with personal/contact/source provenance fields
- [x] Separate multi-code StudentIdentifier schema
- [x] Enrollment schema with course/batch snapshots and registration code
- [x] Append-only FeeLedgerEntry schema in integer paise with source row/file provenance
- [x] Permission-protected student list API and database-backed student list screen
- [ ] Manual admission and student create/edit workflows
- [ ] Student 360 detail page, code lookup, linked transaction history
- [ ] Excel import wizard, duplicate review, unmatched payment queue and reconciliation
- [ ] Ledger posting/receipt workflow, reversals and daily collection reports

### 3. Courses, batches and attendance
- [ ] Course/subject/chapter, batch/series/schedule, faculty allocation and attendance
- [ ] Employee directory, attendance and leave

### 4. ID card studio
- [ ] Classify supplied templates, visual editor, versioned layouts and course assignment
- [ ] Single/bulk JPG generation and reprint history

### 5. Institute operations
- [ ] Expenses/accounts, CRM/tasks, exams/results/certificates, reports/exports
- [ ] Feature-flagged Student/Guardian portal and permission-scoped AI tools

### 6. Release readiness
- [ ] End-to-end, authorization, import and finance tests
- [ ] Accessibility/responsive checks, Vercel smoke test and Hostinger plan-specific verification
- [ ] Backup/restore drill, monitoring and release notes

## Latest owner instruction
"Complete the project end to end now." Continue implementing in the repository and report verified delivery status honestly. A feature is not complete merely because a screen or schema exists.

## Latest implementation
Authentication foundation and Student/Finance domain schemas are committed. Student listing is database-backed and permission-protected. Student identity and identifiers are separate; enrollments retain registration codes; fee ledger entries use integer paise and immutable append-only transaction semantics. Historical workbook import and reconciliation are not yet implemented. Dependency installation, lockfile generation, lint, typecheck, build and runtime tests have not been run through the GitHub connector.
