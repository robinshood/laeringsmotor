export interface TestimonialItem {
  id: string;
  slug: string;
  initials: string;
  quote: string;
  author: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "slide-1",
    slug: "testimonial-maya-r",
    initials: "MR",
    quote:
      "The role plan gave me a clear weekly sequence instead of random demos. Within three weeks I automated our quarterly variance commentary and cut manual spreadsheet prep nearly in half.",
    author: "Maya R.",
  },
  {
    id: "slide-2",
    slug: "testimonial-henrik-s",
    initials: "HS",
    quote:
      "Every lesson mapped straight to real pull requests and architecture reviews. Learning how to evaluate coding agents systematically made our whole platform squad faster without sacrificing reliability.",
    author: "Henrik S.",
  },
  {
    id: "slide-3",
    slug: "testimonial-claire-t",
    initials: "CT",
    quote:
      "I had zero machine learning background before starting. The applied examples for project planning and risk triage helped me ship an internal status assistant our stakeholders actually trust.",
    author: "Claire T.",
  },
];
