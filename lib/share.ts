import { localizedUrl, SITE_URL } from "./seo";

export const SHARE_PLATFORMS = [
  "x",
  "facebook",
  "linkedin",
  "whatsapp",
  "telegram",
  "reddit",
  "email",
] as const;

export type SharePlatform = (typeof SHARE_PLATFORMS)[number];

export type SharePayload = {
  url: string;
  title: string;
  text?: string;
};

export type EmbedSnippetInput = {
  embedUrl: string;
  canonicalUrl: string;
  title: string;
  description?: string;
  imageUrl?: string;
};

const DEFAULT_EMBED_HEIGHT = 640;

export function encodeShareValue(value: string): string {
  return encodeURIComponent(value);
}

export function canonicalShareUrl(locale: string, path: string, hash?: string): string {
  const base = localizedUrl(locale, path);
  if (!hash) return base;
  const cleanHash = hash.replace(/^#/, "");
  return cleanHash ? `${base}#${cleanHash}` : base;
}

export function embedRoutePath(kind: string, slug?: string): string {
  const cleanKind = kind.replace(/^\/+|\/+$/g, "");
  if (!slug) return `/embed/${cleanKind}`;
  return `/embed/${cleanKind}/${slug.replace(/^\/+|\/+$/g, "")}`;
}

export function embedContentPath(pagePath: string): string {
  const clean = "/" + pagePath.split("/").filter(Boolean).join("/");
  return clean === "/" ? "/embed/content" : `/embed/content${clean}`;
}

export function absoluteEmbedUrl(locale: string, embedPath: string): string {
  return localizedUrl(locale, embedPath);
}

export function shareMessage(payload: SharePayload): string {
  const extra = payload.text?.trim();
  if (extra && extra !== payload.title) {
    return `${payload.title}\n${extra}\n${payload.url}`;
  }
  return `${payload.title}\n${payload.url}`;
}

export function buildShareUrl(platform: SharePlatform, payload: SharePayload): string {
  const url = encodeShareValue(payload.url);
  const title = encodeShareValue(payload.title);
  const text = encodeShareValue(payload.text?.trim() || payload.title);
  const combined = encodeShareValue(`${payload.title} ${payload.url}`.trim());

  switch (platform) {
    case "x":
      return `https://twitter.com/intent/tweet?url=${url}&text=${title}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    case "whatsapp":
      return `https://wa.me/?text=${combined}`;
    case "telegram":
      return `https://t.me/share/url?url=${url}&text=${text}`;
    case "reddit":
      return `https://www.reddit.com/submit?url=${url}&title=${title}`;
    case "email": {
      const subject = encodeShareValue(payload.title);
      const body = encodeShareValue(shareMessage(payload));
      return `mailto:?subject=${subject}&body=${body}`;
    }
    default: {
      const exhaustive: never = platform;
      return exhaustive;
    }
  }
}

export function buildAllShareUrls(payload: SharePayload): Record<SharePlatform, string> {
  return {
    x: buildShareUrl("x", payload),
    facebook: buildShareUrl("facebook", payload),
    linkedin: buildShareUrl("linkedin", payload),
    whatsapp: buildShareUrl("whatsapp", payload),
    telegram: buildShareUrl("telegram", payload),
    reddit: buildShareUrl("reddit", payload),
    email: buildShareUrl("email", payload),
  };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildIframeEmbedSnippet(input: EmbedSnippetInput, height = DEFAULT_EMBED_HEIGHT): string {
  const src = escapeHtml(input.embedUrl);
  const title = escapeHtml(input.title);
  return `<iframe src="${src}" title="${title}" width="100%" height="${height}" style="border:0;max-width:720px;width:100%;" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
}

export function buildHtmlCardSnippet(input: EmbedSnippetInput): string {
  const href = escapeHtml(input.canonicalUrl);
  const title = escapeHtml(input.title);
  const description = escapeHtml(input.description?.trim() || input.title);
  const image = escapeHtml(input.imageUrl || `${SITE_URL}/home/logo.png`);
  return [
    `<a href="${href}" target="_blank" rel="noopener noreferrer" style="display:block;max-width:560px;border:1px solid #d9d9de;background:#ffffff;color:#141414;text-decoration:none;font-family:Arial,Helvetica,sans-serif;">`,
    `<img src="${image}" alt="${title}" width="560" height="294" style="display:block;width:100%;height:auto;object-fit:cover;" />`,
    `<span style="display:block;padding:16px 18px 18px;">`,
    `<strong style="display:block;font-size:20px;line-height:1.3;margin:0 0 8px;">${title}</strong>`,
    `<span style="display:block;font-size:14px;line-height:1.5;color:#3d3d42;margin:0 0 12px;">${description}</span>`,
    `<span style="display:block;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#BF0A30;">usalef.org</span>`,
    `</span>`,
    `</a>`,
  ].join("");
}

export function isEmbedPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return /(^|\/)embed(\/|$)/.test(pathname);
}
