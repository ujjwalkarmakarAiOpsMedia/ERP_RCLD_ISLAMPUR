import ModuleWorkspace, { type WorkspaceConfig } from "@/components/ModuleWorkspace";

const config: WorkspaceConfig = {
  eyebrow: "STUDENT IDENTITY",
  title: "Student I-Cards",
  description: "Find eligible students, review identity details and prepare JPG identity cards.",
  notice: "The reference ZIP includes an identity-card directory, course-specific card layouts and bulk photo tools. The new application still needs the versioned template studio and secure image pipeline before card generation is enabled.",
  sections: [
    { title: "Eligible students", description: "Identify students who meet the configured card-issue rules.", items: ["Search name, enrollment code and mobile", "Filter by course, batch and status", "Review missing photo or identity fields"] },
    { title: "Card templates", description: "Maintain controlled templates for institute courses.", items: ["Course-specific layouts", "Version and publish templates", "Position and style identity fields"] },
    { title: "JPG generation", description: "Prepare single or bulk identity-card images.", items: ["Preview before issue", "Generate JPG output", "Record issue and reprint history"] }
  ]
};
export default function Page() { return <ModuleWorkspace config={config} />; }
