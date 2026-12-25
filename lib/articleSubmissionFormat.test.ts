import assert from "node:assert/strict";
import test from "node:test";
import { POLICY_ARTICLE } from "./articleSubmissionFixture";
import {
  FEATURED_IMAGE_CONTENT_ID,
  buildArticleSubmissionText,
  buildSubmissionImageAttachment,
  normalizeNewlines,
  parseArticleBlocks,
  MAX_FEATURED_IMAGE_BYTES,
  featuredImageClientError,
  keptImageError,
  submissionFailureMessage,
  validateSubmissionImage,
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

test("keeps pasted markup as text and ignores zero width characters", () => {
  const blocks = parseArticleBlocks(
    "INTRODUCTION\u200B\n<script>alert(1)</script>\n<img src=x onerror=\"alert(1)\">\n\nKEY\tFINDINGS\nA & B",
  );
  assert.equal(blocks[0]?.type, "heading");
  if (blocks[0]?.type === "heading") assert.equal(blocks[0].text, "INTRODUCTION");
  const rendered = JSON.stringify(blocks);
  assert.match(rendered, /<script>alert\(1\)<\/script>/);
  assert.match(rendered, /<img src=x onerror=/);
  assert.equal(blocks.some((block) => block.type === "heading" && block.text === "KEY FINDINGS"), true);
  const portable = JSON.stringify(blocks);
  assert.equal(portable.includes('"_type":"script"'), false);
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
  assert.match(text, /Author Attribution: ALEF Team/);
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
  const bytes = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    Buffer.from("image-bytes"),
  ]);
  const attachment = buildSubmissionImageAttachment({
    name: "../photos/Cover Photo.PNG",
    type: "image/svg+xml",
    bytes,
  });
  assert.equal(attachment?.content, bytes.toString("base64"));
  assert.equal(attachment?.contentType, "image/png");
  assert.equal(attachment?.contentId, FEATURED_IMAGE_CONTENT_ID);
  assert.equal(attachment?.filename, "Cover-Photo.PNG");
  assert.equal(JSON.stringify({ content: bytes }).includes("base64"), false);
});

test("empty files are skipped and disguised or svg images are rejected", () => {
  assert.equal(
    buildSubmissionImageAttachment({ name: "empty.png", type: "image/png", bytes: Buffer.alloc(0) }),
    null,
  );
  const disguised = validateSubmissionImage({
    name: "notes.png",
    type: "image/png",
    bytes: Buffer.from("hello"),
  });
  assert.equal(disguised.ok, false);
  if (!disguised.ok) assert.equal(disguised.status, 400);
  const svg = validateSubmissionImage({
    name: "icon.svg",
    type: "image/svg+xml",
    bytes: Buffer.from("<svg onload=\"alert(1)\"></svg>"),
  });
  assert.equal(svg.ok, false);
  const exact = Buffer.alloc(MAX_FEATURED_IMAGE_BYTES);
  exact[0] = 0x89;
  exact[1] = 0x50;
  exact[2] = 0x4e;
  exact[3] = 0x47;
  exact[4] = 0x0d;
  exact[5] = 0x0a;
  exact[6] = 0x1a;
  exact[7] = 0x0a;
  assert.equal(validateSubmissionImage({ name: "exact.png", type: "image/png", bytes: exact }).ok, true);
  const huge = Buffer.alloc(MAX_FEATURED_IMAGE_BYTES + 1);
  huge[0] = 0x89;
  huge[1] = 0x50;
  huge[2] = 0x4e;
  huge[3] = 0x47;
  huge[4] = 0x0d;
  huge[5] = 0x0a;
  huge[6] = 0x1a;
  huge[7] = 0x0a;
  const oversized = validateSubmissionImage({ name: "big.png", type: "image/png", bytes: huge });
  assert.equal(oversized.ok, false);
  if (!oversized.ok) {
    assert.equal(oversized.status, 413);
    assert.equal(oversized.error, "Image must be 4 MB or smaller.");
  }
  assert.equal(featuredImageClientError({ type: "image/jpeg", size: MAX_FEATURED_IMAGE_BYTES + 1 }), "Image must be 4 MB or smaller.");
  assert.equal(featuredImageClientError({ type: "image/png", size: MAX_FEATURED_IMAGE_BYTES }), null);
  assert.equal(featuredImageClientError({ type: "text/plain", size: 10 }), "Use a JPEG, PNG, WEBP, or GIF image.");
  assert.equal(
    keptImageError("Image must be 4 MB or smaller.", null),
    "Image must be 4 MB or smaller.",
  );
  assert.equal(keptImageError("Image must be 4 MB or smaller.", { type: "image/png", size: 32 }), null);
  assert.equal(keptImageError(undefined, { type: "image/jpeg", size: MAX_FEATURED_IMAGE_BYTES + 1 }), "Image must be 4 MB or smaller.");
  assert.equal(submissionFailureMessage(413, "FUNCTION_PAYLOAD_TOO_LARGE"), "Image must be 4 MB or smaller.");
  assert.equal(submissionFailureMessage(400, "{\"error\":\"A title is required.\"}"), "A title is required.");
  assert.equal(submissionFailureMessage(502, "not json"), "The article could not be submitted. Please try again.");
  const jpeg = validateSubmissionImage({
    name: "a.jpg",
    type: "text/plain",
    bytes: Buffer.from([0xff, 0xd8, 0xff, 0x00]),
  });
  assert.equal(jpeg.ok, true);
  const gif = validateSubmissionImage({
    name: "a.gif",
    type: "image/gif",
    bytes: Buffer.from("GIF89aXXXX", "ascii"),
  });
  assert.equal(gif.ok, true);
  const webp = Buffer.alloc(12);
  webp.write("RIFF", 0, "ascii");
  webp.write("WEBP", 8, "ascii");
  assert.equal(validateSubmissionImage({ name: "a.webp", type: "image/webp", bytes: webp }).ok, true);
});
