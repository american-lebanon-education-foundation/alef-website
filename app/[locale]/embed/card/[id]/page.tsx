import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import EmbedPreviewCard from "@/app/components/Share/EmbedPreviewCard";
import { getCardEmbed } from "@/lib/embedContent";
import { CARD_DATA } from "@/app/[locale]/(research-and-news)/house-of-cards/card-data";

type PageProps = { params: Promise<{ locale: string; id: string }> };

export function generateStaticParams() {
  return CARD_DATA.map((card) => ({ id: card.id }));
}

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: true } };
}

export default async function CardEmbedPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const preview = await getCardEmbed(locale, id);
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
