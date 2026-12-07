"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { TESTIMONIALS } from "@/content/testimonials";
import { generateNetworkArt } from "@/lib/seededArt";

function TestimonialArtwork({ slug, initials }: { slug: string; initials: string }) {
  const art = generateNetworkArt(slug, 654, 375);
  const gradId = `nl-test-${slug}`;
  return (
    <div className="relative w-full h-[240px] lg:h-[375px] bg-[var(--ink)] overflow-hidden flex items-center justify-center">
      <svg
        viewBox="0 0 654 375"
        width={654}
        height={375}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full block"
      >
        <defs>
          <radialGradient
            id={gradId}
            cx={`${Math.round((art.blobX / 654) * 100)}%`}
            cy={`${Math.round((art.blobY / 375) * 100)}%`}
            r="65%"
          >
            <stop offset="0%" stopColor="#5b2bd6" stopOpacity="0.86" />
            <stop offset="60%" stopColor="#2a0a6b" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#0d0f12" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="654" height="375" fill="#0d0f12" />
        <rect width="654" height="375" fill={`url(#${gradId})`} />
        {art.edges.map((e, idx) => (
          <line
            key={idx}
            x1={e.x1}
            y1={e.y1}
            x2={e.x2}
            y2={e.y2}
            stroke="#ffffff"
            strokeWidth="1"
            strokeOpacity={e.opacity}
          />
        ))}
        {art.nodes.map((n, idx) => (
          <circle key={idx} cx={n.x} cy={n.y} r={n.r} fill="#ffffff" fillOpacity={n.opacity} />
        ))}
      </svg>

      <div
        aria-hidden="true"
        className="relative z-10 w-[140px] h-[140px] lg:w-[200px] lg:h-[200px] rounded-full bg-white/15 border border-white/40 backdrop-blur-sm flex items-center justify-center text-white text-[44px] lg:text-[56px] font-semibold tracking-tight"
      >
        {initials}
      </div>
    </div>
  );
}

export function Testimonials() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    duration: reducedMotion ? 0 : 25,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((idx: number) => emblaApi?.scrollTo(idx), [emblaApi]);

  return (
    <section
      data-testid="section-testimonials"
      aria-label="Learner stories"
      className="w-full bg-[var(--surface)] text-[var(--ink)]"
    >
      <div className="max-w-[1440px] mx-auto px-[16px] sm:px-[48px] pt-[48px] pb-[32px]">
        <div
          role="group"
          aria-roledescription="carousel"
          aria-label="Learner testimonials"
          className="relative"
        >
          {/* Prev button */}
          <button
            type="button"
            aria-label="Previous"
            onClick={scrollPrev}
            className="nl-btn-outline absolute z-20 left-[8px] lg:left-[-24px] top-[66%] lg:top-1/2 -translate-y-1/2 w-[48px] h-[48px] rounded-full inline-flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-[22px] h-[22px]" aria-hidden="true" />
          </button>

          {/* Viewport */}
          <div ref={emblaRef} className="overflow-hidden rounded-[16px] border border-[var(--surface-weak-2)]">
            <div className="flex">
              {TESTIMONIALS.map((item, idx) => {
                const isActive = idx === selectedIndex;
                return (
                  <div
                    key={item.id}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`Slide ${idx + 1}`}
                    aria-hidden={!isActive}
                    inert={!isActive}
                    data-active={isActive ? "true" : "false"}
                    className="flex-[0_0_100%] min-w-0 grid grid-cols-1 lg:grid-cols-2 bg-[var(--surface)]"
                  >
                    <TestimonialArtwork slug={item.slug} initials={item.initials} />

                    <div className="flex flex-col justify-center p-[24px] sm:p-[32px] lg:px-[48px]">
                      <div className="relative pl-[40px]">
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-[-6px] text-[40px] leading-[40px] font-bold text-[var(--primary)] select-none"
                        >
                          &ldquo;
                        </span>
                        <blockquote className="type-title-m m-0 text-[var(--ink)]">
                          {item.quote}
                        </blockquote>
                        <p className="type-subtitle m-0 mt-[12px] text-[var(--ink)]">{item.author}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Next button */}
          <button
            type="button"
            aria-label="Next"
            onClick={scrollNext}
            className="nl-btn-outline absolute z-20 right-[8px] lg:right-[-24px] top-[66%] lg:top-1/2 -translate-y-1/2 w-[48px] h-[48px] rounded-full inline-flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-[22px] h-[22px]" aria-hidden="true" />
          </button>

          {/* Pagination dots */}
          <div className="mt-[20px] flex items-center justify-center gap-[8px]">
            {TESTIMONIALS.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`slide ${idx + 1}`}
                  aria-current={active ? "true" : undefined}
                  onClick={() => scrollTo(idx)}
                  className={`h-[8px] rounded-full border-0 p-0 cursor-pointer transition-[width,background-color] duration-200 ${
                    active
                      ? "w-[24px] bg-[var(--ink-weak)]"
                      : "w-[8px] bg-[var(--stroke-neutral)] hover:bg-[var(--ink-weak)]"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
