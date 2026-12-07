import { Sparkles } from "lucide-react";
import { generateNetworkArt } from "@/lib/seededArt";

interface SeriesThumbProps {
  slug: string;
  title: string;
  badges: [string, string, string];
}

export function SeriesThumb({ slug, title, badges }: SeriesThumbProps) {
  const art = generateNetworkArt(slug, 387, 218);
  const gradId = `nl-blob-${slug}`;

  return (
    <div className="relative w-full aspect-[387/218] bg-[var(--ink)] overflow-hidden mb-[12px]">
      <svg
        viewBox="0 0 387 218"
        width={387}
        height={218}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full block"
      >
        <defs>
          <radialGradient
            id={gradId}
            cx={`${Math.round((art.blobX / 387) * 100)}%`}
            cy={`${Math.round((art.blobY / 218) * 100)}%`}
            r="68%"
          >
            <stop offset="0%" stopColor="#5b2bd6" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#2a0a6b" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0d0f12" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="387" height="218" fill="#0d0f12" />
        <rect width="387" height="218" fill={`url(#${gradId})`} />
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
          <circle
            key={idx}
            cx={n.x}
            cy={n.y}
            r={n.r}
            fill="#ffffff"
            fillOpacity={n.opacity}
          />
        ))}
      </svg>

      {/* Live HTML overlay */}
      <div className="relative z-10 h-full flex flex-col justify-between p-[16px] pl-[20px]">
        <div>
          <span className="inline-flex items-center gap-[5px] px-[10px] py-[4px] rounded-[50px] border border-white/40 text-[12px] leading-[16px] font-semibold text-white bg-black/20">
            <Sparkles className="w-[12px] h-[12px]" aria-hidden="true" />
            AI Series
          </span>
        </div>

        <h3 className="m-0 text-[24px] leading-[28px] font-normal text-white max-w-[270px] line-clamp-2">
          {title}
        </h3>

        <div className="flex items-center gap-[8px]" aria-label="Included focus areas">
          {badges.map((code, idx) => (
            <span
              key={`${slug}-${idx}`}
              className="w-[28px] h-[28px] rounded-full bg-white text-[var(--ink)] text-[11px] font-bold inline-flex items-center justify-center tracking-tight"
            >
              {code}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
