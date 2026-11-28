import ModuleWorkspace, { type WorkspaceConfig } from "@/components/ModuleWorkspace";

const config: WorkspaceConfig = {
  eyebrow: "STUDENT IDENTITY",
  title: "ID Card Issue Register",
  description: "Track issued identity cards, issue numbers, reprints and card handover history.",
  notice: "The ZIP includes an issued-card register API and issue screen. The current TypeScript project has not yet migrated the issue counter and immutable issue history, so no issue totals are displayed.",
  sections: [
    { title: "Issue register", description: "Search and inspect cards already issued.", items: ["Search card, form number, student and mobile", "Filter issue date and course", "Open the linked student profile"] },
    { title: "New issue", description: "Issue a generated card after verifying student identity.", items: ["Validate eligible student", "Allocate the next issue number", "Record issue date and issuer"] },
    { title: "Reprints and corrections", description: "Keep the original issue and every subsequent reprint traceable.", items: ["Record reprint reason", "Preserve previous card version", "Track replacement and handover"] }
  ]
};
export default function Page() { return <ModuleWorkspace config={config} />; }
