import assert from "node:assert/strict";
import test from "node:test";
import type { ArticleBlock } from "./articleSubmissionFormat";
import {
  buildBlogDraftDocument,
  describeDraftResult,
  readSanityWriteConfig,
  saveArticleDraft,
  slugFromTitle,
  type ArticleSanityClient,
} from "./articleSanityDraft";
import { isSafeSlug } from "./draftPreview";
import type { TranslatedFields } from "./articleTranslation";

const BLOCKS: ArticleBlock[] = [
  { type: "heading", level: 2, text: "BANKING REFORM" },
  { type: "paragraph", lines: ["Depositors still cannot reach their savings."] },
  { type: "list", ordered: true, items: ["Restore supply."] },
];

function fields(prefix: string): TranslatedFields {
  return {
    title: `${prefix} title`,
    excerpt: `${prefix} excerpt`,
    blocks: [
      { type: "heading", level: 2, text: `${prefix} heading` },
      { type: "paragraph", lines: [`${prefix} paragraph`] },
      { type: "list", ordered: true, items: [`${prefix} item`] },
    ],
  };
}

function mockClient(options?: {
  taken?: string;
  uploadError?: boolean;
  createError?: boolean;
}): { client: ArticleSanityClient; created: Record<string, unknown>[]; uploads: { filename: string; contentType: string; bytes: Buffer }[]; queries: string[] } {
  const created: Record<string, unknown>[] = [];
  const uploads: { filename: string; contentType: string; bytes: Buffer }[] = [];
  const queries: string[] = [];
  const client: ArticleSanityClient = {
    async fetch(query, params) {
      queries.push(query);
      const slug = String(params?.slug ?? "");
      return (slug === options?.taken ? 1 : 0) as never;
    },
    async create(document) {
      if (options?.createError) throw new Error("sanity down");
      created.push(document);
      return { _id: String(document._id) };
    },
    async uploadImage(bytes, image) {
      if (options?.uploadError) throw new Error("upload failed");
      uploads.push({ filename: image.filename, contentType: image.contentType, bytes });
      return { _id: "image-asset-1" };
    },
  };
  return { client, created, uploads, queries };
}

test("slugFromTitle keeps a collision safe english slug", () => {
  assert.equal(slugFromTitle("Lebanon's Recovery Agenda"), "lebanons-recovery-agenda");
  assert.equal(slugFromTitle("!!!"), "article");
  assert.equal(slugFromTitle("مقال عن الإصلاح"), "article");
  assert.equal(isSafeSlug(slugFromTitle("Taken Title")), true);
});

test("readSanityWriteConfig requires the write token, project, and dataset", () => {
  assert.equal(readSanityWriteConfig({}), null);
  assert.equal(readSanityWriteConfig({ SANITY_API_WRITE_TOKEN: "write-token" }), null);
  const config = readSanityWriteConfig({
    SANITY_API_WRITE_TOKEN: " write-token ",
    NEXT_PUBLIC_SANITY_PROJECT_ID: "project",
    NEXT_PUBLIC_SANITY_DATASET: "production",
    SANITY_DEFAULT_AUTHOR_ID: "author-123",
  });
  assert.equal(config?.token, "write-token");
  assert.equal(config?.projectId, "project");
  assert.equal(config?.dataset, "production");
  assert.equal(config?.authorId, "author-123");
  assert.equal(
    readSanityWriteConfig({
      SANITY_API_WRITE_TOKEN: "write-token",
      NEXT_PUBLIC_SANITY_PROJECT_ID: "project",
      NEXT_PUBLIC_SANITY_DATASET: "production",
      SANITY_DEFAULT_AUTHOR_ID: "bad id",
    })?.authorId,
    null,
  );
});

