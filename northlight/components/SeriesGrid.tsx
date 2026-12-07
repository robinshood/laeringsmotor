import { SERIES_INTRO, SERIES_ITEMS } from "@/content/series";
import { SeriesCard } from "./SeriesCard";

export function SeriesGrid() {
  return (
    <>
      <section
        id="series"
        data-testid="section-series-intro"
        aria-labelledby="series-intro-heading"
        className="w-full bg-[var(--surface-weak)] text-[var(--ink)]"
      >
        <div className="max-w-[1440px] mx-auto px-[16px] sm:px-[48px] pt-[56px] pb-0 text-center">
          <h2 id="series-intro-heading" className="type-display m-0 text-[var(--ink)]">
            {SERIES_INTRO.heading}
          </h2>
          <p className="type-body-1 m-0 mt-[8px] text-[var(--ink)] max-w-[680px] mx-auto">
            {SERIES_INTRO.subline}
          </p>
        </div>
      </section>

      <section
        data-testid="section-series-grid"
        aria-label="AI learning plan series"
        className="w-full bg-[var(--surface-weak)] text-[var(--ink)]"
      >
        <div className="nl-container pt-[32px] pb-[48px]">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-[16px] items-stretch">
            {SERIES_ITEMS.map((item) => (
              <SeriesCard key={item.slug} item={item} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
