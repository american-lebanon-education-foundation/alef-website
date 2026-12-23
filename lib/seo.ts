import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const SITE_URL = "https://www.usalef.org";
export const SITE_NAME = "American Lebanon Education Foundation (ALEF)";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/home/logo.png`;
export const DEFAULT_OG_IMAGE_ALT = "American Lebanon Education Foundation (ALEF) Logo";

/** Absolute image URL for Open Graph and Twitter Cards, with the site logo as fallback. */
export function absoluteAssetUrl(src?: string | null): string {
  if (!src || !src.trim()) return DEFAULT_OG_IMAGE;
  const value = src.trim();
  if (value.startsWith("https://") || value.startsWith("http://")) return value;
  return `${SITE_URL}${value.startsWith("/") ? value : `/${value}`}`;
}

export function openGraphImages(src?: string | null, alt?: string) {
  return [
    {
      url: absoluteAssetUrl(src),
      width: 1200,
      height: 630,
      alt: alt || DEFAULT_OG_IMAGE_ALT,
    },
  ];
}

const FALLBACK_DESCRIPTION =
  "Educating communities and advancing sovereignty, transparency, and civic engagement for Lebanon.";

const DEFAULT_KEYWORDS = [
  "Lebanon sovereignty and political reform",
  "Lebanon government transparency and accountability",
  "Anti-corruption initiatives in Lebanon",
  "Lebanon economic reform and recovery",
  "Lebanon political analysis and policy research",
  "Hezbollah accountability and Lebanon security",
  "Lebanese diaspora engagement and advocacy",
  "Educational resources on Lebanon",
  "American Lebanon Education Foundation",
  "USALEF",
];

// Utility pages that should never appear in search results.
const NO_INDEX_PREFIXES = [
  "/login",
  "/profile",
  "/donate/success",
  "/submit-article",
  "/submit-podcast",
  "/submit-webinar",
  "/submit-video",
  "/submit-short",
];

// Breadcrumb labels reuse the translated navigation labels so every locale gets a real name.
const BREADCRUMB_LABEL_KEYS: Record<string, string> = {
  "/alef-profile": "menu.ourProfile",
  "/core-values": "menu.coreValues",
  "/strategic-plan": "menu.strategicPlan",
  "/congressional-advocacy": "congressional",
  "/experts-corner": "menu.expertsCorner",
  "/diaspora": "menu.diaspora",
  "/sponsors": "menu.ourSponsors",
  "/testimonials": "menu.testimonials",
  "/blogs-and-articles": "menu.blogsAndArticles",
  "/hezbollah-accountability-act": "menu.hezbollahAccountabilityAct",
  "/house-of-corruption": "menu.houseOfCorruption",
  "/house-of-cards": "menu.houseOfCards",
  "/archives": "menu.archives",
  "/book-recommendations": "menu.bookRecommendations",
  "/fallen-martyrs": "menu.fallenAngels",
  "/alef-in-the-news": "menu.inTheNews",
  "/videos": "menu.videos",
  "/shorts": "menu.shorts",
  "/podcasts": "menu.podcasts",
  "/webinars": "menu.webinars",
  "/events": "menu.events",
  "/campaigns": "menu.campaigns",
  "/contact": "menu.getInTouch",
  "/get-involved": "menu.getInvolved",
  "/faq": "menu.faq",
  "/donate": "donate",
};

export type BreadcrumbItem = { name: string; path: string };

function normalizePath(path: string): string {
  if (!path || path === "/") return "/";
  return "/" + path.split("/").filter(Boolean).join("/");
}

/** Absolute URL for a path in a locale. English has no prefix (localePrefix "as-needed"). */
export function localizedUrl(locale: string, path: string): string {
  const clean = normalizePath(path) === "/" ? "" : normalizePath(path);
  return locale === routing.defaultLocale ? `${SITE_URL}${clean}` : `${SITE_URL}/${locale}${clean}`;
}

/** hreflang map for a path: every locale plus x-default pointing at English. */
export function languageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[locale] = localizedUrl(locale, path);
  }
  languages["x-default"] = localizedUrl(routing.defaultLocale, path);
  return languages;
}

export function isNoIndexPath(path: string): boolean {
  const clean = normalizePath(path);
  return NO_INDEX_PREFIXES.some((prefix) => clean === prefix || clean.startsWith(prefix + "/"));
}

/**
 * Metadata for a static route, built from the route path instead of request headers,
 * so the page can be statically rendered and cached.
 */
export async function buildPageMetadata(locale: string, path: string): Promise<Metadata> {
  const basePath = normalizePath(path);
  const segments = basePath.split("/").filter(Boolean);
  const pageKey = segments.length > 0 ? segments.join("-") : "home";
  const canonical = localizedUrl(locale, basePath);

  let title = SITE_NAME;
  let description = FALLBACK_DESCRIPTION;
  let keywords = DEFAULT_KEYWORDS;

  try {
    const t = await getTranslations({ locale, namespace: "Metadata" });
    if (t.has(`pages.${pageKey}.title`)) {
      title = t(`pages.${pageKey}.title`);
      description = t(`pages.${pageKey}.description`);
    } else {
      title = t("defaultTitle");
      description = t("defaultDescription");
    }
    if (t.has(`pages.${pageKey}.keywords`)) {
      const pageKeywords = t(`pages.${pageKey}.keywords`)
        .split(",")
        .map((k: string) => k.trim())
        .filter(Boolean);
      if (pageKeywords.length > 0) keywords = pageKeywords;
    }
  } catch {
    // Keep the safe defaults above if a translation is missing.
  }

  return {
    title,
    description,
    keywords,
    robots: isNoIndexPath(basePath) ? { index: false, follow: false } : undefined,
    alternates: {
      canonical,
      languages: languageAlternates(basePath),
    },
    openGraph: {
      type: "website",
      url: canonical,
      title,
      description,
      siteName: SITE_NAME,
      images: openGraphImages(),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

/**
 * Breadcrumb trail for a route with real, translated names.
 * Returns an empty list for the home page and for noindex utility pages.
 */
export async function buildBreadcrumbs(
  locale: string,
  path: string,
  leafName?: string
): Promise<BreadcrumbItem[]> {
  const basePath = normalizePath(path);
  if (basePath === "/" || isNoIndexPath(basePath)) return [];

  const t = await getTranslations({ locale, namespace: "Navbar" });
  const items: BreadcrumbItem[] = [{ name: t("home"), path: "/" }];
  const segments = basePath.split("/").filter(Boolean);

  segments.forEach((_, index) => {
    const subPath = "/" + segments.slice(0, index + 1).join("/");
    const isLeaf = index === segments.length - 1;
    const key = BREADCRUMB_LABEL_KEYS[subPath];
    let name: string | undefined;
    if (isLeaf && leafName) {
      name = leafName.trim();
    } else if (key && t.has(key)) {
      name = t(key);
    }
    if (name) items.push({ name, path: subPath });
  });

  return items.length > 1 ? items : [];
}
