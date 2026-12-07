export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-who",
    question: "Who are these role-based AI learning plans designed for?",
    answer:
      "Each plan is built for working professionals who want to apply AI directly inside their current job function rather than switch into academic research. Tracks range from business leadership, finance, and operations to software engineering, cybersecurity, and application architecture, with exercises tailored to realistic weekly deliverables.",
  },
  {
    id: "faq-choose",
    question: "How do I choose the right plan for my role?",
    answer:
      "Start by picking the track that matches the deliverables you own most often today, such as analytics reporting, project planning, or software delivery. Every plan card summarizes its core workflow focus so you can compare technical depth and select a sequence that pays off immediately.",
  },
  {
    id: "faq-experience",
    question: "Do I need prior coding or machine learning experience?",
    answer:
      "No prior machine learning background is required for non-engineering tracks such as leadership, marketing, project management, finance, or healthcare operations. Technical plans for software development, coding agents, cybersecurity, and AI applications assume working familiarity with code, version control, and APIs.",
  },
  {
    id: "faq-included",
    question: "What is included when I enroll in a learning plan?",
    answer:
      "Each plan organizes guided video lessons, hands-on workflow templates, applied case exercises, and mastery checkpoints into one cohesive sequence. Everything is curated around your target role so you spend time practicing verified patterns instead of searching across disconnected tutorials.",
  },
  {
    id: "faq-certificate",
    question: "What do I earn after completing a full series?",
    answer:
      "Upon finishing every required module and applied checkpoint in a plan, you receive a shareable completion record detailing the workflows and projects you finished. You can list the completed track on your resume or professional profile to demonstrate practical AI fluency.",
  },
  {
    id: "faq-trial",
    question: "Can I preview a plan before committing to the full track?",
    answer:
      "Yes. You can inspect the complete syllabus, weekly time estimate, and introductory module outline for every track before enrolling. Previewing the opening exercises helps verify that the tooling, pace, and role examples match your day-to-day responsibilities.",
  },
  {
    id: "faq-single-course",
    question: "Can I take just one module instead of the entire series?",
    answer:
      "Yes. Although the modules are ordered to build cleanly from fundamentals to applied workflows, you can jump directly into an individual module if you only need a specific skill such as prompt evaluation, data boundaries, or executive ROI analysis.",
  },
  {
    id: "faq-aid",
    question: "Is financial assistance or team sponsorship available?",
    answer:
      "Many learners request professional development reimbursement through their employer using the track syllabus and time breakdown. Individual scholarship options are also described on eligible plans for learners who meet regional or academic eligibility criteria.",
  },
  {
    id: "faq-online",
    question: "Are all lessons and exercises completed fully online?",
    answer:
      "Yes. Every lesson, workflow template, and checkpoint runs 100 percent online with self-paced scheduling. You can pause between sessions, revisit reference guides on desktop or mobile, and complete projects on a schedule that fits around full-time work.",
  },
];
