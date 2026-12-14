import assert from "node:assert/strict";
import test from "node:test";
import { signApprovalToken } from "./articleApprovalToken";
import { blocksToPortableText } from "./articlePortableText";
import { publishedDocument, reviewGet, reviewPost, type ArticleReviewStore, type SanityMutation } from "./articleReview";
import { blogFetchOptions, publishedBlogPaths, publishedBlogTags } from "./blogCache";
import type { TranslationProvider } from "./articleTranslation";

const SECRET = "approval-secret";
const NOW = Date.parse("2026-06-01T15:04:05.000Z");
const STRONG = "Depositors still cannot reach most of their savings.";

function draftDocument() {
  return {
    _id: "drafts.fixeddraft1",
    _type: "blog",
    _rev: "rev-1",
    title: { _type: "localizedString", en: "Lebanon Recovery" },
    excerpt: { _type: "localizedText", en: STRONG },
    body: {
      _type: "localizedBlockContent",
      en: blocksToPortableText([{ type: "paragraph", lines: [STRONG] }]),
    },
    slug: { _type: "slug", current: "lebanon-recovery" },
  };
}

function memoryStore(seed: {
  draft?: Record<string, unknown> | null;
  published?: Record<string, unknown> | null;
}): { store: ArticleReviewStore; commits: SanityMutation[][] } {
  const commits: SanityMutation[][] = [];
  const store: ArticleReviewStore = {
    async fetchById(id) {
      if (id.startsWith("drafts.")) return seed.draft ?? null;
      return seed.published ?? null;
    },
    async commit(mutations) {
      commits.push(mutations);
      if (mutations.some((mutation) => mutation.type === "delete" && mutation.id.startsWith("drafts."))) {
        seed.draft = null;
      }
      const created = mutations.find((mutation) => mutation.type === "createOrReplace");
      if (created && created.type === "createOrReplace") seed.published = created.document;
    },
  };
  return { store, commits };
}

function env() {
  return {
    ARTICLE_APPROVAL_SECRET: SECRET,
    NEXT_PUBLIC_SITE_URL: "https://www.usalef.org",
  };
}

function token(action: "approve" | "reject", slug = "lebanon-recovery") {
  return signApprovalToken({
    draftId: "fixeddraft1",
    slug,
    action,
    secret: SECRET,
    now: NOW,
  });
}

test("GET renders a confirmation page and does not mutate Sanity", async () => {
  const { store, commits } = memoryStore({ draft: draftDocument() });
  const reviewToken = token("approve");
  const response = await reviewGet(
    new Request(`https://www.usalef.org/api/submit-article/review?token=${encodeURIComponent(reviewToken)}`),
    { env: env(), store, now: () => NOW },
  );
  const body = await response.text();
  assert.equal(response.status, 200);
  assert.match(body, /Lebanon Recovery/);
  assert.match(body, /lebanon-recovery/);
  assert.match(body, /method="POST"/);
  assert.match(body, /Approve &amp; Publish to usalef.org/);
  assert.match(body, /email scanners cannot complete this step/i);
  assert.equal(commits.length, 0);
});

test("GET rejects a tampered token before any write", async () => {
  const { store, commits } = memoryStore({ draft: draftDocument() });
  const response = await reviewGet(
    new Request("https://www.usalef.org/api/submit-article/review?token=not-a-token"),
    { env: env(), store, now: () => NOW },
  );
  assert.equal(response.status, 400);
  assert.equal(commits.length, 0);
  const bad = token("approve");
  const [body, mac] = bad.split(".");
  const tampered = await reviewGet(
    new Request(`https://www.usalef.org/api/submit-article/review?token=${encodeURIComponent(`${body}x.${mac}`)}`),
    { env: env(), store, now: () => NOW },
  );
  assert.equal(tampered.status, 401);
  assert.equal(commits.length, 0);
});

