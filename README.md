# RCLD Islampur ERP

Production ERP for RCLD Islampur, Islampur, West Bengal, India.

## Product direction

The application starts as an internal ERP. The first screen is the staff login experience with separate Super Admin and Employee sign-in paths. Student/Guardian login is a future module that remains disabled until Super Admin enables and configures it.

The system is designed around one unified student identity, multiple course/semester enrollments and registration identifiers, a transaction-level fee ledger, configurable course fees, dynamic permissions, and operational reporting based on persisted MongoDB data.

## Confirmed technology decisions

| Area | Decision |
|---|---|
| Framework | Next.js App Router |
| Language | TypeScript, strict mode |
| Database | MongoDB with Mongoose |
| Uploads | Cloudinary |
| Hosting phase 1 | Vercel |
| Hosting phase 2 | Hostinger |
| Git integration branch | `main` only |
| Initial access | Super Admin and Employee |
| Future access | Student/Guardian, controlled by Super Admin |
| ID card output | JPG download only |
| Excel processing | ExcelJS with mapping, validation, preview and controlled commit |

MongoDB is the selected database. PostgreSQL/Drizzle references in the older v1 planning document are superseded. The newer MongoDB/Mongoose specification and the owner's explicit decision take precedence.

## Start here

- [Architecture and decisions](docs/DECISIONS.md)
- [Excel import and historical data mapping](docs/DATA_IMPORT_SPEC.md)
- [Security baseline](docs/SECURITY_BASELINE.md)
- [Implementation roadmap](docs/IMPLEMENTATION_ROADMAP.md)

## Reference project

The supplied `RCLD_ISLAMPUR-main.zip` is a business-process and asset reference only. Its code, schemas and folder structure are not to be copied wholesale. Existing course, batch, series, timetable, student, fee, receipt and ID-card workflows should be studied and reimplemented against the decisions in this repository.

## Local setup

The application scaffold is not yet delivered. Setup commands and required environment variables will be documented with the first runnable application milestone. Never put live credentials, student records, database dumps or private documents in Git.

## Data integrity rules

- One person has one canonical Student profile.
- A person may have multiple identifiers and multiple Enrollments.
- Each payment is a separate immutable ledger entry linked to the relevant student and, when known, the enrollment/registration code.
- Legacy receipt numbers are retained as source references; they are not assumed globally unique.
- Money is stored as integer paise and calculated on the server.
- Corrections use audited reversal/adjustment entries, not silent edits.
- AI may suggest spreadsheet column mappings, but it must never invent student facts, merge identities automatically, or decide financial values.

## Delivery status

This repository currently contains the initial README only plus the project decision and planning documents. The production application, automated tests and deployment are not yet implemented or verified. Feature status must be updated only after end-to-end tests pass.
