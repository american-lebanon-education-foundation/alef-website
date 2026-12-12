import { localizedUrl, type BreadcrumbItem } from "@/lib/seo";

type BreadcrumbJsonLdProps = {
  locale: string;
  items: BreadcrumbItem[];
};

/** Renders schema.org BreadcrumbList structured data. Every item carries a real name. */
export default function BreadcrumbJsonLd({ locale, items }: BreadcrumbJsonLdProps) {
  if (!items || items.length < 2) return null;

  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: localizedUrl(locale, item.path),
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
