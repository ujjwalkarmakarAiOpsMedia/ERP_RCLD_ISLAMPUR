# Security baseline and production blockers

## 1. Required controls

- Strong, explicitly configured secrets; no default or fallback Super Admin credentials.
- One-time CLI Super Admin creation with a strong password and mandatory MFA enrollment before production.
- Roles and permissions stored in MongoDB; never inferred from employee designation or department text.
- Deny-by-default authorization on every server route and server action, including reads and exports.
- Record-level access checks for student, employee, batch and financial records.
- Password hashing with a vetted Argon2id implementation (or a reviewed migration path).
- HTTP-only, Secure, SameSite session cookies with revocation and bounded lifetime.
- Login rate limiting, progressive lockout and generic authentication errors.
- Zod validation of route inputs, query parameters, upload metadata and import options.
- Audit records for role changes, fee changes, discounts, refunds, exports, status transitions and imports.
- Financial history is append-only; corrections are compensating entries with a reason.
- Private student documents are not exposed through public Cloudinary URLs. Serve access-controlled signed URLs.
- Validate upload size, MIME type and file signature; strip EXIF from photos where appropriate.
- Excel parsing occurs server-side with row, file-size and processing-time limits. Reject macros and do not evaluate formulas.
- Keep secrets, local env files, private student data and database dumps out of Git.

## 2. Reference ZIP security findings

The supplied reference ZIP contains development routes under `app/api/dev/*`, fallback Super Admin credentials in the login implementation, a development fallback auth secret, legacy plain-text password compatibility and incomplete route-level permission enforcement. These are reference-project risks and must not be copied into the new application.

The ZIP's `.env.example` also contains a MongoDB connection string with credential-like material rather than a safe placeholder. Treat the credential as exposed: rotate the MongoDB database-user password and review database access logs/network access. The new repository must use placeholders only.

The ZIP includes the npm `xlsx` dependency. The new implementation must use ExcelJS, as required by the current build specification.

## 3. Environment variable policy

Create `.env.example` with placeholders only, such as:

- `MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>`
- `AUTH_SECRET=<generate-a-long-random-secret>`
- `CLOUDINARY_CLOUD_NAME=`
- `CLOUDINARY_API_KEY=`
- `CLOUDINARY_API_SECRET=`
- `GROQ_API_KEY=` (optional; never required for deterministic imports)

Validate required production variables at startup and fail closed if absent or weak. Never commit `.env`, `.env.local`, credentials, tokens or private datasets.

## 4. Release gates

Do not call the application production-ready until:

- Every API route has an explicit permission and record-scope check.
- Super Admin privilege escalation and IDOR tests pass.
- Login, logout, session revocation and password reset are tested.
- Student documents require authorized access.
- Excel imports are idempotent and reconcile row counts and amounts.
- Financial correction and duplicate payment tests pass.
- `npm run lint`, `npm run typecheck` and `npm run build` pass.
- Browser tests cover core workflows on desktop and mobile.
- A MongoDB backup and restore drill is documented.
