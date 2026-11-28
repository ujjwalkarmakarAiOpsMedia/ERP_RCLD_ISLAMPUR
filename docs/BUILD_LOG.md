# Build log

## 2026-11-28 — Academic catalogue and timetable rules
- Added Course schema with unique code, category, duration, weekly class frequency, optional integer-paise fee, skills, aliases and branch scope.
- Added permission-protected GET/POST /api/courses.
- Added database-backed /dashboard/courses catalogue.
- Added exact Appendix B 7-day × 10-hour timetable generator and assertion script.
- Added npm command test:timetable.
- DCPP fee remains unset per supplied specification.
- Runtime install/build/lint/typecheck and execution of timetable assertions remain pending.
