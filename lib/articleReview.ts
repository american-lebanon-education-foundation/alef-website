import { createClient, type SanityClient, type SanityDocumentStub } from "@sanity/client";
import {
  approvalSecret,
  rawDraftId,
  signApprovalToken,
  verifyApprovalToken,
  type ApprovalAction,
} from "./articleApprovalToken";
import { blocksToPortableText, portableTextToArticleBlocks } from "./articlePortableText";
import { readSanityWriteConfig, type SanityWriteConfig } from "./articleSanityDraft";
import { isReasonablePublishedDate, todayInNewYork } from "./publishedDate";
import {
  prepareTranslatedArticle,
  TARGET_LOCALES,
  excerptNeedsGeneration,
  type TranslationProvider,
} from "./articleTranslation";
import { BLOG_INDEX_QUERY, BLOG_LOCALES, BLOG_META_QUERY, BLOG_POST_QUERY } from "./blogCache";
import { resolveSiteBaseUrl } from "./draftPreview";

export const REVIEW_EMAIL_NOTE =
  "Approve and Publish opens a confirmation page first, so email scanners cannot publish or delete the draft. Confirming publishes the formatted English, Arabic, Spanish, and French article directly. No manual formatting is required.";

export type SanityMutation =
  | { type: "createOrReplace"; document: Record<string, unknown> }
  | { type: "delete"; id: string };

export interface ArticleReviewStore {
  fetchById(id: string): Promise<Record<string, unknown> | null>;
  commit(mutations: SanityMutation[]): Promise<void>;
}

type FetchLike = typeof fetch;

export type ReviewDeps = {
  env: Record<string, string | undefined>;
  store?: ArticleReviewStore;
  now?: () => number;
  revalidate?: (slug: string) => void;
  sleep?: (ms: number) => Promise<void>;
  cdnHasPublished?: (slug: string, id: string) => Promise<boolean>;
  fetchImpl?: FetchLike;
  provider?: TranslationProvider;
  logger?: (message: string) => void;
};

const SYSTEM_FIELDS = new Set(["_rev", "_createdAt", "_updatedAt"]);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function html(status: number, body: string): Response {
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
      "referrer-policy": "no-referrer",
      "x-content-type-options": "nosniff",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}

function statusForToken(reason: "malformed" | "invalid" | "expired"): number {
  if (reason === "invalid") return 401;
  if (reason === "expired") return 410;
  return 400;
}

function tokenMessage(reason: "malformed" | "invalid" | "expired"): string {
  if (reason === "expired") return "This review link has expired.";
  return "This review link is not valid.";
}

function assertDraftOnlyDeletes(mutations: SanityMutation[]) {
  for (const mutation of mutations) {
    if (mutation.type === "delete" && !mutation.id.startsWith("drafts.")) {
      throw new Error("Refusing to delete a published document.");
    }
  }
}

function isPublishConflict(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /documentNotFound|already exists|conflict|409/i.test(message);
}

function logReview(deps: ReviewDeps, message: string) {
  if (deps.logger) deps.logger(message);
  else console.error(message);
}

