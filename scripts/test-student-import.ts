import assert from "node:assert/strict";
import { previewLegacyStudents } from "../src/lib/import/student-import";
const rows = previewLegacyStudents([
  { St_Code: " ab 12 ", St_Name: "Student One", D_O_B: "2005-01-01", D_O_A: "2024-04-01", Sex: "Male", Ph_no: "1234567890", Form_no: "F1" },
  { St_Code: "AB12", St_Name: "Student Two", D_O_B: "2030-01-01", D_O_A: "2024-04-01", Sex: "F", Ph_no: "12345", Form_no: "F1" }
]);
assert.equal(rows[0].registrationCode, "AB12");
assert.equal(rows[0].gender, "M");
assert.ok(rows[0].issues.some(issue => issue.code === "DUPLICATE_REGISTRATION_CODE"));
assert.ok(rows[0].issues.some(issue => issue.code === "DUPLICATE_FORM_NUMBER"));
assert.ok(rows[1].issues.some(issue => issue.code === "DOB_AFTER_ADMISSION"));
assert.ok(rows[1].issues.some(issue => issue.code === "INVALID_PHONE"));
console.log("Legacy student import preview tests passed.");
