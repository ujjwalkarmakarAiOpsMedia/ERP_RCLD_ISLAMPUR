# Build log

## 2026-11-28 — Sign-in diagnosis, assets and student records
- Sign-in API now validates required environment configuration and returns distinct safe error codes for missing configuration, database availability, invalid credentials/rate limiting and session creation.
- Added `/api/health/ready`; it attempts the MongoDB connection and reports only configuration presence/validity, never secret values.
- Added shared `BrandLogo` component loading `/assets/logo.png` with a fallback icon.
- Created `public/assets/` with README instructions for logo and future ID-card template assets.
- Added manual student registration UI/API, unique registration-code validation, student directory links and Student 360 profile with identifiers, enrolments and available fee-ledger history.
- No student workbook or private student data was committed.
- Remaining modules and staged Excel import are still open; route presence alone is not considered completion.