test("creates an unpublished multilingual draft with the uploaded image", async () => {
  const { client, created, uploads, queries } = mockClient();
  const bytes = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    Buffer.from("image-bytes"),
  ]);
  const result = await saveArticleDraft(
    {
      id: "fixed-draft-id",
      title: "Lebanon's Recovery Agenda",
      excerpt: "A short summary",
      blocks: BLOCKS,
      showAuthorName: true,
      translations: { ar: fields("ar"), es: fields("es"), fr: fields("fr") },
      image: { name: "../photos/Cover Photo.PNG", type: "image/png", bytes },
    },
    {
      env: { SANITY_DEFAULT_AUTHOR_ID: "author-123" },
      client,
      logger: () => undefined,
    },
  );

  assert.equal(result.created, true);
  assert.equal(result.slug, "lebanons-recovery-agenda");
  assert.equal(result.id, "drafts.fixed-draft-id");
  assert.equal(queries.some((query) => query.includes("slug.current")), true);
  assert.equal(uploads.length, 1);
  assert.equal(uploads[0]?.filename, "Cover-Photo.PNG");
  assert.equal(uploads[0]?.contentType, "image/png");
  assert.equal(uploads[0]?.bytes.equals(bytes), true);
  assert.equal(created.length, 1);

  const document = created[0] ?? {};
  assert.equal(document._type, "blog");
  assert.equal(String(document._id).startsWith("drafts."), true);
  assert.equal(Object.hasOwn(document, "publishedAt"), false);
  const title = document.title as Record<string, string>;
  const excerpt = document.excerpt as Record<string, string>;
  const body = document.body as Record<string, { style?: string; listItem?: string; children?: { text: string }[] }[]>;
  assert.equal(title._type, "localizedString");
  assert.equal(title.en, "Lebanon's Recovery Agenda");
  assert.equal(title.ar, "ar title");
  assert.equal(title.es, "es title");
  assert.equal(title.fr, "fr title");
  assert.equal(excerpt._type, "localizedText");
  assert.equal(excerpt.en, "A short summary");
  assert.equal(excerpt.fr, "fr excerpt");
  assert.deepEqual(document.slug, { _type: "slug", current: "lebanons-recovery-agenda" });
  assert.deepEqual(document.author, { _type: "reference", _ref: "author-123" });
  assert.deepEqual(document.mainImage, {
    _type: "image",
    alt: "Lebanon's Recovery Agenda",
    asset: { _type: "reference", _ref: "image-asset-1" },
  });
  assert.equal(body.en?.[0]?.style, "h2");
  assert.equal(body.en?.[0]?.children?.[0]?.text, "BANKING REFORM");
  assert.equal(body.en?.[2]?.listItem, "number");
  assert.equal(body.ar?.[0]?.children?.[0]?.text, "ar heading");
  assert.equal(body.es?.[1]?.style, "normal");
  assert.equal(body.fr?.[2]?.listItem, "number");
});

test("uses the next slug when the english slug is already taken", async () => {
  const { client, created } = mockClient({ taken: "taken-title" });
  const result = await saveArticleDraft(
    {
      id: "fixed-draft-id",
      title: "Taken Title",
      excerpt: "",
      blocks: BLOCKS,
      showAuthorName: true,
    },
    { env: {}, client, logger: () => undefined },
  );
  assert.equal(result.slug, "taken-title-2");
  assert.equal((created[0]?.slug as { current: string }).current, "taken-title-2");
});

test("omits the author for an anonymous submission and skips a non image", async () => {
  const { client, created, uploads } = mockClient();
  const result = await saveArticleDraft(
    {
      id: "fixed-draft-id",
      title: "Named Piece",
      excerpt: "Summary",
      blocks: BLOCKS,
      showAuthorName: false,
      image: { name: "notes.txt", type: "text/plain", bytes: Buffer.from("hello") },
    },
    { env: { SANITY_DEFAULT_AUTHOR_ID: "author-123" }, client, logger: () => undefined },
  );
  assert.equal(result.created, true);
  assert.equal(uploads.length, 0);
  assert.equal(Object.hasOwn(created[0] ?? {}, "author"), false);
  assert.equal(Object.hasOwn(created[0] ?? {}, "mainImage"), false);
});

