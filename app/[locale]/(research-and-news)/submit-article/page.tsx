import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import BreadcrumbJsonLd from "@/app/components/SEO/BreadcrumbJsonLd";
import { buildBreadcrumbs, buildPageMetadata } from "@/lib/seo";
import SubmitArticleClient from "./SubmitArticleClient";

const PAGE_PATH = "/submit-article";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, PAGE_PATH);
}

export default async function SubmitArticlePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const breadcrumbs = await buildBreadcrumbs(locale, PAGE_PATH);
  return (
    <>
      <BreadcrumbJsonLd locale={locale} items={breadcrumbs} />
      <SubmitArticleClient />
    </>
  );
}
