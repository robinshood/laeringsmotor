export interface CertificationTrack {
  id: string;
  name: string;
  issuer: string;
  status: string;
  modules: string[];
  examFocus: string;
  officialUrl: string;
  linkedinOrgName: string;
}

export const CERTIFICATION_TRACKS: CertificationTrack[] = [
  {
    id: "cca-f",
    name: "Claude Certified Architect Foundations (CCA-F)",
    issuer: "Anthropic",
    status: "Pending partner status",
    modules: ["M02", "M08", "M09", "M11", "M13"],
    examFocus:
      "Agent architecture, Claude Code configuration and deterministic hooks, structured prompting, MCP tool design, evaluation harnesses, and long-horizon context management.",
    officialUrl: "https://anthropic.skilljar.com/",
    linkedinOrgName: "Anthropic",
  },
  {
    id: "ms-ab-100",
    name: "Microsoft Certification: AB-100",
    issuer: "Microsoft",
    status: "Available",
    modules: ["M01", "M08", "M09"],
    examFocus:
      "Foundational language model mechanics, agentic solution design, tool orchestration, and governed agent operations.",
    officialUrl: "https://learn.microsoft.com/en-us/credentials/",
    linkedinOrgName: "Microsoft",
  },
  {
    id: "ms-ab-620",
    name: "Microsoft Certification: AB-620",
    issuer: "Microsoft",
    status: "Available",
    modules: ["M05", "M10", "M15"],
    examFocus:
      "Enterprise AI deployment strategy, open-weights versus hosted API trade-offs, prompt-injection defense, guardrails, and regulatory compliance.",
    officialUrl: "https://learn.microsoft.com/en-us/credentials/",
    linkedinOrgName: "Microsoft",
  },
  {
    id: "ms-ab-731",
    name: "Microsoft Certification: AB-731",
    issuer: "Microsoft",
    status: "Available",
    modules: ["M03", "M11", "M14"],
    examFocus:
      "Domain adaptation with RAG and fine-tuning, automated eval harnesses, regression testing, and production token economics.",
    officialUrl: "https://learn.microsoft.com/en-us/credentials/",
    linkedinOrgName: "Microsoft",
  },
];
