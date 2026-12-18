import type { Metadata } from "next";
import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import BreadcrumbJsonLd from "@/app/components/SEO/BreadcrumbJsonLd";
import { buildBreadcrumbs, buildPageMetadata } from "@/lib/seo";
import SuccessClient from "./SuccessClient";

const PAGE_PATH = "/donate/success";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, PAGE_PATH);
}

export default async function SuccessPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const breadcrumbs = await buildBreadcrumbs(locale, PAGE_PATH);
  return (
    <>
      <BreadcrumbJsonLd locale={locale} items={breadcrumbs} />
      <Suspense fallback={null}>
        <SuccessClient showStagedCopy={process.env.MONTHLY_DEFAULT_ENABLED === "true"} />
      </Suspense>
    </>
  );
}
