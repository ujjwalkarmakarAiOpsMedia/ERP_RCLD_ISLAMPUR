# Build log

## 2026-11-28 — ZIP route inventory and dashboard navigation
- Inspected `RCLD_ISLAMPUR-main.zip` page tree, API route tree, models and shared student profile components.
- Identified all 17 requested dashboard routes and documented legacy workflows in `docs/ZIP_PAGE_INVENTORY.md`.
- Added shared `ModuleWorkspace` and route pages for AI Copilot, pending admissions, I-Cards, ID card issue, employees, batches, course content, subjects, attendance, marketing CRM, referrals, task assignment, dropouts and reports.
- Expanded dashboard navigation to expose the requested navigation groups.
- New pages currently describe module work areas and clearly disclose integrations not yet migrated. They are route foundations, not completed database workflows.
- Corrected the Courses list key to use the unique course code rather than inferred `_id`, addressing the most recent CI typecheck diagnostic.
