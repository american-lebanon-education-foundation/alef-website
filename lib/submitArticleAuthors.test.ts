import assert from "node:assert/strict";
import test from "node:test";
import { isExcludedSubmitArticleAuthor } from "./submitArticleAuthors";

test("excludes the named author regardless of case or extra spaces", () => {
  assert.equal(isExcludedSubmitArticleAuthor({ name: "Charles Chartouni" }), true);
  assert.equal(isExcludedSubmitArticleAuthor({ name: "charles chartouni" }), true);
  assert.equal(isExcludedSubmitArticleAuthor({ name: "  CHARLES   CHARTOUNI  " }), true);
});

test("excludes the same author by slug when a slug is available", () => {
  assert.equal(
    isExcludedSubmitArticleAuthor({ name: "Someone Else", slug: "charles-chartouni" }),
    true,
  );
  assert.equal(
    isExcludedSubmitArticleAuthor({ name: "Someone Else", slug: "  Charles-Chartouni " }),
    true,
  );
});

test("keeps every other author, including when no slug is available", () => {
  assert.equal(isExcludedSubmitArticleAuthor({ name: "ALEF Team" }), false);
  assert.equal(isExcludedSubmitArticleAuthor({ name: "ALEF Team", slug: "alef-team" }), false);
  assert.equal(isExcludedSubmitArticleAuthor({ name: "Charles" }), false);
  assert.equal(isExcludedSubmitArticleAuthor({ name: "Other Author", slug: "charles-chartouni-2" }), false);
  assert.equal(isExcludedSubmitArticleAuthor({ name: "", slug: "" }), false);
  assert.equal(isExcludedSubmitArticleAuthor({}), false);
});
