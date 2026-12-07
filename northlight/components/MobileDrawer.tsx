"use client";

import { X } from "lucide-react";
import { AUDIENCE_LINKS, EXPLORE_TOPICS } from "@/content/nav";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
      <div className="fixed inset-0 bg-black/45" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-[290px] max-w-[85vw] h-full bg-[var(--surface)] text-[var(--ink)] shadow-xl flex flex-col overflow-y-auto">
        <div className="h-[65px] px-4 flex items-center justify-between border-b border-[var(--surface-weak-2)]">
          <span className="text-[20px] font-bold tracking-[-0.02em] text-[var(--primary)]">Northlight</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="w-[36px] h-[36px] inline-flex items-center justify-center rounded-[8px] text-[var(--ink)] hover:bg-[var(--primary-tint)] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="p-4 flex flex-col gap-5">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--ink-weak)] mb-2">
              Audiences
            </p>
            <ul className="list-none p-0 m-0 flex flex-col gap-1">
              {AUDIENCE_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    onClick={onClose}
                    className={`block py-2 px-2 rounded-[8px] text-[15px] no-underline hover:bg-[var(--primary-tint)] ${
                      item.active ? "font-semibold text-[var(--primary)]" : "text-[var(--ink)]"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-[var(--surface-weak-2)] pt-4">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--ink-weak)] mb-2">
              Explore Topics
            </p>
            <ul className="list-none p-0 m-0 flex flex-col gap-1">
              {EXPLORE_TOPICS.map((topic) => (
                <li key={topic.label}>
                  <a
                    href={topic.href}
                    onClick={onClose}
                    className="block py-2 px-2 rounded-[8px] text-[14px] text-[var(--ink-weak)] hover:text-[var(--primary)] hover:bg-[var(--primary-tint)] no-underline"
                  >
                    {topic.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-[var(--surface-weak-2)] pt-4 flex flex-col gap-2">
            <a
              href="#"
              onClick={onClose}
              className="py-2 text-center text-[14px] font-normal text-[var(--primary)] no-underline hover:underline"
            >
              Log In
            </a>
            <a
              href="#series"
              onClick={onClose}
              className="nl-btn-outline h-[36px] rounded-[8px] inline-flex items-center justify-center text-[14px] font-bold no-underline"
            >
              Join for Free
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
