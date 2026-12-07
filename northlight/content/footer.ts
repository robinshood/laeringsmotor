export interface FooterColumn {
  heading: string;
  links: { label: string; href: string }[];
}

// Section 4.9 & 6: Lists hold 11, 7, and 12 links (1 to 3 words each)
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Northlight",
    links: [
      { label: "About Us", href: "#" },
      { label: "Role Plans", href: "#series" },
      { label: "Curriculum Guide", href: "#" },
      { label: "Instructors", href: "#" },
      { label: "Career Paths", href: "#" },
      { label: "Team Training", href: "#" },
      { label: "Campus Access", href: "#" },
      { label: "Research Briefs", href: "#articles" },
      { label: "Styleguide", href: "/styleguide" },
      { label: "Press Kit", href: "#" },
      { label: "Careers", href: "#" },
    ],
  },
  {
    heading: "Community",
    links: [
      { label: "Learner Forum", href: "#" },
      { label: "Study Groups", href: "#" },
      { label: "Partner Network", href: "#" },
      { label: "Open Syllabi", href: "#" },
      { label: "Mentorship", href: "#" },
      { label: "Live Workshops", href: "#" },
      { label: "Events Calendar", href: "#" },
    ],
  },
  {
    heading: "More",
    links: [
      { label: "Help Center", href: "#faq" },
      { label: "Accessibility", href: "#" },
      { label: "Privacy Policy", href: "#" },
      { label: "Terms of Use", href: "#" },
      { label: "Cookie Notice", href: "#" },
      { label: "Security", href: "#" },
      { label: "Status Page", href: "#" },
      { label: "Financial Support", href: "#faq" },
      { label: "Certificates", href: "#" },
      { label: "Site Map", href: "#" },
      { label: "Changelog", href: "#" },
      { label: "Contact Support", href: "#" },
    ],
  },
];
