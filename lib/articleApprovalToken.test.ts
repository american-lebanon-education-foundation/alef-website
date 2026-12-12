import assert from "node:assert/strict";
import test from "node:test";
import {
  APPROVAL_TTL_MS,
  approvalSecret,
  signApprovalToken,
  verifyApprovalToken,
} from "./articleApprovalToken";

const SECRET = "approval-secret";

test("signs and verifies an approval payload", () => {
  const now = 1_700_000_000_000;
  const token = signApprovalToken({
    draftId: "drafts.fixeddraft1",
    slug: "lebanon-recovery",
    action: "approve",
    secret: SECRET,
    now,
  });
  const verified = verifyApprovalToken(token, SECRET, now);
  assert.equal(verified.ok, true);
  if (verified.ok) {
    assert.equal(verified.payload.draftId, "fixeddraft1");
    assert.equal(verified.payload.slug, "lebanon-recovery");
    assert.equal(verified.payload.action, "approve");
    assert.equal(verified.payload.exp, now + APPROVAL_TTL_MS);
  }
});

test("rejects expired, tampered, and cross signed tokens", () => {
  const now = 1_700_000_000_000;
  const token = signApprovalToken({
    draftId: "fixeddraft1",
    slug: "lebanon-recovery",
    action: "reject",
    secret: SECRET,
    now,
  });
  const expired = verifyApprovalToken(token, SECRET, now + APPROVAL_TTL_MS + 1);
  assert.equal(expired.ok, false);
  if (!expired.ok) assert.equal(expired.reason, "expired");

  const [body, mac] = token.split(".");
  const tamperedBody = `${body.slice(0, -2)}aa`;
  const tampered = verifyApprovalToken(`${tamperedBody}.${mac}`, SECRET, now);
  assert.equal(tampered.ok, false);
  if (!tampered.ok) assert.equal(tampered.reason, "invalid");

  const flippedMac = `${body}.${mac.slice(0, -2)}aa`;
  const badMac = verifyApprovalToken(flippedMac, SECRET, now);
  assert.equal(badMac.ok, false);
  if (!badMac.ok) assert.equal(badMac.reason, "invalid");

  const wrongSecret = verifyApprovalToken(token, "other-secret", now);
  assert.equal(wrongSecret.ok, false);
  if (!wrongSecret.ok) assert.equal(wrongSecret.reason, "invalid");

  const malformed = verifyApprovalToken("not-a-token", SECRET, now);
  assert.equal(malformed.ok, false);
  if (!malformed.ok) assert.equal(malformed.reason, "malformed");
});

test("prefers the dedicated approval secret and documents the preview fallback", () => {
  assert.equal(approvalSecret({}), null);
  assert.equal(approvalSecret({ DRAFT_PREVIEW_SECRET: "preview-secret" }), "preview-secret");
  assert.equal(
    approvalSecret({ ARTICLE_APPROVAL_SECRET: "approval-secret", DRAFT_PREVIEW_SECRET: "preview-secret" }),
    "approval-secret",
  );
  const now = 1_700_000_000_000;
  const token = signApprovalToken({
    draftId: "fixeddraft1",
    slug: "lebanon-recovery",
    action: "approve",
    secret: "preview-secret",
    now,
  });
  const fallback = verifyApprovalToken(token, approvalSecret({ DRAFT_PREVIEW_SECRET: "preview-secret" }) ?? "", now);
  assert.equal(fallback.ok, true);
  const ignored = verifyApprovalToken(
    token,
    approvalSecret({ ARTICLE_APPROVAL_SECRET: "approval-secret", DRAFT_PREVIEW_SECRET: "preview-secret" }) ?? "",
    now,
  );
  assert.equal(ignored.ok, false);
});

test("does not throw on a short, empty, or oversized token", () => {
  assert.doesNotThrow(() => verifyApprovalToken("", SECRET));
  assert.equal(verifyApprovalToken("", SECRET).ok, false);
  assert.equal(verifyApprovalToken("abc", SECRET).ok, false);
  const now = 1_700_000_000_000;
  const token = signApprovalToken({
    draftId: "fixeddraft1",
    slug: "lebanon-recovery",
    action: "approve",
    secret: SECRET,
    now,
  });
  const [body] = token.split(".");
  const shortMac = verifyApprovalToken(`${body}.YQ`, SECRET, now);
  assert.equal(shortMac.ok, false);
  if (!shortMac.ok) assert.equal(shortMac.reason, "invalid");
  const oversized = verifyApprovalToken(`${"a".repeat(5000)}.bbbb`, SECRET, now);
  assert.equal(oversized.ok, false);
  if (!oversized.ok) assert.equal(oversized.reason, "malformed");
});

test("refuses to sign an unsafe slug", () => {
  assert.throws(() => signApprovalToken({
    draftId: "fixeddraft1",
    slug: "../etc",
    action: "approve",
    secret: SECRET,
  }));
});
