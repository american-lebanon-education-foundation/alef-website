import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { BLOG_META_QUERY, blogFetchOptions } from "@/lib/blogCache";
import { CARD_DATA } from "@/app/[locale]/(research-and-news)/house-of-cards/card-data";
import { getTranslations } from "next-intl/server";
import { absoluteAssetUrl, localizedUrl } from "@/lib/seo";

export type EmbedPreview = {
  title: string;
  description: string;
  imageUrl: string;
  canonicalUrl: string;
};

const MEDIA_TYPES = {
  video: { sanityType: "video", listingPath: "/videos" },
  short: { sanityType: "short", listingPath: "/shorts" },
  podcast: { sanityType: "podcast", listingPath: "/podcasts" },
  webinar: { sanityType: "webinar", listingPath: "/webinars" },
} as const;

export type MediaEmbedKind = keyof typeof MEDIA_TYPES;

export function isMediaEmbedKind(value: string): value is MediaEmbedKind {
  return value in MEDIA_TYPES;
}

export async function getArticleEmbed(locale: string, slug: string): Promise<EmbedPreview | null> {
  const post = await client.fetch(BLOG_META_QUERY, { slug, locale }, blogFetchOptions(slug));
  if (!post) return null;
  const title = post.seoTitle || post.title;
  const description =
    post.seoDescription ||
    post.excerpt ||
    `Read the latest analysis from American Lebanon Education Foundation regarding: ${post.title}`;
  const imageUrl = post.mainImage ? urlFor(post.mainImage).width(1200).height(630).url() : absoluteAssetUrl();
  return {
    title,
    description,
    imageUrl: absoluteAssetUrl(imageUrl),
    canonicalUrl: localizedUrl(locale, `/blogs-and-articles/${slug}`),
  };
}

export async function getMediaEmbed(
  locale: string,
  kind: MediaEmbedKind,
  slug: string
): Promise<EmbedPreview | null> {
  const config = MEDIA_TYPES[kind];
  const item = await client.fetch(
    `*[_type == $type && slug.current == $slug][0]{
      "title": coalesce(title[$locale], title.en, title),
      "description": coalesce(description[$locale], description.en, description),
      thumbnail,
      mainImage
    }`,
    { type: config.sanityType, slug, locale }
  );
  if (!item?.title) return null;
  const imageSource = item.thumbnail || item.mainImage;
  const imageUrl = imageSource ? urlFor(imageSource).width(1200).height(630).url() : absoluteAssetUrl();
  return {
    title: item.title,
    description: typeof item.description === "string" && item.description.trim() ? item.description : item.title,
    imageUrl: absoluteAssetUrl(imageUrl),
    canonicalUrl: `${localizedUrl(locale, config.listingPath)}#${slug}`,
  };
}

export async function getCardEmbed(locale: string, id: string): Promise<EmbedPreview | null> {
  const card = CARD_DATA.find((entry) => entry.id === id);
  if (!card) return null;
  const t = await getTranslations({ locale, namespace: "HouseOfCardsPage" });
  return {
    title: t(`cards.${id}.name`),
    description: t(`cards.${id}.summary`),
    imageUrl: absoluteAssetUrl(card.image),
    canonicalUrl: localizedUrl(locale, `/house-of-cards/${id}`),
  };
}

export async function getPageEmbed(locale: string, path: string): Promise<EmbedPreview> {
  const clean = "/" + path.split("/").filter(Boolean).join("/");
  const pageKey = clean === "/" ? "home" : clean.split("/").filter(Boolean).join("-");
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const title = t.has(`pages.${pageKey}.title`) ? t(`pages.${pageKey}.title`) : t("defaultTitle");
  const description = t.has(`pages.${pageKey}.description`)
    ? t(`pages.${pageKey}.description`)
    : t("defaultDescription");
  return {
    title,
    description,
    imageUrl: absoluteAssetUrl(),
    canonicalUrl: localizedUrl(locale, clean === "/" ? "/" : clean),
  };
}
