import type { ValueCardItem } from "@/content/nav";

interface ValueCardProps {
  item: ValueCardItem;
}

export function ValueCard({ item }: ValueCardProps) {
  return (
    <div className="nl-value-card rounded-[16px] p-[24px] min-h-[130px] flex flex-col justify-start gap-[2px] text-[var(--ink)]">
      <h2 className="type-subtitle m-0 text-[var(--ink)]">{item.title}</h2>
      <p className="type-body-2 m-0 text-[var(--ink)]">{item.body}</p>
    </div>
  );
}
