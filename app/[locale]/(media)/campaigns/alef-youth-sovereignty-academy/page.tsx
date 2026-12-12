import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import BreadcrumbJsonLd from "@/app/components/SEO/BreadcrumbJsonLd";
import { buildBreadcrumbs, buildPageMetadata } from "@/lib/seo";
import AlefYouthSovereigntyAcademyClient from "./AlefYouthSovereigntyAcademyClient";

const PAGE_PATH = "/campaigns/alef-youth-sovereignty-academy";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, PAGE_PATH);
}

export default async function AlefYouthSovereigntyAcademyPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const breadcrumbs = await buildBreadcrumbs(locale, PAGE_PATH, "ALEF Youth Sovereignty Academy");
  return (
    <>
      <BreadcrumbJsonLd locale={locale} items={breadcrumbs} />
      <AlefYouthSovereigntyAcademyClient />
    </>
  );
}
