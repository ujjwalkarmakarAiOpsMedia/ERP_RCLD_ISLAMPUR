/**
 * Legacy RCLD admission workbook mapping and preview validation.
 * This module is deliberately pure: parsing and committing are separate steps.
 * Raw values are retained so an operator can review every normalization.
 */
export type LegacyStudentRow = {
  St_Code?: unknown; St_Name?: unknown; D_O_B?: unknown; Sex?: unknown;
  St_Father?: unknown; Address?: unknown; Ph_no?: unknown; Qualification?: unknown;
  Form_no?: unknown; D_O_A?: unknown; Course?: unknown;
};
export type ImportIssue = { row: number; field: string; code: string; message: string; severity: "ERROR" | "WARNING" };
export type StudentPreviewRow = {
  sourceRow: number;
  raw: LegacyStudentRow;
  registrationCode: string;
  formNumber: string;
  fullName: string;
  fatherName: string;
  dateOfBirth: string;
  admissionDate: string;
  gender: "M" | "F" | "UNSPECIFIED";
  phoneNumbers: string[];
  address: string;
  qualification: string;
  courseLabel: string;
  issues: ImportIssue[];
};
const text = (value: unknown): string => value === null || value === undefined ? "" : String(value).trim();
const code = (value: unknown): string => text(value).replace(/\\s+/g, "").toUpperCase();
function excelDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    const date = new Date(Date.UTC(1899, 11, 30) + Math.floor(value) * 86400000);
    return date.toISOString().slice(0, 10);
  }
  const raw = text(value);
  if (!raw) return "";
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10);
}
function normalizeGender(value: unknown): "M" | "F" | "UNSPECIFIED" {
  const normalized = text(value).toLowerCase();
  if (["m", "male", "man"].includes(normalized)) return "M";
  if (["f", "female", "woman"].includes(normalized)) return "F";
  return "UNSPECIFIED";
}
function phoneParts(value: unknown): string[] {
  return text(value).split(/[;,/|]+/).map(part => part.replace(/\\D/g, "")).filter(Boolean);
}
export function previewLegacyStudents(rows: LegacyStudentRow[]): StudentPreviewRow[] {
  const previews = rows.map((raw, index): StudentPreviewRow => {
    const issues: ImportIssue[] = [];
    const dateOfBirth = excelDate(raw.D_O_B);
    const admissionDate = excelDate(raw.D_O_A);
    const phones = phoneParts(raw.Ph_no);
    const normalizedPhones = phones.map(phone => phone.length > 10 ? phone.slice(-10) : phone);
    if (!text(raw.St_Code)) issues.push({ row: index + 2, field: "St_Code", code: "MISSING_REGISTRATION_CODE", message: "Registration code is blank.", severity: "WARNING" });
    if (!text(raw.St_Name)) issues.push({ row: index + 2, field: "St_Name", code: "MISSING_NAME", message: "Student name is blank.", severity: "ERROR" });
    if (raw.D_O_B !== undefined && text(raw.D_O_B) && !dateOfBirth) issues.push({ row: index + 2, field: "D_O_B", code: "INVALID_DOB", message: "Date of birth could not be interpreted.", severity: "ERROR" });
    if (dateOfBirth && (dateOfBirth < "1900-01-01" || dateOfBirth > new Date().toISOString().slice(0, 10))) issues.push({ row: index + 2, field: "D_O_B", code: "DOB_OUT_OF_RANGE", message: "Date of birth is outside the permitted range.", severity: "ERROR" });
    if (dateOfBirth && admissionDate && dateOfBirth > admissionDate) issues.push({ row: index + 2, field: "D_O_B", code: "DOB_AFTER_ADMISSION", message: "Date of birth is later than admission date.", severity: "ERROR" });
    if (phones.some(phone => phone.length !== 10)) issues.push({ row: index + 2, field: "Ph_no", code: "INVALID_PHONE", message: "One or more phone values are not 10 digits.", severity: "WARNING" });
    return {
      sourceRow: index + 2, raw, registrationCode: code(raw.St_Code), formNumber: code(raw.Form_no),
      fullName: text(raw.St_Name), fatherName: text(raw.St_Father), dateOfBirth, admissionDate,
      gender: normalizeGender(raw.Sex), phoneNumbers: normalizedPhones, address: text(raw.Address),
      qualification: text(raw.Qualification), courseLabel: text(raw.Course), issues
    };
  });
  const codeRows = new Map<string, number[]>();
  const formRows = new Map<string, number[]>();
  for (const row of previews) {
    if (row.registrationCode) codeRows.set(row.registrationCode, [...(codeRows.get(row.registrationCode) ?? []), row.sourceRow]);
    if (row.formNumber) formRows.set(row.formNumber, [...(formRows.get(row.formNumber) ?? []), row.sourceRow]);
  }
  for (const row of previews) {
    const codeMatches = row.registrationCode ? codeRows.get(row.registrationCode) ?? [] : [];
    const formMatches = row.formNumber ? formRows.get(row.formNumber) ?? [] : [];
    if (codeMatches.length > 1) row.issues.push({ row: row.sourceRow, field: "St_Code", code: "DUPLICATE_REGISTRATION_CODE", message: `Registration code also appears on source rows ${codeMatches.filter(n => n !== row.sourceRow).join(", ")}.`, severity: "ERROR" });
    if (formMatches.length > 1) row.issues.push({ row: row.sourceRow, field: "Form_no", code: "DUPLICATE_FORM_NUMBER", message: `Form number also appears on source rows ${formMatches.filter(n => n !== row.sourceRow).join(", ")}.`, severity: "WARNING" });
  }
  return previews;
}
