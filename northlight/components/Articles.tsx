"use client";

import { useEffect, useState } from "react";
import { ARTICLES, ARTICLES_HEADING, ARTICLES_SUBHEADING } from "@/content/articles";
import { ArticleCard } from "./ArticleCard";

export function Articles() {
  const [expanded, setExpanded] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const collapsedCount = isDesktop ? 4 : 1;
  const visible = expanded ? ARTICLES : ARTICLES.slice(0, collapsedCount);
  const hiddenCount = ARTICLES.length - collapsedCount;

  return (
    <section
      id="articles"
      data-testid="section-articles"
      aria-labelledby="articles-heading"
      className="w-full bg-[var(--surface-weak)] text-[var(--ink)]"
    >
      <div className="nl-container py-[36px]">
        <h2 id="articles-heading" className="type-title-s m-0 text-left text-[var(--ink)]">
          {ARTICLES_HEADING}
        </h2>
        <p className="type-body-1 m-0 mt-[2px] mb-[16px] text-left text-[var(--ink)]">
          {ARTICLES_SUBHEADING}
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-[16px]">
          {visible.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>

        <div className="mt-[12px]">
          <button
            type="button"
            data-testid="articles-toggle"
            onClick={() => setExpanded((prev) => !prev)}
            className="nl-btn-outline inline-flex items-center justify-center w-full lg:w-auto min-w-[112px] h-[36px] px-[16px] rounded-[8px] type-action cursor-pointer"
          >
            {expanded ? "Show fewer" : `Show ${hiddenCount} more`}
          </button>
        </div>
      </div>
    </section>
  );
}
