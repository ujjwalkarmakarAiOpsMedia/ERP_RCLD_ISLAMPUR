# RCLD Islampur ERP

A production-oriented institute ERP for RCLD Islampur, Islampur, West Bengal, India.

## Confirmed architecture

- Next.js App Router + TypeScript
- MongoDB + Mongoose
- Cloudinary for durable uploads
- ExcelJS for spreadsheet import/export
- Vercel for initial testing
- Hostinger Node.js Web Hosting as the later hosting target
- One Git branch: `main`

## Product scope

The initial route is an internal staff login experience. Super Admin and Employee access are first; Student/Guardian login remains a future module controlled by Super Admin. Public website and online admission are not part of the initial entry experience.

The core data model separates a canonical Student from their multiple Identifiers, Enrollments and immutable Fee Ledger entries. A student profile must aggregate all linked registration codes and payments without losing enrollment-level balances or source history.

## Current implementation status

The repository is at the foundation milestone. The Next.js application shell, responsive login experience, environment schema, MongoDB connection helper and database health endpoint are scaffolded. Authentication, operational modules, imports, finance and ID-card generation are not yet implemented or production verified. Do not use this scaffold with real student data until the security and authentication milestones are complete.

## Local development

1. Use Node.js 20.9 or later.
2. Copy `.env.example` to `.env.local` and supply private credentials.
3. Install dependencies with `npm install`.
4. Run `npm run dev`.
5. Check `/api/health` to verify MongoDB connectivity.

Required environment variables: `MONGODB_URI`, `AUTH_SECRET`. Cloudinary variables are required when upload functionality is enabled. Never commit `.env.local`, credentials, database dumps or student records.

## Hostinger Node.js Web Hosting

The application must remain stateless: MongoDB stores application data and Cloudinary stores uploaded files. Do not depend on local disk persistence, Docker, PM2 access, or a permanently running background worker. Scheduled and long-running work must use supported external scheduling or request-driven processing, with idempotent jobs. Confirm the Node.js version and Next.js deployment support in the Hostinger control panel before production migration. Keep Vercel and Hostinger environment variables configured separately.

## Documentation

- [Architecture decisions](docs/DECISIONS.md)
- [Historical Excel import specification](docs/DATA_IMPORT_SPEC.md)
- [Security baseline](docs/SECURITY_BASELINE.md)
- [Implementation roadmap](docs/IMPLEMENTATION_ROADMAP.md)
- [Hostinger deployment notes](docs/HOSTINGER_DEPLOYMENT.md)