function page(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
  body { margin: 0; background: #f6f6f6; color: #222222; font-family: Arial, Helvetica, sans-serif; }
  main { max-width: 560px; margin: 0 auto; padding: 32px 16px 48px; }
  h1 { margin: 0 0 16px; font-size: 28px; line-height: 34px; }
  p { margin: 0 0 16px; font-size: 16px; line-height: 24px; }
  .meta { color: #555555; }
  button { display: block; width: 100%; box-sizing: border-box; margin-top: 8px; padding: 14px 16px; border: 0; border-radius: 4px; color: #ffffff; font: inherit; font-weight: bold; cursor: pointer; }
  a { color: #d32f2f; }
</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>`;
}

function errorPage(message: string): string {
  return page("Review link", `<h1>Review link</h1><p>${escapeHtml(message)}</p>`);
}

function confirmPage(input: { title: string; slug: string; action: ApprovalAction; token: string }): string {
  const approve = input.action === "approve";
  const heading = approve ? "Approve and publish" : "Reject submission";
  const detail = approve
    ? "This publishes the formatted English, Arabic, Spanish, and French article. Email scanners cannot complete this step."
    : "This deletes the unpublished draft. Nothing will be published.";
  const label = approve ? "Approve & Publish to usalef.org" : "Reject & Delete Draft";
  const color = approve ? "#1b5e20" : "#d32f2f";
  return page(
    heading,
    `<h1>${escapeHtml(heading)}</h1>
<p>${escapeHtml(input.title)}</p>
<p class="meta">Slug: ${escapeHtml(input.slug)}</p>
<p>${escapeHtml(detail)}</p>
<form method="POST" action="/api/submit-article/review">
<input type="hidden" name="token" value="${escapeHtml(input.token)}">
<button type="submit" style="background:${color}">${escapeHtml(label)}</button>
</form>`,
  );
}

function resultPage(input: { heading: string; message: string; link?: string; linkLabel?: string }): string {
  const link = input.link
    ? `<p><a href="${escapeHtml(input.link)}">${escapeHtml(input.linkLabel ?? "Open the published article")}</a></p>`
    : "";
  return page(input.heading, `<h1>${escapeHtml(input.heading)}</h1><p>${escapeHtml(input.message)}</p>${link}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function localizedText(value: unknown, locale: string): string {
  if (!isRecord(value)) return "";
  const field = value[locale];
  return typeof field === "string" ? field.trim() : "";
}

function localizedBody(value: unknown, locale: string): unknown[] {
  if (!isRecord(value)) return [];
  const field = value[locale];
  return Array.isArray(field) ? field : [];
}

function readSlug(document: Record<string, unknown>): string {
  const slug = document.slug;
  if (!isRecord(slug) || typeof slug.current !== "string") return "";
  return slug.current;
}

function articleUrl(env: Record<string, string | undefined>, slug: string): string {
  const origin = resolveSiteBaseUrl(env) ?? "https://www.usalef.org";
  return `${origin}/blogs-and-articles/${slug}`;
}

export function publishedDocument(draft: Record<string, unknown>, publishedAt: string): Record<string, unknown> {
  const document: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(draft)) {
    if (SYSTEM_FIELDS.has(key)) continue;
    document[key] = value;
  }
  document._id = rawDraftId(String(draft._id ?? ""));
  document._type = "blog";
  const current = typeof draft.publishedAt === "string" ? draft.publishedAt : "";
  document.publishedAt = isReasonablePublishedDate(current) ? current : publishedAt;
  return document;
}

async function withTranslations(draft: Record<string, unknown>, deps: ReviewDeps): Promise<Record<string, unknown>> {
  const title = localizedText(draft.title, "en");
  const excerpt = localizedText(draft.excerpt, "en");
  const englishBody = localizedBody(draft.body, "en");
  const blocks = portableTextToArticleBlocks(englishBody);
  const missingLocale = TARGET_LOCALES.some((locale) => {
    return !localizedText(draft.title, locale)
      || !localizedText(draft.excerpt, locale)
      || localizedBody(draft.body, locale).length === 0;
  });
  const weakExcerpt = excerptNeedsGeneration(excerpt);
  if (!missingLocale && !weakExcerpt) return draft;

  let prepared;
  try {
    prepared = await prepareTranslatedArticle(
      { title, excerpt, blocks },
      {
        env: deps.env,
        provider: deps.provider,
        fetchImpl: deps.fetchImpl,
        logger: deps.logger,
      },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    if (deps.logger) deps.logger(`Translation before publish failed: ${message}`);
    else console.error(`Translation before publish failed: ${message}`);
    return draft;
  }
  const titleObj: Record<string, unknown> = { ...(isRecord(draft.title) ? draft.title : {}), _type: "localizedString", en: title };
  const excerptObj: Record<string, unknown> = {
    ...(isRecord(draft.excerpt) ? draft.excerpt : {}),
    _type: "localizedText",
    en: weakExcerpt ? prepared.excerpt : excerpt,
  };
  const bodyObj: Record<string, unknown> = {
    ...(isRecord(draft.body) ? draft.body : {}),
    _type: "localizedBlockContent",
    en: englishBody.length > 0 ? englishBody : blocksToPortableText(blocks),
  };
  for (const locale of TARGET_LOCALES) {
    const fields = prepared.translation.locales[locale];
    if (!fields) continue;
    if (!localizedText(draft.title, locale) && fields.title.trim()) titleObj[locale] = fields.title.trim();
    if ((weakExcerpt || !localizedText(draft.excerpt, locale)) && fields.excerpt.trim()) {
      excerptObj[locale] = fields.excerpt.trim();
    }
    if (localizedBody(draft.body, locale).length === 0) {
      const portable = blocksToPortableText(fields.blocks);
      if (portable.length > 0) bodyObj[locale] = portable;
    }
  }
  return { ...draft, title: titleObj, excerpt: excerptObj, body: bodyObj };
}

export function createArticleReviewStore(config: SanityWriteConfig): ArticleReviewStore {
  const client: SanityClient = createClient({
    projectId: config.projectId,
    dataset: config.dataset,
    apiVersion: config.apiVersion,
    token: config.token,
    useCdn: false,
    perspective: "raw",
  });
  return {
    async fetchById(id) {
      const document = await client.fetch<Record<string, unknown> | null>("*[_id == $id][0]", { id });
      return document ?? null;
    },
    async commit(mutations) {
      const transaction = client.transaction();
      for (const mutation of mutations) {
        if (mutation.type === "delete") transaction.delete(mutation.id);
        else transaction.createOrReplace(mutation.document as SanityDocumentStub & { _id: string });
      }
      await transaction.commit();
    },
  };
}

function storeFor(deps: ReviewDeps): ArticleReviewStore | null {
  if (deps.store) return deps.store;
  const config = readSanityWriteConfig(deps.env);
  return config ? createArticleReviewStore(config) : null;
}

async function documentTitle(store: ArticleReviewStore | null, draftId: string, slug: string): Promise<string> {
  if (!store) return slug;
  try {
    const draft = await store.fetchById(`drafts.${draftId}`);
    const published = draft ? null : await store.fetchById(draftId);
    const title = localizedText((draft ?? published)?.title, "en");
    return title || slug;
  } catch {
    return slug;
  }
}

export function buildReviewLinks(input: {
  siteBaseUrl: string;
  secret: string;
  draftId: string;
  slug: string;
  previewUrl?: string;
  now?: number;
}): { previewUrl?: string; approveUrl: string; rejectUrl: string; note: string } | null {
  if (!input.siteBaseUrl || !input.secret || !input.slug) return null;
  try {
    const approve = signApprovalToken({
      draftId: input.draftId,
      slug: input.slug,
      action: "approve",
      secret: input.secret,
      now: input.now,
    });
    const reject = signApprovalToken({
      draftId: input.draftId,
      slug: input.slug,
      action: "reject",
      secret: input.secret,
      now: input.now,
    });
    const approveUrl = new URL("/api/submit-article/review", input.siteBaseUrl);
    approveUrl.searchParams.set("token", approve);
    const rejectUrl = new URL("/api/submit-article/review", input.siteBaseUrl);
    rejectUrl.searchParams.set("token", reject);
    return {
      previewUrl: input.previewUrl,
      approveUrl: approveUrl.toString(),
      rejectUrl: rejectUrl.toString(),
      note: REVIEW_EMAIL_NOTE,
    };
  } catch {
    return null;
  }
}

export async function reviewGet(request: Request, deps: ReviewDeps): Promise<Response> {
  const secret = approvalSecret(deps.env);
  let token = "";
  try {
    token = new URL(request.url).searchParams.get("token") ?? "";
  } catch {
    return html(400, errorPage("This review link is not valid."));
  }
  if (!secret) return html(503, errorPage("Review links are not configured."));
  const verified = verifyApprovalToken(token, secret, deps.now?.() ?? Date.now());
  if (!verified.ok) {
    return html(statusForToken(verified.reason), errorPage(tokenMessage(verified.reason)));
  }
  const store = storeFor(deps);
  const title = await documentTitle(store, verified.payload.draftId, verified.payload.slug);
  return html(200, confirmPage({
    title,
    slug: verified.payload.slug,
    action: verified.payload.action,
    token,
  }));
}

function alreadyPublishedPage(env: Record<string, string | undefined>, slug: string): Response {
  return html(200, resultPage({
    heading: "Already published",
    message: "This article is already published. The published article was not changed or deleted.",
    link: articleUrl(env, slug),
  }));
}

function draftGonePage(): Response {
  return html(410, errorPage("This draft no longer exists. It may already have been rejected. Nothing was published."));
}

const PUBLISH_READ_ATTEMPTS = 6;
const CDN_READ_ATTEMPTS = 10;
const CDN_READ_DELAY_MS = 2000;

export async function waitUntilPublished(
  store: ArticleReviewStore,
  draftId: string,
  slug: string,
  sleep?: (ms: number) => Promise<void>,
): Promise<boolean> {
  const pause = sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
  for (let attempt = 0; attempt < PUBLISH_READ_ATTEMPTS; attempt += 1) {
    const published = await store.fetchById(draftId).catch(() => null);
    if (published && readSlug(published) === slug) return true;
    if (attempt === PUBLISH_READ_ATTEMPTS - 1) return false;
    await pause(Math.min(1000, 200 * 2 ** attempt));
  }
  return false;
}

export async function waitUntilCdnVisible(
  read: (slug: string, id: string) => Promise<boolean>,
  slug: string,
  id: string,
  sleep?: (ms: number) => Promise<void>,
): Promise<boolean> {
  const pause = sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
  for (let attempt = 0; attempt < CDN_READ_ATTEMPTS; attempt += 1) {
    const visible = await read(slug, id).catch(() => false);
    if (visible) return true;
    if (attempt === CDN_READ_ATTEMPTS - 1) return false;
    await pause(CDN_READ_DELAY_MS);
  }
  return false;
}

function cdnReaderFromEnv(env: Record<string, string | undefined>): ((slug: string, id: string) => Promise<boolean>) | null {
  const config = readSanityWriteConfig(env);
  if (!config) return null;
  const client = createClient({
    projectId: config.projectId,
    dataset: config.dataset,
    apiVersion: config.apiVersion,
    useCdn: true,
    perspective: "published",
  });
  return async (slug, id) => {
    const checks = await Promise.all(
      BLOG_LOCALES.map(async (locale) => {
        const [post, meta, list] = await Promise.all([
          client.fetch<{ _id?: string } | null>(BLOG_POST_QUERY, { slug, locale }, { useCdn: true }),
          client.fetch<Record<string, unknown> | null>(BLOG_META_QUERY, { slug, locale }, { useCdn: true }),
          client.fetch<Array<{ _id?: string }>>(BLOG_INDEX_QUERY, { locale }, { useCdn: true }),
        ]);
        const listed = Array.isArray(list) && list.some((item) => item?._id === id);
        return post?._id === id && meta != null && listed;
      }),
    );
    return checks.every(Boolean);
  };
}

export async function reviewPost(request: Request, deps: ReviewDeps): Promise<Response> {
  const secret = approvalSecret(deps.env);
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return html(400, errorPage("The confirmation form could not be read."));
  }
  const token = typeof form.get("token") === "string" ? String(form.get("token")) : "";
  if (!secret) return html(503, errorPage("Review links are not configured."));
  const verified = verifyApprovalToken(token, secret, deps.now?.() ?? Date.now());
  if (!verified.ok) {
    return html(statusForToken(verified.reason), errorPage(tokenMessage(verified.reason)));
  }
  const store = storeFor(deps);
  if (!store) return html(503, errorPage("Publishing is not configured."));
  const draftId = verified.payload.draftId;
  const draftKey = `drafts.${draftId}`;

  if (verified.payload.action === "reject") {
    let draft: Record<string, unknown> | null = null;
    let published: Record<string, unknown> | null = null;
    try {
      draft = await store.fetchById(draftKey);
      published = await store.fetchById(draftId);
    } catch (error) {
      const message = error instanceof Error ? error.message : "unknown error";
      logReview(deps, `Draft lookup failed: ${message}`);
      return html(500, errorPage("The draft could not be checked."));
    }
    if (published) {
      if (draft) {
        try {
          const mutations: SanityMutation[] = [{ type: "delete", id: draftKey }];
          assertDraftOnlyDeletes(mutations);
          await store.commit(mutations);
        } catch (error) {
          if (!isPublishConflict(error)) {
            logReview(deps, `Draft delete failed: ${error instanceof Error ? error.message : "unknown error"}`);
            return html(500, errorPage("The draft could not be removed."));
          }
        }
      }
      const slug = readSlug(published) || verified.payload.slug;
      return alreadyPublishedPage(deps.env, slug);
    }
    if (draft) {
      try {
        const mutations: SanityMutation[] = [{ type: "delete", id: draftKey }];
        assertDraftOnlyDeletes(mutations);
        await store.commit(mutations);
      } catch (error) {
        if (!isPublishConflict(error)) {
          logReview(deps, `Draft delete failed: ${error instanceof Error ? error.message : "unknown error"}`);
          return html(500, errorPage("The draft could not be removed."));
        }
      }
    }
    return html(200, resultPage({
      heading: "Submission rejected",
      message: "Submission rejected and draft removed. Nothing was published.",
    }));
  }

  let draft: Record<string, unknown> | null = null;
  try {
    draft = await store.fetchById(draftKey);
  } catch (error) {
    logReview(deps, `Draft lookup failed: ${error instanceof Error ? error.message : "unknown error"}`);
    return html(500, errorPage("The draft could not be checked."));
  }
  if (!draft) {
    const published = await store.fetchById(draftId).catch(() => null);
    if (published) {
      const slug = readSlug(published) || verified.payload.slug;
      return alreadyPublishedPage(deps.env, slug);
    }
    return draftGonePage();
  }
  const slug = readSlug(draft);
  if (!slug || slug !== verified.payload.slug) {
    return html(400, errorPage("This review link does not match the draft."));
  }
  const ready = await withTranslations(draft, deps);
  const publishedAt = todayInNewYork(new Date(deps.now?.() ?? Date.now()));
  const document = publishedDocument(ready, publishedAt);
  const mutations: SanityMutation[] = [
    { type: "createOrReplace", document },
    { type: "delete", id: draftKey },
  ];
  try {
    assertDraftOnlyDeletes(mutations);
    await store.commit(mutations);
  } catch (error) {
    if (isPublishConflict(error)) {
      const published = await store.fetchById(draftId).catch(() => null);
      if (published) return alreadyPublishedPage(deps.env, readSlug(published) || slug);
      const stillThere = await store.fetchById(draftKey).catch(() => null);
      if (!stillThere) return draftGonePage();
    }
    logReview(deps, `Draft publish failed: ${error instanceof Error ? error.message : "unknown error"}`);
    return html(500, errorPage("The draft could not be published. Nothing was changed."));
  }
  const publishedPage = () => html(200, resultPage({
    heading: "Article published",
    message: "The formatted article is now published in English, Arabic, Spanish, and French.",
    link: articleUrl(deps.env, slug),
    linkLabel: "Open the published article",
  }));
  const readable = await waitUntilPublished(store, draftId, slug, deps.sleep);
  if (!readable) {
    logReview(deps, "Published article was not readable yet, so cached pages were left unchanged.");
    return publishedPage();
  }
  const readCdn = deps.cdnHasPublished ?? cdnReaderFromEnv(deps.env);
  if (readCdn) {
    const onCdn = await waitUntilCdnVisible(readCdn, slug, draftId, deps.sleep);
    if (!onCdn) {
      logReview(deps, "Published article was not on the CDN yet, so cached pages were left unchanged.");
      return publishedPage();
    }
  }
  deps.revalidate?.(slug);
  return publishedPage();
}
