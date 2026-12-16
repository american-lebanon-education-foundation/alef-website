import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import BreadcrumbJsonLd from "@/app/components/SEO/BreadcrumbJsonLd";
import { buildBreadcrumbs, buildPageMetadata } from "@/lib/seo";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { isExcludedSubmitArticleAuthor } from "@/lib/submitArticleAuthors";
import SubmitArticleClient, { AuthorOption } from "./SubmitArticleClient";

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

  let authors: AuthorOption[] = [{ name: "ALEF Team", image: "/home/logo.webp" }];
  try {
    const authorsRaw = await client.fetch<{ name?: string; slug?: string; image?: unknown }[]>(
      `*[_type == "author" && defined(name.en)] | order(order asc, name.en asc) { "name": name.en, "slug": slug.current, image }`
    );
    const seen = new Set<string>(["alef team"]);
    for (const a of authorsRaw) {
      if (isExcludedSubmitArticleAuthor({ name: a.name, slug: a.slug })) continue;
      const name = a.name?.trim();
      if (!name || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      const imageUrl = a.image ? urlFor(a.image).width(80).height(80).url() : undefined;
      authors.push({ name, image: imageUrl });
    }
  } catch {
    // Fallback to ALEF Team if Sanity read fails
  }

  return (
    <>
      <BreadcrumbJsonLd locale={locale} items={breadcrumbs} />
      <SubmitArticleClient authors={authors} />
    </>
  );
}
