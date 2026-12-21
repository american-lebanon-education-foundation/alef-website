import assert from "node:assert/strict";
import test from "node:test";
import {
  SHARE_PLATFORMS,
  absoluteEmbedUrl,
  buildAllShareUrls,
  buildHtmlCardSnippet,
  buildIframeEmbedSnippet,
  buildShareUrl,
  canonicalShareUrl,
  embedContentPath,
  embedRoutePath,
  isEmbedPath,
} from "./share";

const payload = {
  url: "https://www.usalef.org/blogs-and-articles/sample-article",
  title: "Lebanon sovereignty and reform",
  text: "Read the latest ALEF analysis.",
};

test("builds encoded share URLs for every platform", () => {
  const urls = buildAllShareUrls(payload);
  for (const platform of SHARE_PLATFORMS) {
    assert.equal(typeof urls[platform], "string");
    assert.ok(urls[platform].length > 0);
  }

  assert.match(urls.x, /^https:\/\/twitter\.com\/intent\/tweet\?/);
  assert.match(urls.facebook, /^https:\/\/www\.facebook\.com\/sharer\/sharer\.php\?u=/);
  assert.match(urls.linkedin, /^https:\/\/www\.linkedin\.com\/sharing\/share-offsite\/\?url=/);
  assert.match(urls.whatsapp, /^https:\/\/wa\.me\/\?text=/);
  assert.match(urls.telegram, /^https:\/\/t\.me\/share\/url\?/);
  assert.match(urls.reddit, /^https:\/\/www\.reddit\.com\/submit\?/);
  assert.match(urls.email, /^mailto:\?subject=/);

  const encodedUrl = encodeURIComponent(payload.url);
  assert.ok(urls.x.includes(encodedUrl));
  assert.ok(urls.facebook.includes(encodedUrl));
  assert.ok(urls.linkedin.includes(encodedUrl));
  assert.ok(urls.telegram.includes(encodedUrl));
  assert.ok(urls.reddit.includes(encodedUrl));
  assert.ok(urls.email.includes(encodeURIComponent(payload.title)));
  assert.ok(urls.whatsapp.includes(encodeURIComponent(`${payload.title} ${payload.url}`)));
});

test("encodes reserved characters in share titles and URLs", () => {
  const tricky = {
    url: "https://www.usalef.org/ar/blogs-and-articles/peace-and-sovereignty",
    title: "Peace & sovereignty: a briefing",
  };
  const x = buildShareUrl("x", tricky);
  assert.ok(x.includes(encodeURIComponent(tricky.title)));
  assert.equal(x.includes("Peace & sovereignty"), false);

  const mail = buildShareUrl("email", tricky);
  assert.ok(mail.includes(encodeURIComponent(tricky.title)));
  assert.ok(mail.includes(encodeURIComponent(tricky.url)));
});

test("builds canonical URLs for every locale", () => {
  assert.equal(
    canonicalShareUrl("en", "/blogs-and-articles/sample-article"),
    "https://www.usalef.org/blogs-and-articles/sample-article"
  );
  assert.equal(
    canonicalShareUrl("ar", "/blogs-and-articles/sample-article"),
    "https://www.usalef.org/ar/blogs-and-articles/sample-article"
  );
  assert.equal(
    canonicalShareUrl("fr", "/videos", "episode-one"),
    "https://www.usalef.org/fr/videos#episode-one"
  );
});

test("builds embed paths and iframe snippets", () => {
  assert.equal(embedRoutePath("article", "sample-article"), "/embed/article/sample-article");
  assert.equal(embedContentPath("/experts-corner"), "/embed/content/experts-corner");
  assert.equal(
    absoluteEmbedUrl("es", "/embed/article/sample-article"),
    "https://www.usalef.org/es/embed/article/sample-article"
  );

  const iframe = buildIframeEmbedSnippet({
    embedUrl: "https://www.usalef.org/embed/article/sample-article",
    canonicalUrl: payload.url,
    title: 'A "quoted" title',
  });
  assert.match(iframe, /^<iframe /);
  assert.match(iframe, /height="640"/);
  assert.ok(iframe.includes("https://www.usalef.org/embed/article/sample-article"));
  assert.ok(iframe.includes("A &quot;quoted&quot; title"));
  assert.equal(iframe.includes('A "quoted" title'), false);
});

test("builds an escaped HTML preview card", () => {
  const card = buildHtmlCardSnippet({
    embedUrl: "https://www.usalef.org/embed/article/sample-article",
    canonicalUrl: payload.url,
    title: "Title <script>",
    description: "A short summary",
    imageUrl: "https://www.usalef.org/home/logo.png",
  });
  assert.ok(card.includes(payload.url));
  assert.ok(card.includes("Title &lt;script&gt;"));
  assert.equal(card.includes("<script>"), false);
  assert.ok(card.includes("usalef.org"));
});

test("detects embed routes with and without a locale prefix", () => {
  assert.equal(isEmbedPath("/embed/article/sample"), true);
  assert.equal(isEmbedPath("/ar/embed/video/clip"), true);
  assert.equal(isEmbedPath("/blogs-and-articles/sample"), false);
});
