import { ArrowRight } from "lucide-react";
import type { SeriesItem } from "@/content/series";
import { SeriesThumb } from "./SeriesThumb";

interface SeriesCardProps {
  item: SeriesItem;
}

export function SeriesCard({ item }: SeriesCardProps) {
  return (
    <article className="nl-card-interactive bg-[var(--surface)] border border-[var(--stroke-strong)] rounded-[16px] overflow-hidden p-[24px] flex flex-col justify-between h-full">
      <div>
        <SeriesThumb slug={item.slug} title={item.title} badges={item.badges} />
        <p className="type-body-2 text-[var(--ink)] m-0 mb-[16px]">{item.description}</p>
      </div>

      <div>
        <a
          href={item.href}
          className="nl-btn-outline inline-flex items-center justify-center w-full sm:w-auto h-[36px] px-[16px] rounded-[8px] type-action no-underline"
        >
          <span>{item.cta}</span>
          <ArrowRight className="w-[16px] h-[16px] ml-[8px]" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
