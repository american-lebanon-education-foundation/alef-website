"use client";

import { useCallback, useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Check,
  Code2,
  Copy,
  Link2,
  Mail,
  Share2,
  X,
} from "lucide-react";
import {
  SHARE_PLATFORMS,
  absoluteEmbedUrl,
  buildAllShareUrls,
  buildHtmlCardSnippet,
  buildIframeEmbedSnippet,
  canonicalShareUrl,
  embedContentPath,
  type SharePlatform,
} from "@/lib/share";
import { absoluteAssetUrl } from "@/lib/seo";

export type ShareEmbedProps = {
  path: string;
  title: string;
  description?: string;
  imageUrl?: string;
  hash?: string;
  embedPath?: string;
  variant?: "full" | "compact" | "inline";
  tone?: "default" | "onDark";
  divided?: boolean;
};

async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to the textarea fallback.
  }

  try {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.insetInlineStart = "-9999px";
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(field);
    return ok;
  } catch {
    return false;
  }
}

function subscribeNativeShare() {
  return () => {};
}

function getNativeShareSnapshot() {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

function getNativeShareServerSnapshot() {
  return false;
}

const PLATFORM_LABEL_KEYS: Record<SharePlatform, string> = {
  x: "x",
  facebook: "facebook",
  linkedin: "linkedin",
  whatsapp: "whatsapp",
  telegram: "telegram",
  reddit: "reddit",
  email: "email",
};

export default function ShareEmbed({
  path,
  title,
  description,
  imageUrl,
  hash,
  embedPath,
  variant = "full",
  tone = "default",
  divided = true,
}: ShareEmbedProps) {
  const locale = useLocale();
  const t = useTranslations("ShareEmbed");
  const headingId = useId();
  const [copiedTarget, setCopiedTarget] = useState<"url" | "embed" | null>(null);
  const [embedOpen, setEmbedOpen] = useState(false);
  const [embedTab, setEmbedTab] = useState<"iframe" | "card">("iframe");
  const nativeShareReady = useSyncExternalStore(
    subscribeNativeShare,
    getNativeShareSnapshot,
    getNativeShareServerSnapshot
  );

  const canonicalUrl = useMemo(() => canonicalShareUrl(locale, path, hash), [locale, path, hash]);
  const resolvedEmbedPath = embedPath || embedContentPath(path);
  const embedUrl = useMemo(() => absoluteEmbedUrl(locale, resolvedEmbedPath), [locale, resolvedEmbedPath]);
  const previewImage = absoluteAssetUrl(imageUrl);
  const shareUrls = useMemo(
    () => buildAllShareUrls({ url: canonicalUrl, title, text: description }),
    [canonicalUrl, title, description]
  );
  const iframeSnippet = useMemo(
    () =>
      buildIframeEmbedSnippet({
        embedUrl,
        canonicalUrl,
        title,
        description,
        imageUrl: previewImage,
      }),
    [embedUrl, canonicalUrl, title, description, previewImage]
  );
  const cardSnippet = useMemo(
    () =>
      buildHtmlCardSnippet({
        embedUrl,
        canonicalUrl,
        title,
        description,
        imageUrl: previewImage,
      }),
    [embedUrl, canonicalUrl, title, description, previewImage]
  );

  useEffect(() => {
    if (!copiedTarget) return;
    const timer = window.setTimeout(() => setCopiedTarget(null), 2200);
    return () => window.clearTimeout(timer);
  }, [copiedTarget]);

  useEffect(() => {
    if (!embedOpen) return;
    document.body.classList.add("share-embed-modal-open");
    const hidden: HTMLElement[] = [];
    const hideOverlays = () => {
      document.querySelectorAll("body *").forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        if (node.closest("[data-share-embed-modal]")) return;
        if (node.dataset.shareEmbedHidden === "true") return;
        const style = window.getComputedStyle(node);
        if (style.position !== "fixed" && style.position !== "sticky") return;
        const zIndex = Number.parseInt(style.zIndex, 10);
        if (Number.isNaN(zIndex) || zIndex < 40) return;
        node.dataset.shareEmbedHidden = "true";
        hidden.push(node);
      });
    };
    hideOverlays();
    const observer = new MutationObserver(() => hideOverlays());
    observer.observe(document.body, { childList: true, subtree: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEmbedOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      observer.disconnect();
      document.body.classList.remove("share-embed-modal-open");
      hidden.forEach((node) => {
        delete node.dataset.shareEmbedHidden;
      });
      window.removeEventListener("keydown", onKey);
    };
  }, [embedOpen]);

  const markCopied = useCallback((target: "url" | "embed") => {
    setCopiedTarget(target);
  }, []);

  const handleCopyUrl = useCallback(async () => {
    const ok = await copyText(canonicalUrl);
    if (ok) markCopied("url");
  }, [canonicalUrl, markCopied]);

  const handleCopyEmbed = useCallback(async () => {
    const snippet = embedTab === "iframe" ? iframeSnippet : cardSnippet;
    const ok = await copyText(snippet);
    if (ok) markCopied("embed");
  }, [embedTab, iframeSnippet, cardSnippet, markCopied]);

  const handleNativeShare = useCallback(async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({ title, text: description || title, url: canonicalUrl });
    } catch {
      // The visitor cancelled the native share sheet.
    }
  }, [title, description, canonicalUrl]);

  const onDark = tone === "onDark";
  const border = onDark ? "border-white/70 text-white" : "border-foreground/70 text-foreground";
  const muted = onDark ? "text-white/60" : "text-foreground/50";
  const hoverFill = onDark ? "bg-white" : "bg-foreground";
  const hoverText = onDark ? "group-hover:text-blue" : "group-hover:text-background";
  const fillSpan = () => (
    <span className={`absolute inset-0 ${hoverFill} transform scale-y-0 origin-top group-hover:scale-y-100 group-hover:origin-bottom transition-transform duration-300 ease-out -z-10`} />
  );
  const chip =
    "group relative inline-flex items-center justify-center gap-2 overflow-hidden border px-3 py-2 font-oswald text-xs uppercase tracking-[0.16em] isolate cursor-pointer transition-colors";

  const actionRow = (
    <div className={`flex flex-wrap items-center gap-2 ${variant === "full" ? "mt-5" : ""}`}>
      {nativeShareReady ? (
        <button type="button" onClick={handleNativeShare} className={`${chip} ${border}`} aria-label={t("nativeShare")}>
          <span className={`relative z-10 inline-flex items-center gap-2 ${hoverText}`}>
            <Share2 className="w-3.5 h-3.5" />
            {variant === "compact" ? t("share") : t("nativeShare")}
          </span>
          {fillSpan()}
        </button>
      ) : null}

      {SHARE_PLATFORMS.map((platform) => (
        <a
          key={platform}
          href={shareUrls[platform]}
          target={platform === "email" ? undefined : "_blank"}
          rel={platform === "email" ? undefined : "noopener noreferrer"}
          className={`${chip} ${border}`}
          aria-label={t(PLATFORM_LABEL_KEYS[platform])}
        >
          <span className={`relative z-10 inline-flex items-center gap-2 ${hoverText}`}>
            {platform === "email" ? <Mail className="w-3.5 h-3.5" /> : null}
            {t(PLATFORM_LABEL_KEYS[platform])}
          </span>
          {fillSpan()}
        </a>
      ))}

      <button type="button" onClick={handleCopyUrl} className={`${chip} ${border}`} aria-live="polite">
        <span className={`relative z-10 inline-flex items-center gap-2 ${hoverText}`}>
          {copiedTarget === "url" ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
          {copiedTarget === "url" ? t("copied") : t("copyUrl")}
        </span>
        {fillSpan()}
      </button>

      <button type="button" onClick={() => setEmbedOpen(true)} className={`${chip} ${border}`}>
        <span className={`relative z-10 inline-flex items-center gap-2 ${hoverText}`}>
          <Code2 className="w-3.5 h-3.5" />
          {t("embed")}
        </span>
        {fillSpan()}
      </button>
    </div>
  );

  return (
    <section
      className={
        variant === "full"
          ? divided
            ? `w-full border-t ${onDark ? "border-white/20" : "border-foreground/20"} pt-10`
            : "w-full"
          : "w-full"
      }
      aria-labelledby={variant === "full" ? headingId : undefined}
    >
      {variant === "full" ? (
        <div>
          <p className="font-oswald text-xs uppercase tracking-[0.3em] text-red mb-3">{t("kicker")}</p>
          <h2 id={headingId} className={`font-bebas text-3xl md:text-4xl uppercase tracking-wide ${onDark ? "text-white" : "text-foreground"}`}>
            {t("heading")}
          </h2>
          <p className={`mt-3 font-oswald text-sm md:text-base leading-relaxed ${muted}`}>{t("intro")}</p>
        </div>
      ) : null}

      {variant === "compact" ? (
        <details className="group/share">
          <summary className={`${chip} ${border} list-none [&::-webkit-details-marker]:hidden`}>
            <span className={`relative z-10 inline-flex items-center gap-2 ${hoverText}`}>
              <Share2 className="w-3.5 h-3.5" />
              {t("share")}
            </span>
            {fillSpan()}
          </summary>
          <div className="mt-3">{actionRow}</div>
        </details>
      ) : (
        actionRow
      )}

      {embedOpen ? (
        <div
          className="fixed inset-0 z-[2147483000] flex items-end sm:items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${headingId}-embed`}
          data-share-embed-modal
          data-lenis-prevent
          onClick={() => setEmbedOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-background text-foreground border border-foreground/20 p-5 sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="font-oswald text-xs uppercase tracking-[0.3em] text-red mb-2">{t("embed")}</p>
                <h3 id={`${headingId}-embed`} className="font-bebas text-3xl uppercase tracking-wide">
                  {t("embedTitle")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEmbedOpen(false)}
                className="border border-foreground/40 p-2 cursor-pointer"
                aria-label={t("close")}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-4" role="tablist" aria-label={t("embedTitle")}>
              <button
                type="button"
                role="tab"
                aria-selected={embedTab === "iframe"}
                onClick={() => {
                  setEmbedTab("iframe");
                  setCopiedTarget(null);
                }}
                className={`px-3 py-2 font-oswald text-xs uppercase tracking-[0.16em] border cursor-pointer ${
                  embedTab === "iframe" ? "bg-red border-red text-white" : "border-foreground/40"
                }`}
              >
                {t("iframeTab")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={embedTab === "card"}
                onClick={() => {
                  setEmbedTab("card");
                  setCopiedTarget(null);
                }}
                className={`px-3 py-2 font-oswald text-xs uppercase tracking-[0.16em] border cursor-pointer ${
                  embedTab === "card" ? "bg-red border-red text-white" : "border-foreground/40"
                }`}
              >
                {t("cardTab")}
              </button>
            </div>

            <p className="font-oswald text-sm text-foreground/60 mb-3">
              {embedTab === "iframe" ? t("iframeHelp") : t("cardHelp")}
            </p>

            <label className="sr-only" htmlFor={`${headingId}-snippet`}>
              {t("embedTitle")}
            </label>
            <textarea
              id={`${headingId}-snippet`}
              readOnly
              value={embedTab === "iframe" ? iframeSnippet : cardSnippet}
              className="w-full min-h-[160px] border border-foreground/20 bg-foreground/5 p-3 font-mono text-xs leading-relaxed"
            />

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyEmbed}
                className="group relative inline-flex items-center gap-2 overflow-hidden border border-foreground/70 px-4 py-2 font-oswald text-xs uppercase tracking-[0.16em] isolate cursor-pointer"
              >
                <span className="relative z-10 inline-flex items-center gap-2 group-hover:text-background">
                  {copiedTarget === "embed" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedTarget === "embed" ? t("copied") : t("copyCode")}
                </span>
                <span className="absolute inset-0 bg-foreground transform scale-y-0 origin-top group-hover:scale-y-100 group-hover:origin-bottom transition-transform duration-300 ease-out -z-10" />
              </button>
              <a
                href={canonicalUrl}
                className="font-oswald text-xs uppercase tracking-[0.16em] text-red underline underline-offset-4"
              >
                {t("openPage")}
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
