import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { buildPageMetadata } from "@/lib/seo";
import { DIASPORA_PROFILES_ENABLED, diasporaRobots } from "@/lib/diasporaFlag";
import DiasporaIndex from "./DiasporaIndex";
import ShareEmbedSection from "@/app/components/Share/ShareEmbedSection";

export const revalidate = 60;

const PAGE_PATH = "/diaspora";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!DIASPORA_PROFILES_ENABLED) {
    return { robots: { index: false, follow: false } };
  }
  const metadata = await buildPageMetadata(locale, PAGE_PATH);
  return { ...metadata, robots: diasporaRobots() };
}

export default async function DiasporaPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!DIASPORA_PROFILES_ENABLED) notFound();
  return (
    <>
      <DiasporaIndex />
      <ShareEmbedSection locale={locale} path={PAGE_PATH} />
    </>
  );
}
