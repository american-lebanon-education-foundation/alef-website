import { randomUUID } from "node:crypto";
import { createClient, type SanityClient, type SanityDocumentStub } from "@sanity/client";
import {
  buildSubmissionImageAttachment,
  singleLine,
  validateSubmissionImage,
  type ArticleBlock,
  type SubmissionImageInput,
} from "./articleSubmissionFormat";
import { blocksToPortableText } from "./articlePortableText";
import { TARGET_LOCALES, type TargetLocale, type TranslatedFields } from "./articleTranslation";

const SLUG_COUNT_QUERY =
  'count(*[_type == "blog" && slug.current == $slug && !(_id in path("versions.**"))])';

export type ArticleDraftResult = {
  created: boolean;
  reason?: "unconfigured" | "error";
  id?: string;
  slug?: string;
};

export type SanityWriteConfig = {
  projectId: string;
  dataset: string;
  apiVersion: string;
  token: string;
  authorId: string | null;
};

export interface ArticleSanityClient {
  fetch<T = unknown>(query: string, params?: Record<string, unknown>): Promise<T>;
  create(document: Record<string, unknown>): Promise<{ _id: string }>;
  uploadImage(bytes: Buffer, options: { filename: string; contentType: string }): Promise<{ _id: string }>;
}

export type SaveArticleDraftInput = {
  title: string;
  excerpt: string;
  blocks: ArticleBlock[];
  translations?: Partial<Record<TargetLocale, TranslatedFields>>;
  showAuthorName: boolean;
  image?: SubmissionImageInput | null;
  id?: string;
};

function report(logger: ((message: string) => void) | undefined, message: string) {
  if (logger) logger(message);
  else console.error(message);
}

export function validAuthorId(value: string | undefined): string | null {
  const id = value?.trim() ?? "";
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(id)) return null;
  if (id.startsWith("drafts.")) return null;
  return id;
}

export function readSanityWriteConfig(env: Record<string, string | undefined>): SanityWriteConfig | null {
  const token = env.SANITY_API_WRITE_TOKEN?.trim() ?? "";
  const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() ?? "";
  const dataset = env.NEXT_PUBLIC_SANITY_DATASET?.trim() ?? "";
  if (!token || !projectId || !dataset) return null;
  return {
    token,
    projectId,
    dataset,
    apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION?.trim() || "2025-12-28",
    authorId: validAuthorId(env.SANITY_DEFAULT_AUTHOR_ID),
  };
}

export function slugFromTitle(title: string): string {
  const normalized = singleLine(title)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalized)) return "article";
  return normalized;
}

function draftDocumentId(id: string): string {
  const raw = id.replace(/^drafts\./, "");
  if (!/^[A-Za-z0-9-]{8,80}$/.test(raw)) {
    throw new Error("Invalid draft id.");
  }
  return `drafts.${raw}`;
}

function localized(
  type: "localizedString" | "localizedText",
  english: string,
  translations: Partial<Record<TargetLocale, TranslatedFields>>,
  pick: (fields: TranslatedFields) => string,
): Record<string, string> {
  const value: Record<string, string> = { _type: type, en: english };
  for (const locale of TARGET_LOCALES) {
    const fields = translations[locale];
    const text = fields ? pick(fields).trim() : "";
    if (text) value[locale] = text;
  }
  return value;
}

function localizedBody(
  blocks: ArticleBlock[],
  translations: Partial<Record<TargetLocale, TranslatedFields>>,
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    _type: "localizedBlockContent",
    en: blocksToPortableText(blocks),
  };
  for (const locale of TARGET_LOCALES) {
    const fields = translations[locale];
    if (!fields) continue;
    const portable = blocksToPortableText(fields.blocks);
    if (portable.length === 0) continue;
    body[locale] = portable;
  }
  return body;
}

export function buildBlogDraftDocument(input: {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  blocks: ArticleBlock[];
  translations?: Partial<Record<TargetLocale, TranslatedFields>>;
  showAuthorName: boolean;
  authorId?: string | null;
  imageAssetId?: string | null;
}): Record<string, unknown> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) {
    throw new Error("Invalid draft slug.");
  }
  const translations = input.translations ?? {};
  const title = singleLine(input.title);
  const document: Record<string, unknown> = {
    _id: draftDocumentId(input.id),
    _type: "blog",
    title: localized("localizedString", title, translations, (fields) => fields.title),
    slug: { _type: "slug", current: input.slug },
    excerpt: localized("localizedText", input.excerpt.trim(), translations, (fields) => fields.excerpt),
    body: localizedBody(input.blocks, translations),
  };
  if (input.showAuthorName && input.authorId) {
    document.author = { _type: "reference", _ref: input.authorId };
  }
  if (input.imageAssetId) {
    document.mainImage = {
      _type: "image",
      alt: title || "Featured image",
      asset: { _type: "reference", _ref: input.imageAssetId },
    };
  }
  return document;
}

