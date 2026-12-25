import { render } from "@react-email/render";
import * as React from "react";
import { ArticleSubmissionTemplate } from "@/app/components/ArticleSubmissionTemplate";
import { approvalSecret } from "./articleApprovalToken";
import { buildReviewLinks } from "./articleReview";
import { describeDraftResult, saveArticleDraft, type ArticleDraftResult } from "./articleSanityDraft";
import { isReasonablePublishedDate, todayInNewYork } from "./publishedDate";
import {
  FEATURED_IMAGE_CONTENT_ID,
  buildArticleSubmissionText,
  buildSubmissionImageAttachment,
  normalizeNewlines,
  parseArticleBlocks,
  singleLine,
  MAX_FEATURED_IMAGE_BYTES,
  validateSubmissionImage,
  type SubmissionImageInput,
} from "./articleSubmissionFormat";
import {
  excerptNotice,
  failedTranslationResult,
  prepareTranslatedArticle,
  TARGET_LOCALES,
  type ArticleTranslationResult,
  type ExcerptSource,
} from "./articleTranslation";
import {
  DRAFT_LOCALES,
  DRAFT_LOCALE_LABELS,
  type DraftLocale,
  buildDraftPreviewUrl,
  draftPreviewConfigured,
  resolveSiteBaseUrl,
} from "./draftPreview";

export const maxDuration = 300;

