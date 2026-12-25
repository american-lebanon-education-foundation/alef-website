import { timingSafeEqual } from "node:crypto";

export const DRAFT_LOCALES = ["en", "ar", "es", "fr", "pt"] as const;
export type DraftLocale = (typeof DRAFT_LOCALES)[number];

const SLUG_PATTERN = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/;
const MAX_SLUG_LENGTH = 200;
const SAFE_REDIRECT_PATTERN = /^\/(?:[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*)?\/?$/;
const MAX_SECRET_LENGTH = 1024;
const MAX_REDIRECT_LENGTH = 2048;

export function draftPreviewConfigured(secret: string | undefined, token: string | undefined): boolean {
  return Boolean(secret?.trim()) && Boolean(token?.trim());
}

export function secretsMatch(provided: string, expected: string): boolean {
  if (
    provided.length === 0 ||
    provided.length > MAX_SECRET_LENGTH ||
    expected.length > MAX_SECRET_LENGTH
  ) {
    return false;
  }
  const providedBuf = Buffer.from(provided, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  const length = Math.max(providedBuf.length, expectedBuf.length, 1);
  const left = Buffer.alloc(length);
  const right = Buffer.alloc(length);
  providedBuf.copy(left);
  expectedBuf.copy(right);
  return timingSafeEqual(left, right) && providedBuf.length === expectedBuf.length;
}

export function isSafeSlug(slug: string): boolean {
  return slug.length > 0 && slug.length <= MAX_SLUG_LENGTH && SLUG_PATTERN.test(slug);
}

export function parseDraftLocale(value: string | null): DraftLocale | null {
  if (value === null || value === "") return "en";
  if ((DRAFT_LOCALES as readonly string[]).includes(value)) return value as DraftLocale;
  return null;
}

export const DRAFT_LOCALE_LABELS: Record<DraftLocale, string> = {
  en: "English",
  ar: "Arabic",
  es: "Spanish",
  fr: "French",
  pt: "Portuguese",
};

export function articlePath(locale: DraftLocale, slug: string): string {
  if (locale === "en") return `/blogs-and-articles/${slug}`;
  return `/${locale}/blogs-and-articles/${slug}`;
}

export function resolveSiteBaseUrl(env: Record<string, string | undefined>): string | null {
  const raw = env.NEXT_PUBLIC_SITE_URL?.trim() || env.SITE_URL?.trim() || "";
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function buildDraftPreviewUrl(input: {
  siteBaseUrl: string;
  secret: string;
  slug: string;
  locale?: DraftLocale;
}): string | null {
  const secret = input.secret.trim();
  const locale = input.locale ?? "en";
  if (!secret || !isSafeSlug(input.slug)) return null;
  if (!(DRAFT_LOCALES as readonly string[]).includes(locale)) return null;
  let origin: string;
  try {
    const base = new URL(input.siteBaseUrl);
    if (base.protocol !== "https:" && base.protocol !== "http:") return null;
    origin = base.origin;
  } catch {
    return null;
  }
  const url = new URL("/api/draft-mode/enable", origin);
  url.searchParams.set("secret", secret);
  url.searchParams.set("slug", input.slug);
  url.searchParams.set("locale", locale);
  return url.toString();
}

export function exitPreviewPath(locale: string, slug: string): string {
  const prefix = locale === "en" ? "" : `/${locale}`;
  return `/api/draft-mode/disable?redirect=${encodeURIComponent(`${prefix}/blogs-and-articles/${slug}`)}`;
}

export function safeRelativeRedirect(value: string | null): string {
  if (!value) return "/";
  if (value.length > MAX_REDIRECT_LENGTH) return "/";

  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    return "/";
  }

  if (!SAFE_REDIRECT_PATTERN.test(decoded)) return "/";
  return decoded;
}
