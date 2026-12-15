import assert from "node:assert/strict";
import test from "node:test";
import {
  FEATURED_IMAGE_CONTENT_ID,
  buildArticleSubmissionText,
  buildSubmissionImageAttachment,
  normalizeNewlines,
  parseArticleBlocks,
} from "./articleSubmissionFormat";

test("normalizes CR LF and lone CR to LF", () => {
  assert.equal(normalizeNewlines("a\r\nb\rc"), "a\nb\nc");
});

test("splits double newlines into paragraphs and keeps single newlines as lines", () => {
  const blocks = parseArticleBlocks("Para one\nstill one\r\n\r\nPara two");
  assert.deepEqual(blocks, [
    { type: "paragraph", lines: ["Para one", "still one"] },
    { type: "paragraph", lines: ["Para two"] },
  ]);
});

test("splits a blank line that only contains spaces", () => {
  const blocks = parseArticleBlocks("Para one\n \nPara two");
  assert.deepEqual(blocks, [
    { type: "paragraph", lines: ["Para one"] },
    { type: "paragraph", lines: ["Para two"] },
  ]);
});

test("gives each sentence separated by a single line break its own paragraph", () => {
  const blocks = parseArticleBlocks(
    "First paragraph ends here.\nSecond paragraph ends here.\nThird paragraph ends here.",
  );
  assert.deepEqual(blocks, [
    { type: "paragraph", lines: ["First paragraph ends here."] },
    { type: "paragraph", lines: ["Second paragraph ends here."] },
    { type: "paragraph", lines: ["Third paragraph ends here."] },
  ]);
});

test("builds bullet and ordered lists, including items separated by blank lines", () => {
  const blocks = parseArticleBlocks("- alpha\n- beta\n\n- gamma\n\n1. first\n2) second");
  assert.deepEqual(blocks, [
    { type: "list", ordered: false, items: ["alpha", "beta", "gamma"] },
    { type: "list", ordered: true, items: ["first", "second"] },
  ]);
});

test("keeps prose and lists that share one single spaced chunk", () => {
  const blocks = parseArticleBlocks("Intro line\n- item\nAfter");
  assert.deepEqual(blocks, [
    { type: "paragraph", lines: ["Intro line"] },
    { type: "list", ordered: false, items: ["item"] },
    { type: "paragraph", lines: ["After"] },
  ]);
});

test("maps markdown headings and leaves hash marks without a space as text", () => {
  const blocks = parseArticleBlocks("# Title\n\n## Section\n\n### Detail\n\n#not a heading");
  assert.deepEqual(blocks, [
    { type: "heading", level: 1, text: "Title" },
    { type: "heading", level: 2, text: "Section" },
    { type: "heading", level: 3, text: "Detail" },
    { type: "paragraph", lines: ["#not a heading"] },
  ]);
});

test("does not treat a four digit year as a numbered list", () => {
  const blocks = parseArticleBlocks("2024. The recovery begins here.");
  assert.deepEqual(blocks, [
    { type: "paragraph", lines: ["2024. The recovery begins here."] },
  ]);
});

test("keeps raw html as text instead of tags", () => {
  const blocks = parseArticleBlocks("<script>alert(1)</script>\nA & B");
  assert.deepEqual(blocks, [
    { type: "paragraph", lines: ["<script>alert(1)</script>", "A & B"] },
  ]);
});

test("returns no blocks for blank content", () => {
  assert.deepEqual(parseArticleBlocks("  \r\n\t"), []);
});

test("plain text fallback keeps paragraphs and notes an inline image", () => {
  const text = buildArticleSubmissionText({
    name: "Ada\nLovelace",
    email: "ada@example.com",
    title: "A title",
    excerpt: "Short\nexcerpt",
    content: "Line one\r\n\r\nLine two",
    showAuthorName: false,
    hasFeaturedImage: true,
  });
  assert.match(text, /From: Ada Lovelace \(ada@example.com\)/);
  assert.match(text, /Author Attribution: Anonymous \/ Hide name/);
  assert.match(text, /Excerpt:\nShort\nexcerpt/);
  assert.match(text, /Content:\nLine one\n\nLine two/);
  assert.match(text, /Featured image: included inline\./);
  assert.equal(text.includes("<"), false);
});

test("image attachment uses base64 content and the Resend contentId field", () => {
  const bytes = Buffer.from("image-bytes");
  const attachment = buildSubmissionImageAttachment({
    name: "../photos/Cover Photo.PNG",
    type: "image/png",
    bytes,
  });
  assert.equal(attachment?.content, bytes.toString("base64"));
  assert.equal(attachment?.contentType, "image/png");
  assert.equal(attachment?.contentId, FEATURED_IMAGE_CONTENT_ID);
  assert.equal(attachment?.filename, "Cover-Photo.PNG");
  assert.equal(JSON.stringify({ content: bytes }).includes("base64"), false);
});

test("empty files are skipped and non images stay regular attachments", () => {
  assert.equal(
    buildSubmissionImageAttachment({ name: "empty.png", type: "image/png", bytes: Buffer.alloc(0) }),
    null,
  );
  const file = buildSubmissionImageAttachment({
    name: "notes.txt",
    type: "text/plain",
    bytes: Buffer.from("hello"),
  });
  assert.equal(file?.contentId, undefined);
  assert.equal(file?.contentType, "text/plain");
});