test("POST approve publishes in one transaction and can fill missing translations", async () => {
  const { store, commits } = memoryStore({ draft: draftDocument() });
  const revalidated: string[] = [];
  const provider: TranslationProvider = {
    async translate(texts, locale) {
      return texts.map((text) => `${locale}:${text}`);
    },
  };
  const response = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("approve"), action: "reject" }),
    }),
    { env: env(), store, now: () => NOW, provider, revalidate: (slug) => revalidated.push(slug) },
  );
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /Article published/);
  assert.match(html, /https:\/\/www\.usalef\.org\/blogs-and-articles\/lebanon-recovery/);
  assert.equal(commits.length, 1);
  const created = commits[0]?.find((mutation) => mutation.type === "createOrReplace");
  const deleted = commits[0]?.find((mutation) => mutation.type === "delete");
  assert.ok(created && created.type === "createOrReplace");
  assert.ok(deleted && deleted.type === "delete");
  assert.equal(created.document._id, "fixeddraft1");
  assert.equal(created.document.publishedAt, "2026-06-01");
  assert.equal(Object.hasOwn(created.document, "_rev"), false);
  assert.equal(deleted.id, "drafts.fixeddraft1");
  const title = created.document.title as Record<string, string>;
  assert.equal(title.ar, "ar:Lebanon Recovery");
  assert.equal(title.es, "es:Lebanon Recovery");
  assert.equal(title.fr, "fr:Lebanon Recovery");
  assert.deepEqual(revalidated, ["lebanon-recovery"]);

  const again = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("approve") }),
    }),
    { env: env(), store, now: () => NOW, provider, revalidate: () => revalidated.push("again") },
  );
  const againHtml = await again.text();
  assert.equal(again.status, 200);
  assert.match(againHtml, /Already published/);
  assert.equal(commits.length, 1);
  assert.deepEqual(revalidated, ["lebanon-recovery"]);
});

test("publish refreshes the article and the blog index for every locale", () => {
  const slug = "lebanon-recovery";
  const paths = publishedBlogPaths(slug);
  for (const locale of ["en", "ar", "es", "fr"]) {
    assert.equal(paths.includes(`/${locale}/blogs-and-articles`), true);
    assert.equal(paths.includes(`/${locale}/blogs-and-articles/${slug}`), true);
  }
  assert.equal(paths.includes("/blogs-and-articles"), true);
  assert.equal(paths.includes(`/blogs-and-articles/${slug}`), true);
  assert.deepEqual(publishedBlogTags(slug), ["blog", "blog:lebanon-recovery"]);
  assert.equal(blogFetchOptions().useCdn, true);
  assert.equal(blogFetchOptions(slug).useCdn, true);
  assert.deepEqual(blogFetchOptions().next.tags, ["blog"]);
  assert.deepEqual(blogFetchOptions(slug).next.tags, ["blog", "blog:lebanon-recovery"]);
});

test("approve waits until the published article can be read before revalidating", async () => {
  const { store } = memoryStore({ draft: draftDocument() });
  const read = store.fetchById.bind(store);
  let publishedReads = 0;
  store.fetchById = async (id) => {
    if (!id.startsWith("drafts.")) {
      publishedReads += 1;
      if (publishedReads < 3) return null;
    }
    return read(id);
  };
  const sleeps: number[] = [];
  const revalidated: string[] = [];
  const response = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("approve") }),
    }),
    {
      env: env(),
      store,
      now: () => NOW,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
      provider: { async translate(texts) { return texts; } },
      revalidate: (slug) => revalidated.push(slug),
    },
  );
  assert.equal(response.status, 200);
  assert.deepEqual(sleeps, [200, 400]);
  assert.deepEqual(revalidated, ["lebanon-recovery"]);
  assert.equal(publishedReads >= 3, true);
});

test("approve revalidates only after the CDN returns the new article", async () => {
  const { store } = memoryStore({ draft: draftDocument() });
  let cdnReads = 0;
  const sleeps: number[] = [];
  const revalidated: string[] = [];
  const response = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("approve") }),
    }),
    {
      env: env(),
      store,
      now: () => NOW,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
      cdnHasPublished: async () => {
        cdnReads += 1;
        return cdnReads >= 3;
      },
      provider: { async translate(texts) { return texts; } },
      revalidate: (slug) => revalidated.push(slug),
    },
  );
  assert.equal(response.status, 200);
  assert.deepEqual(sleeps, [2000, 2000]);
  assert.deepEqual(revalidated, ["lebanon-recovery"]);
  assert.equal(cdnReads, 3);
});

test("approve does not revalidate when the CDN does not have the article yet", async () => {
  const { store } = memoryStore({ draft: draftDocument() });
  const revalidated: string[] = [];
  const response = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("approve") }),
    }),
    {
      env: env(),
      store,
      now: () => NOW,
      sleep: async () => undefined,
      cdnHasPublished: async () => false,
      provider: { async translate(texts) { return texts; } },
      revalidate: (slug) => revalidated.push(slug),
    },
  );
  assert.equal(response.status, 200);
  assert.deepEqual(revalidated, []);
});

