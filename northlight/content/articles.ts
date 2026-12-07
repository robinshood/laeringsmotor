export interface ArticleItem {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime?: string;
  href: string;
}

export const ARTICLES_HEADING = "Guides and perspectives on applied AI";
export const ARTICLES_SUBHEADING =
  "Practical briefs to help you select a role plan and build durable skills.";

export const ARTICLES: ArticleItem[] = [
  {
    slug: "choose-role-ai-plan",
    title: "How to choose the right AI plan for your current role",
    excerpt:
      "Compare workflow depth, tool requirements, and weekly time commitments so you start with a track that delivers measurable improvements in your first month on the job.",
    date: "November 18, 2026",
    readTime: "6 min read",
    href: "#",
  },
  {
    slug: "evaluating-coding-agents",
    title: "Five practical checks before trusting a coding agent in production",
    excerpt:
      "Move beyond ad-hoc prompting with compact test suites, scoped permissions, and deterministic linters that catch regressions before agent-written code reaches your main branch.",
    date: "November 9, 2026",
    readTime: "8 min read",
    href: "#",
  },
  {
    slug: "prompt-libraries-for-teams",
    title: "Building reusable workflow libraries across product and operations",
    excerpt:
      "Learn how high-performing teams document verified prompt patterns, input templates, and quality rubrics so every colleague benefits from shared institutional knowledge.",
    date: "October 27, 2026",
    readTime: "5 min read",
    href: "#",
  },
  {
    slug: "ai-literacy-for-managers",
    title: "What non-technical leaders actually need to know about modern models",
    excerpt:
      "Cut through vendor hype by focusing on latency, data privacy boundaries, evaluation cost, and human review checkpoints that separate lasting wins from fragile pilots.",
    date: "October 14, 2026",
    readTime: "7 min read",
    href: "#",
  },
  {
    slug: "secure-data-workflows",
    title: "Designing safe data boundaries for internal AI assistants",
    excerpt:
      "Understand access controls, prompt injection defenses, and audit logging patterns that allow regulated finance and healthcare teams to adopt automation responsibly.",
    date: "October 2, 2026",
    readTime: "9 min read",
    href: "#",
  },
  {
    slug: "measuring-learning-roi",
    title: "Measuring real time savings after completing an applied AI track",
    excerpt:
      "Track baseline task duration, error rates, and review effort before and after training so you can prove concrete value to peers and leadership.",
    date: "September 21, 2026",
    readTime: "4 min read",
    href: "#",
  },
];
