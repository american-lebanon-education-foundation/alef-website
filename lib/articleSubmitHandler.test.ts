import assert from "node:assert/strict";
import test from "node:test";
import { handleArticleSubmission, type OutboundArticleEmail } from "./articleSubmitHandler";
import type { ArticleDraftResult } from "./articleSanityDraft";

const ENV = {
  RESEND_API_KEY: "re_test",
  RESEND_FROM_EMAIL: "ALEF <news@example.com>",
  CLIENT_EMAIL: "editor@example.com",
  SANITY_API_WRITE_TOKEN: "",
};

function request(fields: Record<string, string | File>): Request {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  return new Request("https://www.usalef.org/api/submit-article", { method: "POST", body: form });
}

function baseFields(): Record<string, string> {
  return {
    title: "Lebanon recovery agenda",
    content: "The country is navigating a long financial crisis.\n\nHouseholds have absorbed the first shock.",
    excerpt: "",
    name: "Ada Lovelace",
    email: "ada@example.com",
    showAuthorName: "true",
  };
}

test("sends the review email when sanity is not configured and no image is attached", async () => {
  const sent: OutboundArticleEmail[] = [];
  const response = await handleArticleSubmission(request(baseFields()), {
    env: ENV,
    save: async () => ({ created: false, reason: "unconfigured" }) satisfies ArticleDraftResult,
    send: async (email) => {
      sent.push(email);
      return { ok: true };
    },
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.success, true);
  assert.equal(sent.length, 1);
  assert.equal(sent[0]?.attachments.length, 0);
  assert.equal(sent[0]?.html.includes("cid:featured-image"), false);
  assert.match(sent[0]?.text ?? "", /long financial crisis/);
  assert.match(sent[0]?.text ?? "", /No unpublished Sanity draft was saved/);
});

test("rejects a disguised image and an oversized image before sending mail", async () => {
  const sent: OutboundArticleEmail[] = [];
  const svg = new File(["<svg onload=\"alert(1)\"></svg>"], "photo.png", { type: "image/png" });
  const bad = await handleArticleSubmission(request({ ...baseFields(), image: svg }), {
    env: ENV,
    send: async (email) => {
      sent.push(email);
      return { ok: true };
    },
  });
  assert.equal(bad.status, 400);
  assert.match(await bad.json().then((body) => body.error), /JPEG, PNG, WEBP, or GIF/);
  assert.equal(sent.length, 0);

  const bytes = Buffer.alloc(4 * 1024 * 1024 + 1);
  bytes[0] = 0xff;
  bytes[1] = 0xd8;
  bytes[2] = 0xff;
  const huge = new File([bytes], "big.jpg", { type: "image/jpeg" });
  const tooBig = await handleArticleSubmission(request({ ...baseFields(), image: huge }), {
    env: ENV,
    send: async () => ({ ok: true }),
  });
  assert.equal(tooBig.status, 413);
  assert.equal((await tooBig.json()).error, "Image must be 4 MB or smaller.");
});

test("saves the chosen publish date and submitter name", async () => {
  const saved: { publishedAt?: string; submitterName?: string; showAuthorName?: boolean } = {};
  const response = await handleArticleSubmission(request({ ...baseFields(), publishedAt: "2026-03-15" }), {
    env: ENV,
    save: async (input) => {
      saved.publishedAt = input.publishedAt;
      saved.submitterName = input.submitterName;
      saved.showAuthorName = input.showAuthorName;
      return { created: false, reason: "unconfigured" };
    },
    send: async () => ({ ok: true }),
  });
  assert.equal(response.status, 200);
  assert.equal(saved.publishedAt, "2026-03-15");
  assert.equal(saved.submitterName, "Ada Lovelace");
  assert.equal(saved.showAuthorName, true);

  const bad = await handleArticleSubmission(request({ ...baseFields(), publishedAt: "1800-01-01" }), {
    env: ENV,
    send: async () => ({ ok: true }),
  });
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).error, "The publish date is not valid.");
});

test("rejects a missing title, an invalid email, and a malformed body", async () => {
  const missing = await handleArticleSubmission(request({ ...baseFields(), title: "   " }), {
    env: ENV,
    send: async () => ({ ok: true }),
  });
  assert.equal(missing.status, 400);

  const email = await handleArticleSubmission(request({ ...baseFields(), email: "not-an-email" }), {
    env: ENV,
    send: async () => ({ ok: true }),
  });
  assert.equal(email.status, 400);
  const emailBody = await email.json();
  assert.equal(String(emailBody.error).includes("stack"), false);

  const malformed = await handleArticleSubmission(
    new Request("https://www.usalef.org/api/submit-article", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{",
    }),
    { env: ENV, send: async () => ({ ok: true }) },
  );
  assert.equal(malformed.status, 400);
});

test("still sends the email when translation and sanity fail, and reports a mail outage as 502", async () => {
  const sent: string[] = [];
  const saved = await handleArticleSubmission(request(baseFields()), {
    env: ENV,
    prepare: async () => {
      throw new Error("provider down");
    },
    save: async () => {
      throw new Error("sanity down");
    },
    send: async (email) => {
      sent.push(email.text);
      return { ok: true };
    },
  });
  assert.equal(saved.status, 200);
  assert.equal(sent.length, 1);
  assert.equal(sent[0]?.includes("provider down"), false);

  const failedMail = await handleArticleSubmission(request(baseFields()), {
    env: ENV,
    save: async () => ({ created: false, reason: "unconfigured" }),
    send: async () => ({ ok: false }),
  });
  assert.equal(failedMail.status, 502);
  const unconfigured = await handleArticleSubmission(request(baseFields()), {
    env: { ...ENV, RESEND_API_KEY: "" },
    send: async () => ({ ok: true }),
  });
  assert.equal(unconfigured.status, 500);
  const message = await unconfigured.json();
  assert.equal(message.error, "Email service is not configured.");
});
