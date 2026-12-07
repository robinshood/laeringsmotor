import { PARTNER_HEADING, PARTNER_MARKS } from "@/content/nav";

export function PartnerStrip() {
  return (
    <section
      data-testid="section-partners"
      aria-labelledby="partners-heading"
      className="w-full bg-[var(--surface)] text-[var(--ink)]"
    >
      <div className="nl-container py-[40px]">
        <h2 id="partners-heading" className="type-title-s text-center m-0 mb-[20px] text-[var(--ink)]">
          {PARTNER_HEADING}
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-8 gap-x-[16px] gap-y-[24px] items-center justify-items-center">
          {PARTNER_MARKS.map((mark) => (
            <div
              key={mark.name}
              className="w-[113px] h-[42px] flex items-center justify-center text-center text-[var(--ink-weak)] select-none"
              style={{
                fontWeight: mark.weight,
                letterSpacing: mark.tracking,
                fontStyle: mark.italic ? "italic" : "normal",
                fontSize: "15px",
                lineHeight: "18px",
              }}
            >
              {mark.name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