test("stores only the locales that were actually translated", async () => {
  const { client, created } = mockClient();
  await saveArticleDraft(
    {
      id: "fixed-draft-id",
      title: "Partial Piece",
      excerpt: "Summary",
      blocks: BLOCKS,
      showAuthorName: true,
      translations: { ar: fields("ar") },
    },
    { env: { SANITY_DEFAULT_AUTHOR_ID: "author-123" }, client, logger: () => undefined },
  );
  const title = created[0]?.title as Record<string, string>;
  const body = created[0]?.body as Record<string, unknown>;
  assert.equal(title.ar, "ar title");
  assert.equal(Object.hasOwn(title, "es"), false);
  assert.equal(Object.hasOwn(title, "fr"), false);
  assert.equal(Object.hasOwn(body, "es"), false);
  assert.equal(Object.hasOwn(body, "fr"), false);
  assert.ok(body.ar);
});

test("still creates the draft when the image upload fails", async () => {
  const logs: string[] = [];
  const { client, created } = mockClient({ uploadError: true });
  const result = await saveArticleDraft(
    {
      id: "fixed-draft-id",
      title: "Image Failure",
      excerpt: "Summary",
      blocks: BLOCKS,
      showAuthorName: true,
      image: { name: "cover.jpg", type: "image/jpeg", bytes: Buffer.from([0xff, 0xd8, 0xff, 0x00]) },
    },
    { env: {}, client, logger: (message) => logs.push(message) },
  );
  assert.equal(result.created, true);
  assert.equal(Object.hasOwn(created[0] ?? {}, "mainImage"), false);
  assert.equal(logs.some((line) => line.includes("upload failed")), true);
});

test("returns unconfigured when the write token is missing and does not throw", async () => {
  const logs: string[] = [];
  const result = await saveArticleDraft(
    { title: "Missing Token", excerpt: "", blocks: [], showAuthorName: true },
    { env: {}, logger: (message) => logs.push(message) },
  );
  assert.deepEqual(result, { created: false, reason: "unconfigured" });
  assert.match(logs.join("\n"), /SANITY_API_WRITE_TOKEN is not configured/);
  assert.equal(describeDraftResult(result, false), "No unpublished Sanity draft was saved. The submission is included in this email.");
});

test("returns an error result when the sanity api fails", async () => {
  const logs: string[] = [];
  const { client } = mockClient({ createError: true });
  const result = await saveArticleDraft(
    { id: "fixed-draft-id", title: "API Down", excerpt: "", blocks: BLOCKS, showAuthorName: true },
    { env: {}, client, logger: (message) => logs.push(message) },
  );
  assert.equal(result.created, false);
  assert.equal(result.reason, "error");
  assert.match(logs.join("\n"), /sanity down/);
});

test("rejects an invalid draft id without publishing", async () => {
  const { client, created } = mockClient();
  const result = await saveArticleDraft(
    { id: "bad id", title: "Bad Id", excerpt: "", blocks: BLOCKS, showAuthorName: false },
    { env: {}, client, logger: () => undefined },
  );
  assert.equal(result.created, false);
  assert.equal(result.reason, "error");
  assert.equal(created.length, 0);
});

test("describeDraftResult tells the reviewer when preview links are missing", () => {
  assert.equal(
    describeDraftResult({ created: true, slug: "my-draft" }, true),
    "Unpublished Sanity draft (my-draft). It stays unpublished until Approve and Publish is confirmed.",
  );
  assert.equal(
    describeDraftResult({ created: true, slug: "my-draft" }, false),
    "Unpublished Sanity draft (my-draft). It stays unpublished until Approve and Publish is confirmed. Draft preview links are not configured.",
  );
});

test("buildBlogDraftDocument refuses a slug that preview cannot open", () => {
  assert.throws(() =>
    buildBlogDraftDocument({
      id: "fixed-draft-id",
      slug: "bad slug",
      title: "Title",
      excerpt: "",
      blocks: [],
      showAuthorName: false,
    }),
  );
});
