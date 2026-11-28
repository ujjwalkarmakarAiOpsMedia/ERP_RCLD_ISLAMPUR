# Implementation roadmap and delivery context

Update this file after every coding prompt and milestone. A feature is complete only after tests and evidence exist.

## Confirmed product and stack

RCLD Islampur institute ERP. Next.js App Router, TypeScript strict mode, MongoDB/Mongoose, Cloudinary, ExcelJS and Zod. First deploy to Vercel, later migrate to Hostinger Node.js Web Hosting. Work on `main` only.

Initial access: Super Admin and Employee. Student/Guardian portal is future scope, disabled until Super Admin enables it. Root opens login. JPG-only ID cards with Super Admin-controlled persistent layout.

## Milestones

### 0. Repository and application foundation
- [x] Next.js TypeScript scaffold and standalone output configuration
- [x] Environment validation schema and safe .env.example
- [x] MongoDB connection helper
- [x] Responsive login shell (authentication intentionally not active yet)
- [x] MongoDB health endpoint
- [x] README and Hostinger Node.js deployment notes
- [ ] Install dependencies, generate lockfile and run lint/typecheck/build
- [ ] Add CI workflow and automated test foundation

### 1. Authentication and Super Admin control
- [ ] One-time secure Super Admin bootstrap
- [ ] Employee login, logout and session revocation
- [ ] Database roles, permissions and deny-by-default authorization
- [ ] Audit logging and login rate limiting
- [ ] Institute settings, module switches and configurable masters

### 2. Student identity, admission and import
- [ ] Student, Identifier and Enrollment models
- [ ] Student 360 profile with all codes and linked payments
- [ ] Admission registration workflow
- [ ] Universal Excel import wizard and historical workbook migration
- [ ] Duplicate resolution, unmatched payment queue and reconciliation

### 3. Fees and finance
- [ ] Integer-paise fee plans and immutable ledger
- [ ] Receipt creation and historical receipt references
- [ ] Course fee management and effective-date policies
- [ ] Discounts, refunds and audited adjustments
- [ ] Daily collection, admission and finance reports

### 4. Courses, batches and attendance
- [ ] Course → Subject → Chapter
- [ ] Course → Main Batch → Series → Schedule
- [ ] Timetable, faculty allocation and attendance
- [ ] Employee directory, attendance and leave

### 5. ID card studio
- [ ] Bring forward and classify reference template assets
- [ ] Super Admin visual editor and persistent versioned layout
- [ ] Course-based template assignment
- [ ] Single and bulk JPG generation with reprint history

### 6. Remaining institute operations
- [ ] Accounts, expenses and day close
- [ ] CRM, tasks and follow-ups
- [ ] Exams, results and certificates
- [ ] Reports and formatted exports
- [ ] Permission-scoped optional AI assistant
- [ ] Student/Guardian portal behind Super Admin feature flag

### 7. Release readiness
- [ ] End-to-end browser and authorization tests
- [ ] Import and financial reconciliation tests
- [ ] Accessibility and responsive checks
- [ ] Vercel smoke tests
- [ ] Hostinger plan-specific deployment verification
- [ ] MongoDB backup/restore drill and release notes

## Persistent context update

### Latest prompt
Owner confirmed Hostinger Node.js Web Hosting. Continue with confirmed architecture and implement incrementally on `main`.

### Files changed in foundation milestone
- Added Next.js app shell, login screen, health endpoint, MongoDB connection helper and environment schema.
- Added package/configuration files and .env.example.
- Updated README and roadmap.
- Added Hostinger Node.js deployment notes.

### Tests
Not run in this remote Git API workflow. Dependency installation, lockfile generation, lint, typecheck and build remain pending and must be run in a local/CI environment.

### Known blockers
- Hostinger runtime/Next.js support must be checked in hPanel before migration.
- Authentication is not active; login UI is a non-operational scaffold.
- No real student or financial data should be entered until authentication and authorization are implemented and tested.

### Next task
Implement authentication foundation: secure session handling, Employee/User/Role/Permission models, one-time Super Admin bootstrap and protected server-side route authorization.