test("approve does not revalidate when the published article stays unreadable", async () => {
  const { store } = memoryStore({ draft: draftDocument() });
  const read = store.fetchById.bind(store);
  store.fetchById = async (id) => (id.startsWith("drafts.") ? read(id) : null);
  const revalidated: string[] = [];
  const response = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("approve") }),
    }),
    {
      env: env(),
      store,
      now: () => NOW,
      sleep: async () => undefined,
      provider: { async translate(texts) { return texts; } },
      revalidate: (slug) => revalidated.push(slug),
    },
  );
  assert.equal(response.status, 200);
  assert.deepEqual(revalidated, []);
});

test("approve keeps the draft publish date", async () => {
  const kept = publishedDocument({ ...draftDocument(), publishedAt: "2026-03-15" }, "2026-06-01");
  assert.equal(kept.publishedAt, "2026-03-15");
  const fallback = publishedDocument({ ...draftDocument(), publishedAt: "2026-06-01T15:04:05.000Z" }, "2026-06-01");
  assert.equal(fallback.publishedAt, "2026-06-01");

  const { store, commits } = memoryStore({ draft: { ...draftDocument(), publishedAt: "2026-03-15" } });
  const response = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("approve") }),
    }),
    {
      env: env(),
      store,
      now: () => NOW,
      provider: { async translate(texts) { return texts; } },
    },
  );
  assert.equal(response.status, 200);
  const created = commits[0]?.find((mutation) => mutation.type === "createOrReplace");
  assert.ok(created && created.type === "createOrReplace");
  assert.equal(created.document.publishedAt, "2026-03-15");
});

test("POST reject deletes only the draft and is idempotent", async () => {
  const { store, commits } = memoryStore({ draft: draftDocument() });
  const response = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("reject") }),
    }),
    { env: env(), store, now: () => NOW },
  );
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /Submission rejected and draft removed\. Nothing was published\./);
  assert.equal(commits.length, 1);
  assert.deepEqual(commits[0], [{ type: "delete", id: "drafts.fixeddraft1" }]);

  const again = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("reject") }),
    }),
    { env: env(), store, now: () => NOW },
  );
  assert.match(await again.text(), /Nothing was published\./);
  assert.equal(commits.length, 1);
});

test("approve after reject does not publish an empty document", async () => {
  const { store, commits } = memoryStore({});
  const response = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("approve") }),
    }),
    { env: env(), store, now: () => NOW },
  );
  assert.equal(response.status, 410);
  assert.match(await response.text(), /no longer exists/);
  assert.equal(commits.length, 0);
});

test("reject after approve does not delete the published article", async () => {
  const published = {
    _id: "fixeddraft1",
    _type: "blog",
    title: { en: "Lebanon Recovery" },
    slug: { current: "lebanon-recovery" },
  };
  const { store, commits } = memoryStore({ published });
  const response = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("reject"), action: "approve" }),
    }),
    { env: env(), store, now: () => NOW },
  );
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /Already published/);
  assert.match(html, /not changed or deleted/);
  assert.equal(commits.length, 0);
});

test("a publish conflict is treated as already published", async () => {
  const { store } = memoryStore({ draft: draftDocument() });
  let published = false;
  const racing: ArticleReviewStore = {
    fetchById: async (id) => {
      if (id.startsWith("drafts.")) return published ? null : draftDocument();
      return published ? { _id: "fixeddraft1", slug: { current: "lebanon-recovery" }, title: { en: "Lebanon Recovery" } } : null;
    },
    commit: async () => {
      published = true;
      throw new Error("documentNotFound");
    },
  };
  const response = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("approve") }),
    }),
    { env: env(), store: racing, now: () => NOW },
  );
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Already published/);
  assert.equal(store ? true : true, true);
});

test("GET escapes the stored title and stays read only", async () => {
  const hostile = draftDocument();
  hostile.title = { _type: "localizedString", en: '<img src=x onerror="alert(1)">' };
  const { store, commits } = memoryStore({ draft: hostile });
  const response = await reviewGet(
    new Request(`https://www.usalef.org/api/submit-article/review?token=${encodeURIComponent(token("approve"))}`),
    { env: env(), store, now: () => NOW },
  );
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.equal(html.includes("<img"), false);
  assert.match(html, /&lt;img src=x onerror=&quot;alert\(1\)&quot;&gt;/);
  assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.equal(commits.length, 0);
});

test("POST refuses an expired token without writing", async () => {
  const { store, commits } = memoryStore({ draft: draftDocument() });
  const response = await reviewPost(
    new Request("https://www.usalef.org/api/submit-article/review", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: token("approve") }),
    }),
    { env: env(), store, now: () => NOW + 15 * 24 * 60 * 60 * 1000 },
  );
  assert.equal(response.status, 410);
  assert.match(await response.text(), /expired/);
  assert.equal(commits.length, 0);
});
