# Architecture decisions

**Project:** RCLD Islampur ERP  
**Decision status:** Confirmed owner choices and implementation constraints  
**Last updated:** 28 November 2026

## 1. Confirmed owner decisions

| Topic | Decision |
|---|---|
| Framework | Next.js App Router |
| Language | TypeScript with strict checking |
| Database | MongoDB + Mongoose |
| File storage | Cloudinary |
| First deployment | Vercel for testing |
| Later deployment | Hostinger Node.js Web Hosting (not VPS) |
| Git workflow | Work directly on one integration branch: `main` |
| Initial sign-in | Super Admin and Employee |
| Student sign-in | Future capability; disabled until enabled/configured by Super Admin |
| Initial application entry | Login screen, not a public marketing website |
| ID-card output | JPG download only |
| ID-card design | Super Admin can position, resize, show/hide and style fields; saved layout remains active until changed |
| Course templates | Existing Coding for Kids and semester templates are references/assets; other diploma courses may use a separately supplied template |
| Reference ZIP | Study for workflows and assets; do not copy wholesale |

## 2. Superseded architecture choices

An older planning document mentions PostgreSQL, Drizzle, Redis and a worker tier. The newer owner specification and direct clarification select MongoDB/Mongoose and Cloudinary. Therefore:

- MongoDB/Mongoose is authoritative for operational data.
- Do not introduce PostgreSQL/Drizzle.
- Do not introduce Redis/BullMQ as a prerequisite for the first release. Add a queue only when a specific workload needs it and deployment support is confirmed.
- Use ExcelJS for workbook processing. Do not use the npm `xlsx` package.
- Use Cloudinary through one server-side storage service. Runtime uploads must not be written to the Vercel local filesystem.

## 3. Application entry and access

- `/` opens the ERP login experience (or redirects to `/login`).
- Super Admin and Employee are supported first.
- Student and Guardian authentication models may be designed now, but student login must remain disabled until the Super Admin enables the module and sets its policy.
- Super Admin is created through a secure one-time CLI/bootstrap operation, not a hardcoded email/password or public development API.
- Designation text must never grant Super Admin privileges. Roles and permissions come from database role assignments.
- Super Admin owns user access, roles, permissions, module switches, institute settings, course/fee masters and ID-card templates.

## 4. Core domain model

Use one canonical Student record per person. Keep these concepts separate:

1. **Student:** human identity and personal/contact details.
2. **Identifier:** one or more form, legacy student, registration, AEC or ID-card codes linked to the person.
3. **Enrollment:** student × course × semester/term, with its own registration code, batch, status and fee plan.
4. **Fee ledger entry:** one immutable payment, discount, reversal, refund or adjustment linked to the student and the correct enrollment/code where known.
5. **Receipt:** a printable representation of a transaction; preserve its historical snapshot and source receipt reference.
6. **ID-card template:** versioned background/template and editable element layout.
7. **ID-card issue:** student/enrollment, selected template version, issue/reprint history and JPG output metadata.

Searching any linked identifier must open the same Student 360 profile. The ledger must show both per-enrollment/code balances and a consolidated student view.

## 5. Financial rules

- Store INR amounts as integer paise.
- Calculate paid, payable and due values on the server from persisted enrollment plans and ledger entries.
- Never trust browser-calculated balances.
- Do not rewrite old receipts when course fees change.
- Fee changes must explicitly apply to new admissions only or recalculate eligible unpaid plans.
- Financial corrections must create reversal/adjustment entries with reason, actor and audit history.
- Legacy receipt/MR numbers may be duplicated. Store them as legacy references and preserve the original source row; generate new unique receipt numbers only for transactions created in the ERP.

## 6. Excel import behavior

The import experience must be a universal, staged workflow:

1. Upload workbook securely.
2. Inspect workbook sheets, headers, sample values, data types and merged/blank header rows.
3. Use deterministic header aliases plus optional AI suggestions to propose column mappings.
4. Require the operator to review mappings.
5. Normalize dates, phone numbers, names, codes and INR amounts without inventing missing values.
6. Detect duplicate codes, duplicate payment references, unmatched payments and likely duplicate people.
7. Show row-level validation issues and a preview before commit.
8. Commit idempotently with an import batch ID and source-row fingerprint.
9. Preserve original row data and mapping configuration for audit.
10. Provide import summary, error workbook, and a safe rollback/compensation workflow.

AI is assistive only. It may suggest header mappings or candidate identity matches, but it must not autonomously merge students, invent missing values, alter amounts, or treat a fuzzy match as proof of identity.

## 7. ID-card studio

- Render downloadable JPG files, not PDF.
- Keep original bundled template assets in the repository under a controlled assets directory; custom runtime uploads go to Cloudinary.
- Template assignment can be based on course/category/semester and is configurable by Super Admin.
- The visual editor supports moving, resizing, ordering, visibility, font, size, colour, alignment, uppercase, line limits and shape.
- Persist layout positions and template versions in MongoDB.
- A saved template remains the active layout until Super Admin explicitly changes it.
- Export must use the saved template version. Bulk exports need progress, per-record failure reporting and retry-safe jobs.

## 8. UI/UX direction

Build a polished, dense, professional ERP rather than a generic landing page:

- Clear vertical navigation, compact top bar, breadcrumb/page title and one primary action.
- Strong table, filter, form, modal, drawer, empty, loading and error-state patterns.
- Responsive desktop/tablet/mobile layouts.
- Accessible labels, keyboard navigation, focus states and contrast.
- Real server-derived metrics only; never display demo values as live institute KPIs.
- Styling belongs in reusable components and Tailwind utilities. Keep global CSS minimal.
- Provide real per-day fee collection and admission details, with date filters in Asia/Kolkata.

## 9. Hosting portability

- Vercel is the first deployment target.
- Hostinger is the later deployment target; the exact plan type has not yet been identified.
- Keep the application stateless and use MongoDB/Cloudinary for durable state and uploads.
- Validate environment variables at startup. Never ship local development fallbacks to production.
- Do not assume scheduled jobs, long-running workers or Docker are available until the exact Hostinger plan is confirmed.
- Use portable Node.js-compatible services and document any platform-specific deployment adapter.

## 10. Open deployment detail

The owner has said “I have Hostinger plan” but has not identified whether it is Node.js Web Hosting or a VPS. This is not a blocker for Vercel development. Before Hostinger deployment, confirm the plan type because process management, background jobs, cron and Docker availability differ.
