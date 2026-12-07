export interface SeriesItem {
  slug: string;
  title: string;
  description: string;
  cta: string;
  badges: [string, string, string];
  href: string;
}

export const SERIES_INTRO = {
  heading: "Choose a learning plan for your role",
  subline:
    "Explore twelve focused tracks built to turn AI tools into reliable weekly habits across your field.",
};

export const SERIES_ITEMS: SeriesItem[] = [
  {
    slug: "ai-for-coding-agents",
    title: "AI for Coding Agents",
    description:
      "Design tool-calling workflows, deterministic hooks, and compact test harnesses so autonomous coding assistants ship clean pull requests without introducing silent regressions into production repositories.",
    cta: "Explore this plan",
    badges: ["VL", "CG", "NS"],
    href: "#",
  },
  {
    slug: "ai-for-data-analytics",
    title: "AI for Data Analytics",
    description:
      "Accelerate SQL generation, exploratory cohort analysis, and executive summaries while applying validation checks that catch hallucinated aggregations and missing joins before charts reach stakeholders.",
    cta: "Explore this plan",
    badges: ["MR", "VL", "SA"],
    href: "#",
  },
  {
    slug: "ai-for-project-management",
    title: "AI for Project Management",
    description:
      "Turn meeting notes, sprint logs, and dependency risks into structured plans, clear status briefs, and realistic milestone forecasts that keep cross-functional delivery teams aligned.",
    cta: "Explore this plan",
    badges: ["AW", "KS", "MN"],
    href: "#",
  },
  {
    slug: "ai-for-digital-marketing",
    title: "AI for Digital Marketing",
    description:
      "Build repeatable campaign research, audience segmentation, and multi-channel copy workflows grounded in verified brand voice guides and measurable conversion testing rather than generic templates.",
    cta: "Explore this plan",
    badges: ["SA", "NS", "AW"],
    href: "#",
  },
  {
    slug: "ai-for-information-technology",
    title: "AI for Information Technology",
    description:
      "Streamline incident triage, runbook drafting, and infrastructure scripting while enforcing least-privilege access policies, secret isolation, and clear audit trails across enterprise environments.",
    cta: "Explore this plan",
    badges: ["CG", "MN", "VL"],
    href: "#",
  },
  {
    slug: "ai-for-finance-accounting",
    title: "AI for Finance and Accounting",
    description:
      "Automate variance explanations, invoice reconciliation checks, and board-ready commentary using auditable spreadsheets and human review gates designed for high-accuracy financial reporting.",
    cta: "Explore this plan",
    badges: ["MR", "AW", "KS"],
    href: "#",
  },
  {
    slug: "ai-for-business-leadership",
    title: "AI for Business Leadership",
    description:
      "Evaluate build-versus-buy economics, vendor lock-in, governance risk, and team enablement so executives fund practical AI initiatives with clear operational payback instead of fragile pilots.",
    cta: "Explore this plan",
    badges: ["MN", "MR", "NS"],
    href: "#",
  },
  {
    slug: "ai-for-building-applications",
    title: "AI for Building Applications",
    description:
      "Architect retrieval pipelines, structured outputs, latency budgets, and automated evaluation suites to take language-model features reliably from prototype notebooks into live production traffic.",
    cta: "Explore this plan",
    badges: ["VL", "CG", "SA"],
    href: "#",
  },
  {
    slug: "ai-for-cybersecurity",
    title: "AI for Cybersecurity",
    description:
      "Defend applications against indirect prompt injection, insecure tool permissions, and data leakage while leveraging AI copilots to speed up log investigation and threat modeling.",
    cta: "Explore this plan",
    badges: ["CG", "AW", "MN"],
    href: "#",
  },
  {
    slug: "ai-for-product-management",
    title: "AI for Product Management",
    description:
      "Synthesize customer interviews, define measurable quality rubrics, and scope probabilistic features with realistic fallback UX so teams ship AI products users genuinely retain.",
    cta: "Explore this plan",
    badges: ["KS", "NS", "SA"],
    href: "#",
  },
  {
    slug: "ai-for-healthcare-operations",
    title: "AI for Healthcare Operations",
    description:
      "Improve scheduling coordination, intake documentation, and administrative throughput while respecting strict patient privacy boundaries, clinical review oversight, and regulatory compliance standards.",
    cta: "Explore this plan",
    badges: ["MR", "KS", "AW"],
    href: "#",
  },
  {
    slug: "ai-for-software-development",
    title: "AI for Software Development",
    description:
      "Integrate AI pair programming, automated code review, refactoring workflows, and regression tests across modern codebases to increase engineering throughput while maintaining strict architecture quality.",
    cta: "Explore this plan",
    badges: ["VL", "NS", "CG"],
    href: "#",
  },
];
