import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import BreadcrumbJsonLd from "@/app/components/SEO/BreadcrumbJsonLd";
import { buildBreadcrumbs, buildPageMetadata } from "@/lib/seo";
import { HIDE_EVENTS_AND_TESTIMONIALS } from "@/lib/navVisibility";
import EventsClient from "./EventsClient";
import ShareEmbedSection from "@/app/components/Share/ShareEmbedSection";

const PAGE_PATH = "/events";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const metadata = await buildPageMetadata(locale, PAGE_PATH);
  if (!HIDE_EVENTS_AND_TESTIMONIALS) return metadata;
  return { ...metadata, robots: { index: false, follow: false } };
}

export default async function EventsPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const breadcrumbs = await buildBreadcrumbs(locale, PAGE_PATH);
  return (
    <>
      <BreadcrumbJsonLd locale={locale} items={breadcrumbs} />
      <EventsClient />
      <ShareEmbedSection locale={locale} path={PAGE_PATH} />
    </>
  );
}
