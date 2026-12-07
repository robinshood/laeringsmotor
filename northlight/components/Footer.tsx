import { Globe, MessageSquare, Rss, Share2, Terminal } from "lucide-react";
import { FOOTER_COLUMNS } from "@/content/footer";

const SOCIAL_LINKS = [
  { label: "Northlight Community Forum", icon: MessageSquare },
  { label: "Northlight Web Portal", icon: Globe },
  { label: "Northlight Developer Updates", icon: Terminal },
  { label: "Northlight RSS Feed", icon: Rss },
  { label: "Share Northlight Plans", icon: Share2 },
];

export function Footer() {
  return (
    <footer
      data-testid="section-footer"
      className="w-full bg-[var(--surface)] text-[var(--ink)] pt-[44px]"
    >
      <div className="max-w-[1440px] mx-auto px-[16px] sm:px-[48px]">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-[24px] gap-y-[32px] pb-[36px]">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading}>
              <h2 className="type-title-m m-0 mb-[16px] text-[var(--ink)]">{col.heading}</h2>
              <ul className="list-none m-0 p-0 flex flex-col gap-[12px]">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="type-body-2 text-[var(--ink)] no-underline hover:underline"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="min-w-0">
            <h2 className="type-title-m m-0 mb-[16px] text-[var(--ink)]">Mobile App</h2>
            <div className="flex flex-col gap-[15px]">
              <a
                href="#"
                className="w-full max-w-[152px] h-[45px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface-weak)] text-[var(--ink)] type-action inline-flex items-center justify-center no-underline hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                App store
              </a>
              <a
                href="#"
                className="w-full max-w-[152px] h-[45px] rounded-[8px] border border-[var(--stroke-strong)] bg-[var(--surface-weak)] text-[var(--ink)] type-action inline-flex items-center justify-center no-underline hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                Play store
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--surface-weak-2)] py-[24px] flex flex-col lg:flex-row items-center justify-between gap-[16px]">
          <div className="text-center lg:text-left">
            <p className="type-body-2 m-0 text-[var(--ink)]">
              &copy; 2026 Northlight Learning Project. All rights reserved.
            </p>
            <p className="type-body-2 m-0 mt-[4px] text-[var(--ink-weak)]">
              Unofficial study project. Not affiliated with any course provider.
            </p>
            <p className="type-body-2 m-0 mt-[4px] text-[var(--ink-weak)]">
              Open-source AI learning resource curating free public lectures, courses, mastery quizzes, and local-first credential tracking.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row items-center gap-[10px]">
            <span className="lg:hidden type-body-2 font-semibold text-[var(--ink)]">Follow us</span>
            <div className="flex items-center gap-[20px]">
              {SOCIAL_LINKS.map(({ label, icon: Icon }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-[28px] h-[28px] rounded-full bg-[var(--ink)] text-white inline-flex items-center justify-center hover:bg-[var(--primary)] transition-colors"
                >
                  <Icon className="w-[14px] h-[14px]" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
