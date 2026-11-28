# RCLD Islampur ERP

Institute operations ERP for RCLD Islampur, Islampur, West Bengal, India.

## Stack and deployment
- Next.js App Router + TypeScript
- MongoDB + Mongoose
- Cloudinary for durable media
- ExcelJS planned for workbook import/export
- Vercel for first testing; Hostinger Node.js Web Hosting as the later hosting target
- Single Git branch: `main`

## Current delivery status
The repository contains the application foundation and an initial staff authentication milestone. The sign-in API uses bcrypt password hashes, signed HTTP-only sessions, database-backed account status/session-version checks, and a one-time CLI bootstrap for the first Super Admin. Employee and Super Admin roles are loaded from MongoDB, never trusted from the browser. The dashboard is a real protected route but its operational modules are still under implementation; it deliberately does not show invented KPIs.

**This is not yet a complete ERP or production release.** Student/admission workflows, historical Excel reconciliation, fees/finance ledger, course/batch scheduling, attendance, employee administration UI, reports, ID-card studio, audit trail, MFA/password reset and end-to-end tests remain outstanding. Do not import or operate on live student/financial records until these are implemented and tested.

## Setup
1. Install Node.js 20.9 or later.
2. Copy `.env.example` to `.env.local` and set `MONGODB_URI` and a cryptographically random `AUTH_SECRET` of at least 32 characters.
3. Run `npm install`.
4. Set `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` (minimum 12 characters) in the private shell environment, then run `npm run bootstrap:admin` exactly once. Remove those bootstrap variables afterwards.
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
