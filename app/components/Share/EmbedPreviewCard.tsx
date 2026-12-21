import { SITE_NAME, SITE_URL, absoluteAssetUrl } from "@/lib/seo";

type EmbedPreviewCardProps = {
  title: string;
  description?: string;
  imageUrl?: string;
  canonicalUrl: string;
  openLabel: string;
  locale: string;
};

export default function EmbedPreviewCard({
  title,
  description,
  imageUrl,
  canonicalUrl,
  openLabel,
  locale,
}: EmbedPreviewCardProps) {
  const image = absoluteAssetUrl(imageUrl);
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <article
      dir={dir}
      className="min-h-screen bg-[#f5f5f7] text-[#141414] flex items-stretch justify-center p-3"
    >
      <a
        href={canonicalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full max-w-[720px] flex-col border border-black/10 bg-white overflow-hidden"
      >
        <div className="relative w-full h-[220px] sm:h-[260px] bg-[#0f2942] shrink-0">
          {/* Embed frames need a plain image so partner sites and crawlers see a stable preview. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={title} className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#BF0A30] mb-2">{SITE_NAME}</p>
          <h1 className="text-xl sm:text-2xl font-semibold leading-tight mb-2">{title}</h1>
          {description ? <p className="text-sm leading-relaxed text-black/70 mb-3 line-clamp-3">{description}</p> : null}
          <p className="text-xs uppercase tracking-[0.16em] text-[#BF0A30]">{openLabel}</p>
          <p className="sr-only">{SITE_URL}</p>
        </div>
      </a>
    </article>
  );
}