const LIMITS = {
  title: 200,
  excerpt: 4000,
  content: 100_000,
  name: 200,
  email: 320,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type OutboundArticleEmail = {
  from: string;
  to: string[];
  subject: string;
  replyTo?: string;
  html: string;
  text: string;
  attachments: { filename: string; content: string; contentType: string; contentId?: string }[];
};

export type SubmitHandlerDeps = {
  env: Record<string, string | undefined>;
  prepare?: typeof prepareTranslatedArticle;
  save?: (
    input: Parameters<typeof saveArticleDraft>[0],
    options: { env: Record<string, string | undefined> },
  ) => Promise<ArticleDraftResult>;
  send?: (email: OutboundArticleEmail) => Promise<{ ok: boolean }>;
};

function json(status: number, error: string): Response {
  return Response.json({ error }, { status });
}

function formString(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

function bounded(value: string, max: number): string {
  const trimmed = value.trim();
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

function validEmail(value: string): boolean {
  const email = singleLine(value);
  return email.length > 3 && email.length <= LIMITS.email && EMAIL_PATTERN.test(email) && !email.includes(" ");
}

function previewLinks(
  env: Record<string, string | undefined>,
  slug: string,
  translated: readonly string[],
): { label: string; url: string }[] {
  const siteBaseUrl = resolveSiteBaseUrl(env);
  const secret = env.DRAFT_PREVIEW_SECRET ?? "";
  if (!siteBaseUrl || !draftPreviewConfigured(secret, env.SANITY_API_READ_TOKEN)) return [];
  const locales: DraftLocale[] = ["en", ...translated.filter((locale): locale is DraftLocale => (DRAFT_LOCALES as readonly string[]).includes(locale) && locale !== "en")];
  return locales.flatMap((locale) => {
    const url = buildDraftPreviewUrl({ siteBaseUrl, secret, slug, locale });
    if (!url) return [];
    return [{ label: DRAFT_LOCALE_LABELS[locale], url }];
  });
}

export async function handleArticleSubmission(request: Request, deps: SubmitHandlerDeps): Promise<Response> {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return json(400, "The submission form could not be read.");
  }

  const title = bounded(singleLine(formString(formData.get("title"))), LIMITS.title + 1);
  const excerptRaw = formString(formData.get("excerpt"));
  const contentRaw = formString(formData.get("content"));
  const name = bounded(singleLine(formString(formData.get("name"))), LIMITS.name);
  const email = singleLine(formString(formData.get("email")));
  const showAuthorName = formData.get("showAuthorName") === "true";
  const publishedAtRaw = singleLine(formString(formData.get("publishedAt")));
  const publishedAt = publishedAtRaw || todayInNewYork();
  const image = formData.get("image");

  if (!title.trim()) return json(400, "A title is required.");
  if (title.length > LIMITS.title) return json(400, "The title is too long.");
  if (!normalizeNewlines(contentRaw).trim()) return json(400, "Article text is required.");
  if (contentRaw.length > LIMITS.content) return json(400, "The article text is too long.");
  if (excerptRaw.length > LIMITS.excerpt) return json(400, "The excerpt is too long.");
  if (!isReasonablePublishedDate(publishedAt)) return json(400, "The publish date is not valid.");
  if (showAuthorName && !validEmail(email)) return json(400, "A valid email address is required.");
  if (email && !validEmail(email)) return json(400, "The email address is not valid.");

  const env = deps.env;
  const clientEmail = env.CLIENT_EMAIL?.trim() ?? "";
  const fromEmail = env.RESEND_FROM_EMAIL?.trim() ?? "";
  if (!env.RESEND_API_KEY?.trim() || !clientEmail || !fromEmail) {
    console.error("RESEND_API_KEY, CLIENT_EMAIL, or RESEND_FROM_EMAIL is not set");
    return json(500, "Email service is not configured.");
  }

  let imageFile: SubmissionImageInput | null = null;
  if (image instanceof File && image.size > 0) {
    if (image.size > MAX_FEATURED_IMAGE_BYTES) {
      return json(413, "Image must be 4 MB or smaller.");
    }
    const bytes = Buffer.from(await image.arrayBuffer());
    imageFile = { name: image.name, type: image.type, bytes };
    const verdict = validateSubmissionImage(imageFile);
    if (!verdict.ok) return json(verdict.status, verdict.error);
  }

  const titleLine = singleLine(title);
  const excerptText = normalizeNewlines(excerptRaw).trim().slice(0, LIMITS.excerpt);
  const blocks = parseArticleBlocks(contentRaw);

  let prepared: {
    excerpt: string;
    excerptSource: ExcerptSource;
    translation: ArticleTranslationResult;
  } = {
    excerpt: excerptText,
    excerptSource: "submitted",
    translation: failedTranslationResult(),
  };
  try {
    prepared = await (deps.prepare ?? prepareTranslatedArticle)(
      { title: titleLine, excerpt: excerptText, blocks },
      { env },
    );
  } catch (error) {
    console.error("Article translation failed:", error instanceof Error ? error.message : "unknown error");
  }

  const translation = prepared.translation;
  const summaryNotice = excerptNotice(prepared.excerptSource);
  const translatedLocales = TARGET_LOCALES.filter((locale) => translation.locales[locale]);
  let draftNotice = describeDraftResult({ created: false }, false);
  let links: { label: string; url: string }[] = [];
  let reviewActions: ReturnType<typeof buildReviewLinks> = null;
  try {
    const draft = await (deps.save ?? saveArticleDraft)(
      {
        title: titleLine,
        excerpt: prepared.excerpt,
        blocks,
        translations: translation.locales,
        showAuthorName,
        submitterName: name,
        publishedAt,
        image: imageFile,
      },
      { env },
    );
    if (draft.created && draft.slug) links = previewLinks(env, draft.slug, translatedLocales);
    draftNotice = describeDraftResult(draft, links.length > 0);
    const secret = approvalSecret(env);
    const siteBaseUrl = resolveSiteBaseUrl(env);
    if (draft.created && draft.id && draft.slug && secret && siteBaseUrl && env.SANITY_API_WRITE_TOKEN?.trim()) {
      reviewActions = buildReviewLinks({
        siteBaseUrl,
        secret,
        draftId: draft.id,
        slug: draft.slug,
        previewUrl: links.find((link) => link.label === "English")?.url,
      });
    }
  } catch (error) {
    console.error("Article draft creation failed:", error instanceof Error ? error.message : "unknown error");
  }

  const attachment = imageFile ? buildSubmissionImageAttachment(imageFile) : null;
  const emailHtml = await render(
    React.createElement(ArticleSubmissionTemplate, {
      name,
      email,
      title: titleLine,
      excerpt: prepared.excerpt,
      content: contentRaw,
      showAuthorName,
      featuredImageCid: attachment?.contentId,
      translationNotice: translation.notice,
      excerptNotice: summaryNotice,
      draftNotice,
      draftPreviewLinks: links,
      reviewActions: reviewActions ?? undefined,
    }),
  );
  const text = buildArticleSubmissionText({
    name,
    email,
    title: titleLine,
    excerpt: prepared.excerpt,
    content: contentRaw,
    showAuthorName,
    hasFeaturedImage: attachment?.contentId === FEATURED_IMAGE_CONTENT_ID,
    translationNotice: translation.notice,
    excerptNotice: summaryNotice,
    draftNotice,
    draftPreviewLinks: links,
    reviewNote: reviewActions?.note,
    previewUrl: reviewActions?.previewUrl,
    approveUrl: reviewActions?.approveUrl,
    rejectUrl: reviewActions?.rejectUrl,
  });

  const recipients = clientEmail.split(",").map((item) => item.trim()).filter(Boolean);
  if (recipients.length === 0) return json(500, "Email service is not configured.");
  if (!deps.send) return json(500, "Email service is not configured.");
  let sent = false;
  try {
    const result = await deps.send({
      from: fromEmail,
      to: recipients,
      subject: `New Article Submission: ${titleLine}`.slice(0, 180),
      ...(validEmail(email) ? { replyTo: email } : {}),
      html: emailHtml,
      text,
      attachments: attachment ? [attachment] : [],
    });
    sent = result.ok;
  } catch (error) {
    console.error("Resend error:", error instanceof Error ? error.message : "unknown error");
    return json(502, "The review email could not be sent.");
  }
  if (!sent) return json(502, "The review email could not be sent.");
  return Response.json({ success: true });
}
