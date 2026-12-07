import { HERO_CONTENT, VALUE_CARDS } from "@/content/nav";
import { ValueCard } from "./ValueCard";

function HeroArtwork({ idPrefix, className = "" }: { idPrefix: string; className?: string }) {
  const glowId = `${idPrefix}-hero-glow`;
  const centerId = `${idPrefix}-card-center`;
  const sideId = `${idPrefix}-card-side`;
  return (
    <svg
      viewBox="0 0 589 327"
      width={589}
      height={327}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={glowId} cx="62%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#5b2bd6" stopOpacity="0.55" />
          <stop offset="65%" stopColor="#2a0a6b" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0d0f12" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={centerId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6c3ef0" />
          <stop offset="55%" stopColor="#4c20bf" />
          <stop offset="100%" stopColor="#2a0a6b" />
        </linearGradient>
        <linearGradient id={sideId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4b23b3" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#1e0852" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      <rect width="589" height="327" fill={`url(#${glowId})`} />

      {/* Faint constellation lines & dots */}
      <g stroke="#ffffff" strokeOpacity="0.24" strokeWidth="1">
        <line x1="64" y1="68" x2="148" y2="112" />
        <line x1="148" y1="112" x2="114" y2="218" />
        <line x1="468" y1="54" x2="536" y2="124" />
        <line x1="536" y1="124" x2="492" y2="242" />
        <line x1="432" y1="274" x2="528" y2="294" />
      </g>
      <g fill="#ffffff" fillOpacity="0.45">
        <circle cx="64" cy="68" r="2.2" />
        <circle cx="148" cy="112" r="2.6" />
        <circle cx="114" cy="218" r="2" />
        <circle cx="468" cy="54" r="2.5" />
        <circle cx="536" cy="124" r="2.2" />
        <circle cx="492" cy="242" r="2.4" />
        <circle cx="432" cy="274" r="2" />
        <circle cx="528" cy="294" r="1.8" />
      </g>

      {/* Left overlapping plan card */}
      <g transform="translate(110 82) rotate(-8 90 82)">
        <rect width="176" height="196" rx="16" fill={`url(#${sideId})`} stroke="#ffffff" strokeOpacity="0.22" />
        <rect x="20" y="24" width="64" height="10" rx="5" fill="#ffffff" fillOpacity="0.32" />
        <rect x="20" y="52" width="124" height="12" rx="6" fill="#ffffff" fillOpacity="0.52" />
        <rect x="20" y="74" width="96" height="10" rx="5" fill="#ffffff" fillOpacity="0.26" />
        <rect x="20" y="138" width="136" height="32" rx="8" fill="#ffffff" fillOpacity="0.12" />
      </g>

      {/* Right overlapping plan card */}
      <g transform="translate(332 76) rotate(8 90 82)">
        <rect width="176" height="196" rx="16" fill={`url(#${sideId})`} stroke="#ffffff" strokeOpacity="0.22" />
        <rect x="20" y="24" width="72" height="10" rx="5" fill="#ffffff" fillOpacity="0.32" />
        <rect x="20" y="52" width="118" height="12" rx="6" fill="#ffffff" fillOpacity="0.52" />
        <rect x="20" y="74" width="90" height="10" rx="5" fill="#ffffff" fillOpacity="0.26" />
        <circle cx="36" cy="156" r="11" fill="#ffffff" fillOpacity="0.24" />
        <circle cx="64" cy="156" r="11" fill="#ffffff" fillOpacity="0.18" />
      </g>

      {/* Center brighter hero plan card */}
      <g transform="translate(204 42)">
        <rect width="208" height="236" rx="18" fill={`url(#${centerId})`} stroke="#ffffff" strokeOpacity="0.48" strokeWidth="1.2" />
        <rect x="22" y="24" width="76" height="22" rx="11" fill="#ffffff" fillOpacity="0.18" stroke="#ffffff" strokeOpacity="0.42" />
        <rect x="22" y="68" width="152" height="14" rx="7" fill="#ffffff" fillOpacity="0.88" />
        <rect x="22" y="92" width="116" height="12" rx="6" fill="#ffffff" fillOpacity="0.55" />
        <rect x="22" y="124" width="164" height="8" rx="4" fill="#ffffff" fillOpacity="0.25" />
        <rect x="22" y="140" width="140" height="8" rx="4" fill="#ffffff" fillOpacity="0.2" />
        <circle cx="36" cy="194" r="13" fill="#ffffff" fillOpacity="0.9" />
        <circle cx="70" cy="194" r="13" fill="#ffffff" fillOpacity="0.72" />
        <circle cx="104" cy="194" r="13" fill="#ffffff" fillOpacity="0.54" />
      </g>

      {/* Four-point sparkle */}
      <path
        d="M424 38 L428 50 L440 54 L428 58 L424 70 L420 58 L408 54 L420 50 Z"
        fill="#ffffff"
        fillOpacity="0.92"
      />
      <path
        d="M174 44 L176.5 51.5 L184 54 L176.5 56.5 L174 64 L171.5 56.5 L164 54 L171.5 51.5 Z"
        fill="#ffffff"
        fillOpacity="0.68"
      />
    </svg>
  );
}

export function Hero() {
  return (
    <section
      data-testid="section-hero"
      className="relative w-full bg-[var(--ink)] text-white overflow-hidden"
    >
      {/* Desktop pinned right artwork */}
      <div className="hidden lg:block absolute top-0 right-0 pointer-events-none select-none">
        <HeroArtwork idPrefix="nl-desk" className="w-[589px] h-[327px] block" />
      </div>

      <div className="max-w-[1440px] mx-auto px-[16px] sm:px-[48px] pt-[32px] pb-[32px] relative z-10">
        {/* Mobile/Tablet Artwork First */}
        <div className="lg:hidden flex justify-center mb-5">
          <HeroArtwork idPrefix="nl-mob" className="w-full max-w-[340px] h-[170px]" />
        </div>

        {/* 12-column row: 7/12 text vertically centered in ~263px */}
        <div className="grid grid-cols-12 gap-[16px]">
          <div className="col-span-12 lg:col-span-7 flex flex-col justify-center lg:min-h-[263px]">
            <h1 className="type-display m-0 text-white">{HERO_CONTENT.h1}</h1>
            <p className="type-body-1 m-0 mt-[12px] text-white/95 max-w-[740px]">
              {HERO_CONTENT.paragraph}
            </p>
            <div className="mt-[20px] flex flex-wrap items-center gap-[10px]">
              <a
                href="#modules"
                className="inline-flex items-center justify-center h-[40px] px-[18px] rounded-[8px] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-[14px] leading-[20px] font-bold no-underline transition-colors"
              >
                Explore 15 Modules
              </a>
              <a
                href="#catalog"
                className="inline-flex items-center justify-center h-[40px] px-[16px] rounded-[8px] border border-white/35 bg-white/10 hover:bg-white/20 text-white text-[14px] leading-[20px] font-semibold no-underline transition-colors"
              >
                Free AI Courses
              </a>
              <a
                href="#certifications"
                className="inline-flex items-center justify-center h-[40px] px-[16px] rounded-[8px] border border-white/35 bg-white/10 hover:bg-white/20 text-white text-[14px] leading-[20px] font-semibold no-underline transition-colors"
              >
                Certifications &amp; LinkedIn
              </a>
            </div>
          </div>
        </div>

        {/* 3-up value cards inside dark hero with 32px bottom dark space */}
        <div className="mt-[24px] lg:mt-[18px] grid grid-cols-1 lg:grid-cols-3 gap-[8px] lg:gap-[16px]">
          {VALUE_CARDS.map((card) => (
            <ValueCard key={card.title} item={card} />
          ))}
        </div>
      </div>
    </section>
  );
}
