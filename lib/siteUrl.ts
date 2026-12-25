export const DEFAULT_SITE_URL = "https://www.usalef.org";

const PRODUCTION_ORIGINS = new Set(["https://www.usalef.org", "https://usalef.org"]);

export type SiteUrlEnv = Record<string, string | undefined>;

function stripTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

export function normalizeOrigin(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

function configuredSiteUrl(env: SiteUrlEnv): string {
  return (
    normalizeOrigin(env.NEXT_PUBLIC_SITE_URL) ||
    normalizeOrigin(env.SITE_URL) ||
    DEFAULT_SITE_URL
  );
}

function isLocalhostOrigin(origin: string): boolean {
  try {
    const url = new URL(origin);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1")
    );
  } catch {
    return false;
  }
}

function vercelPreviewOrigin(env: SiteUrlEnv): string | null {
  const raw = env.VERCEL_URL?.trim();
  if (!raw) return null;
  return normalizeOrigin(raw.startsWith("http://") || raw.startsWith("https://") ? raw : `https://${raw}`);
}

export function isAllowedSiteOrigin(origin: string, env: SiteUrlEnv = process.env): boolean {
  if (PRODUCTION_ORIGINS.has(origin)) return true;
  const configured = configuredSiteUrl(env);
  if (origin === configured) return true;
  const preview = vercelPreviewOrigin(env);
  if (preview && origin === preview) return true;
  const nodeEnv = env.NODE_ENV ?? process.env.NODE_ENV;
  if (nodeEnv !== "production" && isLocalhostOrigin(origin)) return true;
  return false;
}

export function resolveSafeSiteBaseUrl(input?: {
  origin?: string | null;
  env?: SiteUrlEnv;
}): string {
  const env = input?.env ?? process.env;
  const fallback = stripTrailingSlash(configuredSiteUrl(env));
  const origin = normalizeOrigin(input?.origin ?? null);
  if (origin && isAllowedSiteOrigin(origin, env)) {
    return origin;
  }
  return fallback || DEFAULT_SITE_URL;
}

export function absoluteSiteUrl(
  path: string,
  input?: { origin?: string | null; env?: SiteUrlEnv },
): string {
  const base = resolveSafeSiteBaseUrl(input);
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}
