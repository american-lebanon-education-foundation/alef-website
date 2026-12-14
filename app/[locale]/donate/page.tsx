import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import BreadcrumbJsonLd from "@/app/components/SEO/BreadcrumbJsonLd";
import { buildBreadcrumbs, buildPageMetadata } from "@/lib/seo";
import DonateClient from "./DonateClient";
import DafWidgetSlot from "./DafWidgetSlot";
import DonateMonthlyLayout from "./DonateMonthlyLayout";
import { shouldShowMonthlyDefaultLayout } from "@/lib/donateMonthlyLayout";

const PAGE_PATH = "/donate";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ frequency?: string | string[] }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, PAGE_PATH);
}

export default async function DonatePage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const query = await searchParams;
  const frequency = Array.isArray(query.frequency) ? query.frequency[0] : query.frequency;
  const showStagedLayout = shouldShowMonthlyDefaultLayout({
    flag: process.env.MONTHLY_DEFAULT_ENABLED,
    frequency,
    vercelEnv: process.env.VERCEL_ENV,
  });
  setRequestLocale(locale);
  const breadcrumbs = await buildBreadcrumbs(locale, PAGE_PATH);
  return (
    <>
      <BreadcrumbJsonLd locale={locale} items={breadcrumbs} />
      {showStagedLayout ? <DonateMonthlyLayout /> : <DonateClient />}
      <DafWidgetSlot />
    </>
  );
}
