import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import BreadcrumbJsonLd from "@/app/components/SEO/BreadcrumbJsonLd";
import { buildBreadcrumbs, buildPageMetadata } from "@/lib/seo";
import { client } from "@/sanity/lib/client";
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

  let authorNames: string[] = ["ALEF Team"];
  try {
    const authorsRaw = await client.fetch<{ name?: string }[]>(
      `*[_type == "author" && defined(name.en)] | order(order asc, name.en asc) { "name": name.en }`
    );
    const names = authorsRaw.map((a) => a.name?.trim()).filter(Boolean) as string[];
    authorNames = Array.from(new Set(["ALEF Team", ...names]));
  } catch {
    // Fallback to ALEF Team if Sanity read fails
  }

  return (
    <>
      <BreadcrumbJsonLd locale={locale} items={breadcrumbs} />
      <SubmitArticleClient authors={authorNames} />
    </>
  );
}
