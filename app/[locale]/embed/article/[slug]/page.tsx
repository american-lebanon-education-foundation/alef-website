import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import EmbedPreviewCard from "@/app/components/Share/EmbedPreviewCard";
import { getArticleEmbed } from "@/lib/embedContent";

export const revalidate = 60;

type PageProps = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: true } };
}

export default async function ArticleEmbedPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const preview = await getArticleEmbed(locale, slug);
  if (!preview) notFound();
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
