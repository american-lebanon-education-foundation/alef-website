import assert from "node:assert/strict";
import test from "node:test";
import {
  articlePath,
  draftPreviewConfigured,
  isSafeSlug,
  parseDraftLocale,
  safeRelativeRedirect,
  secretsMatch,
} from "./draftPreview";

test("requires both preview secret and read token", () => {
  assert.equal(draftPreviewConfigured(undefined, undefined), false);
  assert.equal(draftPreviewConfigured("", "token"), false);
  assert.equal(draftPreviewConfigured("   ", "token"), false);
  assert.equal(draftPreviewConfigured("secret", undefined), false);
  assert.equal(draftPreviewConfigured("secret", "  "), false);
  assert.equal(draftPreviewConfigured("secret", "token"), true);
});

test("compares secrets without accepting a different length", () => {
  assert.equal(secretsMatch("preview-secret", "preview-secret"), true);
  assert.equal(secretsMatch("preview-secret", "preview-secret-2"), false);
  assert.equal(secretsMatch("", "preview-secret"), false);
  assert.equal(secretsMatch("preview-secret", "other-secret"), false);
});

test("accepts safe slugs and rejects traversal", () => {
  assert.equal(isSafeSlug("the-economics-of-recovery"), true);
  assert.equal(isSafeSlug("Article-1"), true);
  assert.equal(isSafeSlug("../etc/passwd"), false);
  assert.equal(isSafeSlug("foo/bar"), false);
  assert.equal(isSafeSlug("foo bar"), false);
  assert.equal(isSafeSlug(".hidden"), false);
  assert.equal(isSafeSlug("-leading"), false);
  assert.equal(isSafeSlug(""), false);
});

test("defaults locale to en and rejects unknown locales", () => {
  assert.equal(parseDraftLocale(null), "en");
  assert.equal(parseDraftLocale(""), "en");
  assert.equal(parseDraftLocale("ar"), "ar");
  assert.equal(parseDraftLocale("es"), "es");
  assert.equal(parseDraftLocale("fr"), "fr");
  assert.equal(parseDraftLocale("EN"), null);
  assert.equal(parseDraftLocale("de"), null);
  assert.equal(parseDraftLocale("../en"), null);
});

test("builds the public article path", () => {
  assert.equal(articlePath("en", "my-draft"), "/blogs-and-articles/my-draft");
  assert.equal(articlePath("fr", "my-draft"), "/fr/blogs-and-articles/my-draft");
});

test("allows only same site relative redirects", () => {
  assert.equal(safeRelativeRedirect(null), "/");
  assert.equal(safeRelativeRedirect(""), "/");
  assert.equal(safeRelativeRedirect("/"), "/");
  assert.equal(
    safeRelativeRedirect("/blogs-and-articles/my-draft"),
    "/blogs-and-articles/my-draft",
  );
  assert.equal(
    safeRelativeRedirect("/ar/blogs-and-articles/my-draft"),
    "/ar/blogs-and-articles/my-draft",
  );
  assert.equal(safeRelativeRedirect("https://evil.example/phish"), "/");
  assert.equal(safeRelativeRedirect("//evil.example"), "/");
  assert.equal(safeRelativeRedirect("/\\evil.example"), "/");
  assert.equal(safeRelativeRedirect("/foo/../bar"), "/");
  assert.equal(safeRelativeRedirect("/%2e%2e/%2e%2e/etc"), "/");
  assert.equal(safeRelativeRedirect("/%2f%2fevil.example"), "/");
  assert.equal(safeRelativeRedirect("/blogs-and-articles/my-draft?next=https://evil.example"), "/");
});
