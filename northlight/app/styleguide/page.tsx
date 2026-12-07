import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

const SWATCHES = [
  { name: "--ink", value: "#0d0f12" },
  { name: "--ink-weak", value: "#48546e" },
  { name: "--surface", value: "#ffffff" },
  { name: "--surface-weak", value: "#f2f5fa" },
  { name: "--surface-weak-2", value: "#e9eef7" },
  { name: "--stroke", value: "#c1cbdb" },
  { name: "--stroke-strong", value: "#a7b4c9" },
  { name: "--stroke-neutral", value: "#8495b0" },
  { name: "--primary", value: "#244fb8" },
  { name: "--primary-hover", value: "#17378a" },
  { name: "--primary-pressed", value: "#3c0f8a" },
  { name: "--primary-tint", value: "#f0f5ff" },
  { name: "--focus", value: "#804ee4" },
];

export default function StyleguidePage() {
  return (
    <>
      <Header />
      <main id="main-content" className="max-w-[1440px] mx-auto px-[16px] sm:px-[48px] py-[48px]">
        <h1 className="type-display m-0 mb-2">Northlight Design Tokens &amp; Styleguide</h1>
        <p className="type-body-1 text-[var(--ink-weak)] m-0 mb-10">
          Verified colour tokens, Source Sans 3 type scale, spacing, radii, and focus rules.
        </p>

        <section className="mb-12">
          <h2 className="type-title-l m-0 mb-4">Colours</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {SWATCHES.map((s) => (
              <div
                key={s.name}
                className="rounded-[16px] border border-[var(--stroke)] overflow-hidden bg-[var(--surface)]"
              >
                <div className="h-[64px]" style={{ background: `var(${s.name})` }} />
                <div className="p-3">
                  <div className="type-subtitle text-[14px]">{s.name}</div>
                  <div className="type-body-2 text-[var(--ink-weak)]">{s.value}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <h2 className="type-title-l m-0 mb-4">Typography (Source Sans 3)</h2>
          <div className="flex flex-col gap-4 border-2 border-[var(--surface-weak-2)] rounded-[8px] p-6">
            <div className="type-display">Display 40/48 Semibold (28/32 mobile)</div>
            <div className="type-title-l">Title L 30/36 Semibold</div>
            <div className="type-title-m">Title M 20/28 Semibold</div>
            <div className="type-title-s">Title S 20/24 Semibold</div>
            <div className="type-subtitle">Subtitle 16/20 Semibold</div>
            <div className="type-body-1">Body 1 16/24 Regular paragraph text</div>
            <div className="type-body-2 text-[var(--ink-weak)]">Body 2 14/20 Regular metadata and excerpts</div>
            <div className="type-action text-[var(--primary)]">Action 14/20 Semibold button label</div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