export function describeDraftResult(
  result: Pick<ArticleDraftResult, "created" | "slug">,
  previewReady: boolean,
): string {
  if (!result.created || !result.slug) {
    return "No unpublished Sanity draft was saved. The submission is included in this email.";
  }
  const base = `Unpublished Sanity draft (${singleLine(result.slug)}). It stays unpublished until Approve and Publish is confirmed.`;
  if (!previewReady) return `${base} Draft preview links are not configured.`;
  return base;
}

async function uniqueSlug(client: ArticleSanityClient, base: string): Promise<string> {
  let candidate = base;
  for (let attempt = 1; attempt <= 50; attempt += 1) {
    const count = await client.fetch<number>(SLUG_COUNT_QUERY, { slug: candidate });
    if (!count) return candidate;
    const suffix = `-${attempt + 1}`;
    const trimmed = base.slice(0, Math.max(1, 80 - suffix.length)).replace(/-+$/g, "");
    candidate = `${trimmed}${suffix}`;
  }
  throw new Error("Could not find an unused slug.");
}

async function writeDraft(
  input: SaveArticleDraftInput,
  client: ArticleSanityClient,
  authorId: string | null,
  logger?: (message: string) => void,
): Promise<ArticleDraftResult> {
  let imageAssetId: string | null = null;
  if (input.image && input.image.bytes.length > 0) {
    const verdict = validateSubmissionImage(input.image);
    const described = verdict.ok ? buildSubmissionImageAttachment(input.image) : null;
    if (!verdict.ok || !described) {
      report(logger, `Featured image was not uploaded: ${verdict.ok ? "invalid image" : verdict.error}`);
    } else {
      try {
        const asset = await client.uploadImage(input.image.bytes, {
          filename: described.filename,
          contentType: described.contentType,
        });
        if (asset._id) imageAssetId = asset._id;
      } catch (error) {
        const message = error instanceof Error ? error.message : "unknown error";
        report(logger, `Featured image upload failed: ${message}`);
      }
    }
  }

  const slug = await uniqueSlug(client, slugFromTitle(input.title));
  const document = buildBlogDraftDocument({
    id: input.id ?? randomUUID(),
    slug,
    title: input.title,
    excerpt: input.excerpt,
    blocks: input.blocks,
    translations: input.translations,
    showAuthorName: input.showAuthorName,
    authorId,
    imageAssetId,
  });
  if (!String(document._id).startsWith("drafts.") || "publishedAt" in document) {
    throw new Error("Refusing to write a blog document that is not an unpublished draft.");
  }
  const created = await client.create(document);
  return { created: true, id: created._id, slug };
}

export function createArticleSanityClient(config: SanityWriteConfig): ArticleSanityClient {
  const client: SanityClient = createClient({
    projectId: config.projectId,
    dataset: config.dataset,
    apiVersion: config.apiVersion,
    token: config.token,
    useCdn: false,
    perspective: "raw",
  });
  return {
    fetch: (query, params) => client.fetch(query, params ?? {}),
    create: async (document) => {
      const created = await client.create(document as SanityDocumentStub);
      return { _id: created._id };
    },
    uploadImage: async (bytes, image) => {
      const asset = await client.assets.upload("image", bytes, {
        filename: image.filename,
        contentType: image.contentType,
      });
      return { _id: asset._id };
    },
  };
}

// Creates drafts.<id> only. This module never publishes a blog document.
export async function saveArticleDraft(
  input: SaveArticleDraftInput,
  options?: {
    env?: Record<string, string | undefined>;
    client?: ArticleSanityClient;
    logger?: (message: string) => void;
  },
): Promise<ArticleDraftResult> {
  const env = options?.env ?? process.env;
  const config = readSanityWriteConfig(env);
  const client = options?.client ?? (config ? createArticleSanityClient(config) : null);
  if (!client) {
    report(options?.logger, "SANITY_API_WRITE_TOKEN is not configured. The review email will still be sent.");
    return { created: false, reason: "unconfigured" };
  }
  try {
    const authorId = input.showAuthorName ? validAuthorId(env.SANITY_DEFAULT_AUTHOR_ID) : null;
    return await writeDraft(input, client, authorId, options?.logger);
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    report(options?.logger, `Sanity draft creation failed: ${message}`);
    return { created: false, reason: "error" };
  }
}
