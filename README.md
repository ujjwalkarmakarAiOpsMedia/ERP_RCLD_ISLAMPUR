# RCLD Islampur ERP

Institute operations ERP for RCLD Islampur, Islampur, West Bengal, India.

## Stack
- Next.js App Router + TypeScript strict
- MongoDB + Mongoose
- Cloudinary for durable media
- Vercel testing; Hostinger Node.js Web Hosting as later target
- Single Git branch: `main`

## Dashboard route coverage
All 17 requested dashboard routes are present in the application navigation. The uploaded ZIP was reviewed and its route/workflow inventory is documented in [ZIP page inventory](docs/ZIP_PAGE_INVENTORY.md).

## Implemented foundation
- Staff login/logout API and Super Admin bootstrap.
- MongoDB connection and environment validation.
- Student, identifier, enrollment, fee-ledger and course schemas.
- Permission-protected student/course API foundations.
- Student and course catalogue screens.
- Weekly timetable grid generator with assertions.
- Shared module workspace pages for all requested navigation routes.

## Important implementation status
Route presence is not the same as completed business functionality. Several new route pages currently document their actual work areas and the missing integrations. Student admission/Student 360/import, batch CRUD and conflict-safe scheduling, employee CRUD, subjects/content, attendance, CRM/referrals, task assignment, dropout transitions, ID-card template/issue workflows, reports and AI retrieval still require their models, APIs, permissions, audit trails, validations and integration tests. Do not use the system for live operations until these are implemented and verified.

## Setup
1. Use Node.js 20.9 or later.
2. Copy `.env.example` to `.env.local`; configure `MONGODB_URI` and a random `AUTH_SECRET` of at least 32 characters.
3. Run `npm install`.
4. Configure Super Admin bootstrap variables privately and run `npm run bootstrap:admin` once.
5. Run `npm run dev` and open `/login`.

Never commit secrets or student data. Restrict database credentials and enable backups.

## Documentation
- [Decisions](docs/DECISIONS.md)
- [ZIP page inventory](docs/ZIP_PAGE_INVENTORY.md)
- [Import specification](docs/DATA_IMPORT_SPEC.md)
- [Security baseline](docs/SECURITY_BASELINE.md)
- [Roadmap](docs/IMPLEMENTATION_ROADMAP.md)
- [Hostinger deployment](docs/HOSTINGER_DEPLOYMENT.md)
- [Build log](docs/BUILD_LOG.md)
