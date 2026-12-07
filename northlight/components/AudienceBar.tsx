"use client";

import { AUDIENCE_LINKS } from "@/content/nav";

interface AudienceBarProps {
  collapsed: boolean;
}

export function AudienceBar({ collapsed }: AudienceBarProps) {
  return (
    <div
      data-testid="audience-bar"
      aria-hidden={collapsed}
      className={`hidden lg:block w-full bg-[var(--ink)] overflow-hidden transition-[height,opacity] duration-200 ${
        collapsed ? "h-0 opacity-0 pointer-events-none" : "h-[40px] opacity-100"
      }`}
    >
      <nav aria-label="Audience navigation" className="max-w-[1440px] mx-auto px-[48px] h-[40px] flex items-center gap-4">
        {AUDIENCE_LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            tabIndex={collapsed ? -1 : undefined}
            className={`relative inline-flex items-center h-[40px] px-[8px] text-[16px] leading-[24px] text-white no-underline hover:underline ${
              link.active ? "font-semibold" : "font-normal"
            }`}
          >
            {link.label}
            {link.active && (
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 bottom-0 h-[4px] bg-white"
              />
            )}
          </a>
        ))}
      </nav>
    </div>
  );
}
