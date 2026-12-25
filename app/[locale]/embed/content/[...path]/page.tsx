import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import EmbedPreviewCard from "@/app/components/Share/EmbedPreviewCard";
import { getPageEmbed } from "@/lib/embedContent";

type PageProps = { params: Promise<{ locale: string; path: string[] }> };

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: true } };
}

export default async function ContentEmbedPage({ params }: PageProps) {
  const { locale, path } = await params;
  setRequestLocale(locale);
  const preview = await getPageEmbed(locale, `/${path.join("/")}`);
  const t = await getTranslations({ locale, namespace: "ShareEmbed" });
  return (
    <EmbedPreviewCard
      locale={locale}
      title={preview.title}
      description={preview.description}
      imageUrl={preview.imageUrl}
      canonicalUrl={preview.canonicalUrl}
      openLabel={t("openPage")}
    />
  );
}
