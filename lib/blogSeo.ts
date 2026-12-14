/**
 * Blog search metadata.
 *
 * seoTitle and seoDescription are optional and stored per language.
 * A language with no SEO text keeps that language's article title or excerpt.
 * Title and excerpt still fall back to English content when a translation is missing.
 * English SEO text is never used as the Arabic, Spanish, or French title or description.
 */

export const BLOG_LOCALES = ["en", "ar", "es", "fr"] as const;

export type BlogLocale = (typeof BLOG_LOCALES)[number];

/**
 * Fetch the localized SEO objects whole. Do not coalesce them to seoTitle.en
 * or seoDescription.en. Title and excerpt keep their existing English content fallback.
 */
export const BLOG_METADATA_QUERY = `*[_type == "blog" && slug.current == $slug][0] {
      "title": coalesce(title[$locale], title.en, title),
      "excerpt": coalesce(excerpt[$locale], excerpt.en, excerpt),
      seoTitle,
      seoDescription,
      category,
      keywords,
      mainImage
    }`;

const ENGLISH_SEO_FALLBACK =
  /coalesce\(\s*seo(?:Title|Description)\[\$locale\]\s*,\s*seo(?:Title|Description)\.en\s*,\s*seo(?:Title|Description)\s*\)/;

export function blogMetadataQueryFallsBackToEnglishSeo(query: string = BLOG_METADATA_QUERY): boolean {
  return ENGLISH_SEO_FALLBACK.test(query) || /\bseoTitle\.en\b/.test(query) || /\bseoDescription\.en\b/.test(query);
}

function clean(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * One language from a localized SEO field.
 * A plain string is legacy English text and is used only for English.
 */
export function readLocaleSeoField(field: unknown, locale: string): string | undefined {
  if (typeof field === "string") {
    return locale === "en" ? clean(field) : undefined;
  }
  if (!field || typeof field !== "object") return undefined;
  const record = field as Record<string, unknown>;
  if (!Object.hasOwn(record, locale)) return undefined;
  return clean(record[locale]);
}

/** Locale value, then English content, then a legacy plain string. Matches the title and excerpt query. */
export function readExistingCopy(field: unknown, locale: string): string | undefined {
  if (typeof field === "string" || field == null) return clean(field);
  if (typeof field !== "object") return undefined;
  const record = field as Record<string, unknown>;
  return clean(record[locale]) || clean(record.en) || undefined;
}

export type BlogMetadataFields = {
  title: string;
  description: string;
  imageAlt: string;
};

export function resolveBlogMetadata(input: {
  locale: string;
  title?: unknown;
  excerpt?: unknown;
  seoTitle?: unknown;
  seoDescription?: unknown;
  imageAlt?: unknown;
}): BlogMetadataFields {
  const title = readExistingCopy(input.title, input.locale);
  const excerpt = readExistingCopy(input.excerpt, input.locale);
  const seoTitle = readLocaleSeoField(input.seoTitle, input.locale);
  const seoDescription = readLocaleSeoField(input.seoDescription, input.locale);
  const baseTitle = seoTitle || title;

  return {
    title: baseTitle ? `${baseTitle} | ALEF` : "ALEF",
    description:
      seoDescription ||
      excerpt ||
      (title
        ? `Read the latest analysis from American Lebanon Education Foundation regarding: ${title}`
        : "Read the latest analysis from American Lebanon Education Foundation."),
    imageAlt: blogImageAlt(input.imageAlt, title),
  };
}

/** Prefer the Sanity image alt. Fall back to the article title when alt is missing. */
export function blogImageAlt(imageAlt: unknown, title: unknown): string {
  return clean(imageAlt) || clean(title) || "ALEF";
}
