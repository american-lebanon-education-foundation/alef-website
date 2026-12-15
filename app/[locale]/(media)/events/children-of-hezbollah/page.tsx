import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import BreadcrumbJsonLd from "@/app/components/SEO/BreadcrumbJsonLd";
import { buildBreadcrumbs, buildPageMetadata } from "@/lib/seo";
import { HIDE_EVENTS } from "@/lib/navVisibility";
import ChildrenOfHezbollahEventClient from "./ChildrenOfHezbollahEventClient";

const PAGE_PATH = "/events/children-of-hezbollah";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const metadata = await buildPageMetadata(locale, PAGE_PATH);
  if (!HIDE_EVENTS) return metadata;
  return { ...metadata, robots: { index: false, follow: false } };
}

export default async function ChildrenOfHezbollahEventPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const breadcrumbs = await buildBreadcrumbs(locale, PAGE_PATH, "Children of Hezbollah");
  return (
    <>
      <BreadcrumbJsonLd locale={locale} items={breadcrumbs} />
      <ChildrenOfHezbollahEventClient />
    </>
  );
}
