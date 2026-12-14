export const CANONICAL_SITE_ORIGIN = "https://www.usalef.org";

const ALEF_ORIGINS = ["https://usalef.org", "https://www.usalef.org"];

export type SiteOriginEnv = {
  siteUrl?: string | null;
  vercelHosts?: Array<string | null | undefined>;
};

export function siteOriginEnvFromProcess(): SiteOriginEnv {
  return {
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
    vercelHosts: [
      process.env.VERCEL_URL,
      process.env.VERCEL_BRANCH_URL,
      process.env.VERCEL_PROJECT_PRODUCTION_URL,
    ],
  };
}

function httpsOrigin(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
    if (url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function resolveSiteOrigin(requestOrigin: string | null, env?: SiteOriginEnv): string {
  const source = env ?? siteOriginEnvFromProcess();
  const allowed = new Set<string>(ALEF_ORIGINS);
  const configured = httpsOrigin(source.siteUrl);
  if (configured) allowed.add(configured);
  for (const host of source.vercelHosts ?? []) {
    const origin = httpsOrigin(host);
    if (origin) allowed.add(origin);
  }

  const requested = httpsOrigin(requestOrigin);
  if (requested && allowed.has(requested)) return requested;
  if (configured) return configured;
  return CANONICAL_SITE_ORIGIN;
}
