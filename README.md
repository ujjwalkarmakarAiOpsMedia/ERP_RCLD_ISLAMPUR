# RCLD Islampur ERP

Institute operations ERP for RCLD Islampur, Islampur, West Bengal, India.

## Stack and deployment
- Next.js App Router + TypeScript
- MongoDB + Mongoose
- Cloudinary for durable media
- ExcelJS planned for workbook import/export
- Vercel for first testing; Hostinger Node.js Web Hosting as the later hosting target
- Single Git branch: `main`

## Implemented foundation
- Staff login/logout API, bcrypt password hashing, signed HTTP-only sessions and database-backed session-version checks.
- Super Admin and Employee roles; actual role is resolved from MongoDB, never from a browser selection.
- One-time Super Admin CLI bootstrap.
- Protected dashboard and permission helper.
- Student, StudentIdentifier, Enrollment and append-only FeeLedgerEntry schemas.
- Permission-protected, paginated student listing API and database-backed Students screen.

## Not yet a complete ERP
Admission create/edit, Student 360 detail, historical Excel import/reconciliation, fee collection and receipts, course/batch scheduling, attendance, employee administration UI, ID-card studio, reports, audit event coverage, MFA/password reset and end-to-end tests remain outstanding. The dashboard intentionally avoids sample/fabricated KPIs. Do not use live student/financial data until import, finance and security workflows have been tested.

## Setup
1. Use Node.js 20.9 or later.
2. Copy `.env.example` to `.env.local`; set `MONGODB_URI` and a cryptographically random `AUTH_SECRET` of at least 32 characters.
3. Run `npm install`.
4. Set `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` (minimum 12 characters) in a private shell environment, then run `npm run bootstrap:admin` exactly once. Remove these variables afterwards.
5. Run `npm run dev`; open `/login`.

Never commit secrets, database dumps or student data. Restrict MongoDB credentials to the application database and enable backups.

## Hostinger Node.js Web Hosting
Keep the application stateless: MongoDB stores records and Cloudinary stores uploads. Do not rely on local disk persistence, Docker, root access, PM2 or a permanently running worker. Confirm supported Node.js and Next.js deployment mode in the current hPanel before release; the repository's standalone configuration does not by itself prove plan compatibility. Configure environment variables separately for each environment.

## Documentation
- [Decisions](docs/DECISIONS.md)
- [Import specification](docs/DATA_IMPORT_SPEC.md)
- [Security baseline](docs/SECURITY_BASELINE.md)
- [Roadmap](docs/IMPLEMENTATION_ROADMAP.md)
- [Hostinger deployment](docs/HOSTINGER_DEPLOYMENT.md)


## Academic catalogue and timetable foundation
The course catalogue is served from MongoDB and protected by `courses.read`; course creation uses `courses.manage`. The weekly timetable generator follows Appendix B of the institute's master specification. Run `npm run test:timetable` to execute its deterministic assertions.

## Current implementation boundary
The presence of a model, API or page does not mean its whole business workflow is complete. Review [the roadmap](docs/IMPLEMENTATION_ROADMAP.md) and [build log](docs/BUILD_LOG.md) before operational use. Course edit/deactivation, subjects, terms, batches, conflict-safe scheduling and admissions/finance workflows are still under development.
