import assert from "node:assert/strict";
import test from "node:test";
import * as React from "react";
import { render } from "@react-email/render";
import { ArticleSubmissionTemplate } from "../app/components/ArticleSubmissionTemplate";
import { POLICY_ARTICLE } from "./articleSubmissionFixture";

test("renders outlook safe html without pre wrap and escapes content", async () => {
  const html = await render(
    React.createElement(ArticleSubmissionTemplate, {
      name: "Ada <script>",
      email: "ada@example.com",
      title: "A title",
      excerpt: "First excerpt line\nsecond excerpt line",
      content: [
        "Paragraph one",
        "still paragraph one",
        "",
        "Paragraph two",
        "",
        "# Section",
        "",
        "- alpha",
        "- beta",
        "",
        "<script>alert(1)</script>",
        "A & B",
      ].join("\n"),
      showAuthorName: true,
      featuredImageCid: "featured-image",
    }),
  );

  assert.equal(/white-space\s*:\s*pre-wrap/i.test(html), false);
  assert.match(html, /<p[\s>]/);
  assert.match(html, /<br\s*\/?>/i);
  assert.match(html, /<h1[\s>]/);
  assert.match(html, /<ul[\s>]/);
  assert.match(html, /<li[\s>]/);
  assert.match(html, /cid:featured-image/);
  assert.match(html, /padding:\s*0(?:px)?\s+0(?:px)?\s+16px/i);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /A &amp; B/);
  assert.match(html, /Ada &lt;script&gt;/);
  assert.equal(html.includes("<script>alert"), false);
});

test("renders formatted word paste, translation status, and draft preview links", async () => {
  const html = await render(
    React.createElement(ArticleSubmissionTemplate, {
      name: "Ada",
      email: "ada@example.com",
      title: "Lebanon Recovery Agenda",
      excerpt: "A short summary of the recovery agenda.",
      content: `${POLICY_ARTICLE}\n\n<script>alert(1)</script>`,
      showAuthorName: true,
      featuredImageCid: "featured-image",
      translationNotice:
        "Auto translated into Arabic (AR), Spanish (ES), French (FR), and Portuguese (PT). A native speaker should review each language before publishing.",
      draftNotice: "Unpublished Sanity draft (lebanon-recovery-agenda). Publishing stays manual.",
      draftPreviewLinks: [
        {
          label: "English",
          url: "https://www.usalef.org/api/draft-mode/enable?secret=preview-secret&slug=lebanon-recovery-agenda&locale=en",
        },
        {
          label: "Arabic",
          url: "https://www.usalef.org/api/draft-mode/enable?secret=preview-secret&slug=lebanon-recovery-agenda&locale=ar",
        },
        {
          label: "Spanish",
          url: "https://www.usalef.org/api/draft-mode/enable?secret=preview-secret&slug=lebanon-recovery-agenda&locale=es",
        },
        {
          label: "French",
          url: "https://www.usalef.org/api/draft-mode/enable?secret=preview-secret&slug=lebanon-recovery-agenda&locale=fr",
        },
        { label: "Bad", url: "javascript:alert(1)" },
      ],
    }),
  );

  assert.equal(/white-space\s*:\s*pre-wrap/i.test(html), false);
  assert.match(html, /cid:featured-image/);
  assert.match(html, /<h2[\s\S]*?LEBANON RECOVERY AGENDA[\s\S]*?<\/h2>/);
  assert.match(html, /<h2[\s\S]*?BANKING REFORM[\s\S]*?<\/h2>/);
  assert.match(html, /<h3[\s\S]*?What Comes Next[\s\S]*?<\/h3>/);
  assert.match(html, /<ul[\s\S]*?<li[\s\S]*?Publish the loss sharing plan/);
  assert.match(html, /<ol[\s\S]*?<li[\s\S]*?Restore a minimum number of supply hours\./);
  assert.match(html, /Auto translated into Arabic \(AR\), Spanish \(ES\), French \(FR\), and Portuguese \(PT\)/);
  assert.match(html, /fff8e1/i);
  assert.match(html, /Unpublished Sanity draft \(lebanon-recovery-agenda\)/);
  assert.match(html, /Publishing stays manual\./);
  assert.match(html, /Open the unpublished draft:/);
  assert.match(html, /locale=en/);
  assert.match(html, /locale=ar/);
  assert.match(html, /locale=es/);
  assert.match(html, /locale=fr/);
  assert.match(html, /api\/draft-mode\/enable\?secret=preview-secret/);
  assert.equal(html.includes("javascript:"), false);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.equal(html.includes("<script>alert"), false);
});

test("omits the featured image when no attachment is present", async () => {
  const html = await render(
    React.createElement(ArticleSubmissionTemplate, {
      name: "Ada",
      email: "ada@example.com",
      title: "Lebanon Recovery Agenda",
      excerpt: "Depositors still cannot reach most of their savings.",
      content: "Paragraph one.\n\nParagraph two stays separate.",
    }),
  );
  assert.equal(html.includes("cid:featured-image"), false);
  assert.match(html, /Paragraph one/);
  assert.match(html, /Paragraph two stays separate/);
  assert.match(html, /<p[\s>]/);
});

test("renders preview, approve, and reject buttons", async () => {
  const html = await render(
    React.createElement(ArticleSubmissionTemplate, {
      name: "Ada",
      email: "ada@example.com",
      title: "Lebanon Recovery Agenda",
      excerpt: "Depositors still cannot reach most of their savings.",
      content: "The country is navigating a long financial crisis.",
      featuredImageCid: "featured-image",
      excerptNotice: "A short summary was prepared from the article because the submitted excerpt was missing, too short, or too long.",
      reviewActions: {
        previewUrl: "https://www.usalef.org/api/draft-mode/enable?secret=preview-secret&slug=lebanon-recovery&locale=en",
        approveUrl: "https://www.usalef.org/api/submit-article/review?token=approve-token",
        rejectUrl: "https://www.usalef.org/api/submit-article/review?token=reject-token",
        note: "Approve and Publish opens a confirmation page first, so email scanners cannot publish or delete the draft. Confirming publishes the formatted English, Arabic, Spanish, French, and Portuguese article directly. No manual formatting is required.",
      },
    }),
  );

  assert.match(html, /Preview Draft/);
  assert.match(html, /Approve &amp; Publish/);
  assert.match(html, /Reject Submission/);
  assert.match(html, /confirmation page first/);
  assert.match(html, /email scanners cannot publish or delete the draft/);
  assert.match(html, /href="https:\/\/www\.usalef\.org\/api\/submit-article\/review\?token=approve-token"/);
  assert.match(html, /href="https:\/\/www\.usalef\.org\/api\/submit-article\/review\?token=reject-token"/);
  assert.match(html, /api\/draft-mode\/enable/);
  assert.match(html, /cid:featured-image/);
  assert.match(html, /A short summary was prepared from the article/);
  assert.equal(html.includes("javascript:"), false);
});
