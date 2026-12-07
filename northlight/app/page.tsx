import { Articles } from "@/components/Articles";
import { CatalogSection } from "@/components/CatalogSection";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { LinkedInHub } from "@/components/LinkedInHub";
import { ModuleExplorer } from "@/components/ModuleExplorer";
import { PartnerStrip } from "@/components/PartnerStrip";
import { SeriesGrid } from "@/components/SeriesGrid";
import { Testimonials } from "@/components/Testimonials";
import { FAQ_ITEMS } from "@/content/faq";

export default function HomePage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Header />
      <main id="main-content">
        <Hero />
        <PartnerStrip />
        <ModuleExplorer />
        <CatalogSection />
        <LinkedInHub />
        <SeriesGrid />
        <Testimonials />
        <Faq />
        <Articles />
      </main>
      <Footer />
    </>
  );
}
