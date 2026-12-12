import assert from "node:assert/strict";
import test from "node:test";
import * as React from "react";
import { render } from "@react-email/render";
import { ArticleSubmissionTemplate } from "../app/components/ArticleSubmissionTemplate";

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
