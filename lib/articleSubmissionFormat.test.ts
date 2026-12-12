import assert from "node:assert/strict";
import test from "node:test";
import { POLICY_ARTICLE } from "./articleSubmissionFixture";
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

test("normalizes a word non breaking space before heading detection", () => {
  assert.equal(normalizeNewlines("INTRODUCTION\u00A0\r\nBody."), "INTRODUCTION \nBody.");
  const blocks = parseArticleBlocks("INTRODUCTION\u00A0\nthis section explains the proposal.");
  assert.equal(blocks[0]?.type, "heading");
  if (blocks[0]?.type === "heading") assert.equal(blocks[0].text, "INTRODUCTION");
});

test("lifts plain headings out of a single spaced word paste", () => {
  const blocks = parseArticleBlocks(
    [
      "INTRODUCTION",
      "this section explains the proposal in plain language.",
      "KEY FINDINGS",
      "The first finding is about the banking freeze.",
    ].join("\n"),
  );
  assert.deepEqual(blocks, [
    { type: "heading", level: 2, text: "INTRODUCTION" },
    { type: "paragraph", lines: ["this section explains the proposal in plain language."] },
    { type: "heading", level: 2, text: "KEY FINDINGS" },
    { type: "paragraph", lines: ["The first finding is about the banking freeze."] },
  ]);
});

test("keeps a wrapped title case phrase inside the paragraph", () => {
  const blocks = parseArticleBlocks(
    ["Talks with the", "United States", "continue this year."].join("\n"),
  );
  assert.deepEqual(blocks, [
    { type: "paragraph", lines: ["Talks with the", "United States", "continue this year."] },
  ]);
});

test("splits stacked title case headings from the following sentence", () => {
  const blocks = parseArticleBlocks(
    ["What Comes Next", "Banking Reform", "Depositors are waiting."].join("\n"),
  );
  assert.deepEqual(blocks, [
    { type: "heading", level: 3, text: "What Comes Next" },
    { type: "heading", level: 3, text: "Banking Reform" },
    { type: "paragraph", lines: ["Depositors are waiting."] },
  ]);
});

test("keeps a soft wrapped sentence as one paragraph", () => {
  const blocks = parseArticleBlocks(
    ["Households have absorbed", "the first shock of the crisis."].join("\n"),
  );
  assert.deepEqual(blocks, [
    { type: "paragraph", lines: ["Households have absorbed", "the first shock of the crisis."] },
  ]);
});

test("parses a pasted policy article without markdown headings", () => {
  const blocks = parseArticleBlocks(POLICY_ARTICLE);
  assert.deepEqual(blocks, [
    { type: "heading", level: 2, text: "LEBANON RECOVERY AGENDA" },
    {
      type: "paragraph",
      lines: ["The country is navigating a long financial crisis. Households have absorbed the first shock."],
    },
    {
      type: "paragraph",
      lines: ["Public services have thinned, and the next budget will show whether reform is real."],
    },
    { type: "heading", level: 2, text: "BANKING REFORM" },
    { type: "paragraph", lines: ["Depositors still cannot reach most of their savings."] },
    { type: "paragraph", lines: ["A credible plan has to name who bears the losses."] },
    { type: "heading", level: 3, text: "What Comes Next" },
    {
      type: "paragraph",
      lines: ["Civic groups want a public timetable. The next budget is the first test."],
    },
    { type: "paragraph", lines: ["Three steps follow:"] },
    {
      type: "list",
      ordered: false,
      items: [
        "Publish the loss sharing plan",
        "Restore a minimum supply of electricity",
        "Report progress every quarter",
      ],
    },
    { type: "heading", level: 2, text: "ENERGY AND WATER" },
    {
      type: "list",
      ordered: true,
      items: [
        "Restore a minimum number of supply hours.",
        "Publish the cost of generation.",
        "Fund repairs for the water network.",
      ],
    },
  ]);
  for (const line of POLICY_ARTICLE.split("\n").map((item) => item.trim()).filter(Boolean)) {
    const visible = line.replace(/^[-*•]\s+/, "").replace(/^\d{1,3}[.)]\s+/, "");
    assert.equal(JSON.stringify(blocks).includes(visible), true, visible);
  }
});

test("still parses markdown headings that share a single spaced chunk", () => {
  const blocks = parseArticleBlocks("# Title\nStill the intro\n## Section\n- item\n### Detail\nAfter");
  assert.deepEqual(blocks, [
    { type: "heading", level: 1, text: "Title" },
    { type: "paragraph", lines: ["Still the intro"] },
    { type: "heading", level: 2, text: "Section" },
    { type: "list", ordered: false, items: ["item"] },
    { type: "heading", level: 3, text: "Detail" },
    { type: "paragraph", lines: ["After"] },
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
  assert.equal(text.includes("Translation:"), false);
});

test("plain text fallback includes translation status and draft preview links", () => {
  const text = buildArticleSubmissionText({
    name: "Ada",
    email: "ada@example.com",
    title: "A title",
    excerpt: "Short excerpt",
    content: "Line one",
    showAuthorName: true,
    hasFeaturedImage: false,
    translationNotice: "Translation is not configured. This submission is English only.",
    draftNotice: "Unpublished Sanity draft (a-title). Publishing stays manual.",
    draftPreviewLinks: [
      { label: "English", url: "https://www.usalef.org/api/draft-mode/enable?slug=a-title&locale=en" },
    ],
  });
  assert.match(text, /Translation:\nTranslation is not configured\. This submission is English only\./);
  assert.match(text, /Unpublished Sanity draft \(a-title\)\. Publishing stays manual\./);
  assert.match(text, /Open the unpublished draft:\nEnglish: https:\/\/www\.usalef\.org\/api\/draft-mode\/enable\?slug=a-title&locale=en/);
  assert.equal(text.includes("<"), false);
});

test("plain text fallback includes approve and reject links", () => {
  const text = buildArticleSubmissionText({
    name: "Ada",
    email: "ada@example.com",
    title: "A title",
    excerpt: "Short excerpt",
    content: "Line one",
    showAuthorName: true,
    hasFeaturedImage: false,
    reviewNote: "Approve and Publish opens a confirmation page first, so email scanners cannot publish or delete the draft.",
    previewUrl: "https://www.usalef.org/api/draft-mode/enable?slug=a-title",
    approveUrl: "https://www.usalef.org/api/submit-article/review?token=approve-token",
    rejectUrl: "https://www.usalef.org/api/submit-article/review?token=reject-token",
  });
  assert.match(text, /confirmation page first/);
  assert.match(text, /Preview Draft: https:\/\/www\.usalef\.org\/api\/draft-mode\/enable\?slug=a-title/);
  assert.match(text, /Approve and Publish: https:\/\/www\.usalef\.org\/api\/submit-article\/review\?token=approve-token/);
  assert.match(text, /Reject Submission: https:\/\/www\.usalef\.org\/api\/submit-article\/review\?token=reject-token/);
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
