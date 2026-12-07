export interface NavLink {
  label: string;
  href: string;
  active?: boolean;
}

export interface ValueCardItem {
  title: string;
  body: string;
}

export interface PartnerMark {
  name: string;
  weight: number;
  tracking: string;
  italic?: boolean;
}

export const AUDIENCE_LINKS: NavLink[] = [
  { label: "For Individuals", href: "#main-content", active: true },
  { label: "Curriculum", href: "#modules" },
  { label: "Free Catalog", href: "#catalog" },
  { label: "Certifications", href: "#certifications" },
];

export const PLATFORM_NAV_LINKS: NavLink[] = [
  { label: "Modules", href: "#modules" },
  { label: "Free Courses", href: "#catalog" },
  { label: "Certifications & LinkedIn", href: "#certifications" },
  { label: "Role Plans", href: "#series" },
  { label: "FAQ", href: "#faq" },
];

export const EXPLORE_TOPICS: NavLink[] = [
  { label: "15 AI Modules", href: "#modules" },
  { label: "Free AI Courses", href: "#catalog" },
  { label: "Certifications & LinkedIn", href: "#certifications" },
  { label: "AI Engineering Plans", href: "#series" },
  { label: "Data and Analytics", href: "#series" },
  { label: "Cloud Architecture", href: "#series" },
  { label: "FAQ & Study Guide", href: "#faq" },
  { label: "Design Systems", href: "/styleguide" },
];

export const HERO_CONTENT = {
  h1: "Practical AI plans built for your role",
  paragraph:
    "Skip scattered tutorials and build real habits at work. Follow a clear sequence of applied lessons, hands-on workflows, and focused checkpoints designed for professionals adding AI to daily decisions.",
};

export const VALUE_CARDS: ValueCardItem[] = [
  {
    title: "Matched to your daily work",
    body: "Start with tools, prompts, and realistic tasks modeled on the exact deliverables your role owns every week, not generic theory.",
  },
  {
    title: "Structured from first step",
    body: "Follow a guided path where each short module builds directly on the last, removing guesswork about what to study next.",
  },
  {
    title: "Built for busy schedules",
    body: "Complete compact lessons and practical exercises online at your own pace, applying new workflows immediately on live team projects.",
  },
];

export const PARTNER_HEADING = "Built with engineering leaders and educators";

export const PARTNER_MARKS: PartnerMark[] = [
  { name: "VECTRA LABS", weight: 700, tracking: "0.14em" },
  { name: "Kestrel", weight: 600, tracking: "-0.02em", italic: true },
  { name: "MONOLITH", weight: 700, tracking: "0.2em" },
  { name: "Solstice AI", weight: 600, tracking: "0.02em" },
  { name: "ALDERWORKS", weight: 700, tracking: "0.08em" },
  { name: "Northstar", weight: 600, tracking: "-0.01em" },
  { name: "MERIDIAN", weight: 400, tracking: "0.22em" },
  { name: "Cobalt Grid", weight: 700, tracking: "0.01em" },
];
