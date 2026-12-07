"use client";

import { ChevronDown, Menu, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { EXPLORE_TOPICS, PLATFORM_NAV_LINKS } from "@/content/nav";
import { AudienceBar } from "./AudienceBar";
import { MobileDrawer } from "./MobileDrawer";
import { SearchBox } from "./SearchBox";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setExploreOpen(false);
        setDrawerOpen(false);
      }
    }
    function onClickOutside(e: MouseEvent) {
      if (exploreRef.current && !exploreRef.current.contains(e.target as Node)) {
        setExploreOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  return (
    <header
      data-testid="site-header"
      className={`sticky top-0 z-40 w-full bg-[var(--surface)] ${
        scrolled ? "shadow-[0_1px_0_0_var(--stroke)]" : ""
      }`}
    >
      <AudienceBar collapsed={scrolled} />

      <div className="w-full bg-[var(--surface)]">
        <div className="max-w-[1440px] mx-auto h-[65px] px-[16px] sm:px-[48px] flex items-center justify-between gap-3 xl:gap-4">
          {/* Compact Left: Hamburger (< 1024) */}
          <div className="flex items-center gap-3 xl:gap-4 min-w-0">
            <button
              type="button"
              data-testid="mobile-menu-btn"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden w-[36px] h-[36px] inline-flex items-center justify-center rounded-[8px] text-[var(--ink)] hover:bg-[var(--primary-tint)] cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <a
              href="#"
              className="text-[22px] leading-[18px] font-bold tracking-[-0.03em] text-[var(--primary)] no-underline whitespace-nowrap"
              style={{ minWidth: "104px" }}
            >
              Northlight
            </a>

            {/* Desktop Explore Dropdown + Platform Section Links */}
            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1 xl:gap-2">
              <div
                ref={exploreRef}
                className="relative"
                onBlur={(e) => {
                  if (!exploreRef.current?.contains(e.relatedTarget as Node)) {
                    setExploreOpen(false);
                  }
                }}
              >
                <button
                  type="button"
                  aria-expanded={exploreOpen}
                  aria-controls="explore-menu-panel"
                  onClick={() => setExploreOpen((prev) => !prev)}
                  className={`inline-flex items-center justify-center gap-1.5 h-[36px] min-w-[80px] px-[8px] rounded-[8px] text-[14px] leading-[20px] font-normal text-[var(--ink-weak)] cursor-pointer transition-colors ${
                    exploreOpen ? "bg-[var(--primary-tint)] text-[var(--primary)]" : "hover:bg-[var(--primary-tint)]"
                  }`}
                >
                  <span>Explore</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${exploreOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                {exploreOpen && (
                  <div
                    id="explore-menu-panel"
                    className="absolute left-0 top-[44px] w-[420px] rounded-[8px] bg-[var(--surface)] p-[24px] border border-[var(--surface-weak-2)] z-50"
                    style={{ boxShadow: "var(--elev-2)" }}
                  >
                    <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--ink-weak)] mb-3">
                      Open-Source Learning Topics
                    </p>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                      {EXPLORE_TOPICS.map((topic) => (
                        <a
                          key={topic.label}
                          href={topic.href}
                          onClick={() => setExploreOpen(false)}
                          className="py-1.5 text-[14px] text-[var(--ink)] hover:text-[var(--primary)] hover:underline no-underline"
                        >
                          {topic.label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {PLATFORM_NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[14px] leading-[20px] font-normal text-[var(--ink-weak)] hover:text-[var(--primary)] no-underline px-2 py-1.5 whitespace-nowrap rounded-[6px] hover:bg-[var(--primary-tint)] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Desktop Search Pill */}
          <div className="hidden xl:flex flex-1 justify-center max-w-[300px] 2xl:max-w-[360px]">
            <SearchBox />
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              data-testid="mobile-search-btn"
              aria-label={mobileSearchOpen ? "Close search" : "Open search"}
              aria-expanded={mobileSearchOpen}
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              className="xl:hidden w-[36px] h-[36px] inline-flex items-center justify-center rounded-[8px] text-[var(--ink)] hover:bg-[var(--primary-tint)] cursor-pointer"
            >
              {mobileSearchOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Search className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <a
              href="#modules"
              className="hidden sm:inline-flex items-center justify-center nl-btn-outline min-w-[103px] h-[36px] px-[12px] py-[8px] rounded-[8px] text-[14px] leading-[20px] font-bold no-underline whitespace-nowrap"
            >
              Join for Free
            </a>
          </div>
        </div>

        {/* Expandable Compact Search Row (< 1280) */}
        {mobileSearchOpen && (
          <div className="xl:hidden px-[16px] sm:px-[48px] pb-3 border-b border-[var(--surface-weak-2)]">
            <SearchBox className="max-w-none" />
          </div>
        )}
      </div>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </header>
  );
}
