import type { ArticleItem } from "@/content/articles";

interface ArticleCardProps {
  article: ArticleItem;
}

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <article
      data-testid="article-card"
      className="nl-card-interactive group bg-[var(--surface)] border border-[var(--stroke)] rounded-[16px] p-[16px] min-h-[246px] max-w-[452px] w-full flex flex-col justify-between gap-[16px]"
    >
      <div className="flex flex-col gap-[12px]">
        <h3 className="type-subtitle m-0 line-clamp-2 text-[var(--ink)]">
          <a
            href={article.href}
            className="text-[var(--ink)] no-underline group-hover:underline"
          >
            {article.title}
          </a>
        </h3>
        <p className="type-body-2 m-0 text-[var(--ink-weak)] line-clamp-5">{article.excerpt}</p>
      </div>

      <p className="type-body-2 m-0 text-[var(--ink-weak)]">
        {article.date}
        {article.readTime ? ` · ${article.readTime}` : ""}
      </p>
    </article>
  );
}
