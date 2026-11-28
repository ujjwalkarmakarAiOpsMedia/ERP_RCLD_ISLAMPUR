# Implementation roadmap and delivery context

This file is the persistent handoff context for future coding-agent prompts. Update it after each implementation prompt or milestone. Do not claim a feature is complete without tests and evidence.

## Product scope

Build a modular, production-grade institute ERP for RCLD Islampur. The initial experience is staff login and the authenticated ERP. Public website/online admission and student/guardian portal remain disabled until Super Admin enables them.

## Confirmed stack

Next.js App Router, TypeScript strict mode, MongoDB/Mongoose, Cloudinary, ExcelJS, Zod, Vercel first and Hostinger later. Use one Git branch, `main`.

## Milestone sequence

### 0. Repository and security foundation
- [ ] Replace minimal README with the full project overview.
- [ ] Create Next.js TypeScript scaffold and dependency lockfile.
- [ ] Add environment validation and safe `.env.example`.
- [ ] Add MongoDB singleton, Mongoose model conventions and health check.
- [ ] Add Cloudinary storage service with signed/private upload flow.
- [ ] Add lint, typecheck, test and build CI gates.
- [ ] Confirm no secrets, demo bypasses or open development routes.

### 1. Authentication and Super Admin control
- [ ] Secure Super Admin bootstrap CLI.
- [ ] Employee login.
- [ ] Database-backed roles and permissions.
- [ ] Server-enforced route/action authorization.
- [ ] Audit logging.
- [ ] Settings, institute profile, module switches and master lists.

### 2. Student identity, admission and import
- [ ] Canonical Student and Identifier models.
- [ ] Enrollment model with course/semester registration codes.
- [ ] Registration workflow based on the supplied RCLD form.
- [ ] Student 360 profile with linked codes and enrollment history.
- [ ] Universal Excel import wizard and historical workbook migration.
- [ ] Duplicate resolution queue; no automatic identity merge.

### 3. Fees and finance
- [ ] Integer-paise fee plans and installments.
- [ ] Immutable transaction ledger and receipts.
- [ ] Per-enrollment and consolidated balances.
- [ ] Course fee management and effective-date policy.
- [ ] Discount/waiver approval and adjustment workflow.
- [ ] Daily collection, daily admission and finance reports.

### 4. Courses, batches and attendance
- [ ] Course → Subject → Chapter.
- [ ] Course → Main Batch → Series → Schedule.
- [ ] Timetable conflict protection and faculty skill/availability checks.
- [ ] Student batch roster, movement history and attendance.
- [ ] Employee directory, attendance and leave.

### 5. ID card studio
- [ ] Import and classify bundled card templates.
- [ ] Separate template assignment for Coding for Kids and diploma courses.
- [ ] Drag/resize/align/show-hide designer.
- [ ] Persist versioned template layout in MongoDB.
- [ ] Generate single and bulk JPG exports.
- [ ] Issue/reprint history and export audit.

### 6. Remaining institute operations
- [ ] Accounts, expenses, cash/bank and day close.
- [ ] CRM/referrals and tasks.
- [ ] Exams, results and certificates.
- [ ] Reports and formatted exports.
- [ ] Optional AI copilot with permission-scoped data access.
- [ ] Student/guardian portal, only after Super Admin enables it.

### 7. Release readiness
- [ ] End-to-end browser tests.
- [ ] Authorization matrix tests.
- [ ] Import and finance reconciliation tests.
- [ ] Accessibility and responsive checks.
- [ ] Vercel deployment and smoke tests.
- [ ] Hostinger plan type confirmed; deployment adapter/runbook verified.
- [ ] MongoDB backup/restore drill.
- [ ] Release notes and known limitations recorded.

## Context update template

For every future coding prompt, append:

- **Prompt/milestone:**
- **Files changed:**
- **Data model/API changes:**
- **Tests run and results:**
- **Documentation updated:**
- **Known risks/blockers:**
- **Commit SHA:**
- **Next task:**

## Current status (28 November 2026)

- [x] Owner selected Next.js, MongoDB, Cloudinary, Vercel then Hostinger.
- [x] Owner selected login-first ERP with Super Admin and Employee initially.
- [x] Owner selected JPG-only ID card downloads and Super Admin-controlled layout persistence.
- [x] Supplied project ZIP inspected as reference only.
- [x] Admission workbook structure inspected; see `DATA_IMPORT_SPEC.md`.
- [ ] Application scaffold and runtime implementation.
- [ ] Tests and deployment.
