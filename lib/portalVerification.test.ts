import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import test from "node:test";
import {
  CODE_SENT_BODY,
  INVALID_CODE_BODY,
  WAIT_BODY,
  decidePortalSend,
  decidePortalVerify,
  generatePortalCode,
  hashPortalCode,
  readCodeRecord,
  type CodeRecord,
} from "./portalVerification";

const SECRET = "test-portal-secret";
const NOW = 1_700_000_000_000;

test("portal codes are six digits from crypto.randomInt", () => {
  assert.equal(generatePortalCode(() => 100000), "100000");
  assert.equal(generatePortalCode(() => 999999), "999999");
  const code = generatePortalCode(randomInt);
  assert.match(code, /^\d{6}$/);
});

test("send returns the same response for donors and non donors and stores only a hash", () => {
  const donor = decidePortalSend({
    now: NOW,
    isDonor: true,
    existing: null,
    secret: SECRET,
    nextCode: "123456",
  });
  const stranger = decidePortalSend({
    now: NOW,
    isDonor: false,
    existing: null,
    secret: SECRET,
    nextCode: "123456",
  });

  assert.equal(donor.status, 200);
  assert.deepEqual(donor.body, CODE_SENT_BODY);
  assert.deepEqual(stranger.body, donor.body);
  assert.equal(stranger.status, donor.status);
  assert.equal(donor.deliverCode, "123456");
  assert.equal(stranger.deliverCode, null);
  assert.ok(donor.write);
  assert.equal(donor.write.codeHash, hashPortalCode("123456", SECRET));
  assert.notEqual(donor.write.codeHash, "123456");
  assert.equal(JSON.stringify(donor.write).includes("123456"), false);
  assert.equal(stranger.write?.codeHash, null);
  assert.equal("errorType" in donor.body, false);
  assert.equal("errorType" in stranger.body, false);
});

test("send rate limit is the same whether or not the email is a donor", () => {
  const existing = {
    codeHash: hashPortalCode("123456", SECRET),
    expiresAt: NOW + 60_000,
    attempts: 0,
    lastSentAt: NOW - 30_000,
  };
  const donor = decidePortalSend({ now: NOW, isDonor: true, existing, secret: SECRET, nextCode: "654321" });
  const stranger = decidePortalSend({
    now: NOW,
    isDonor: false,
    existing: { ...existing, codeHash: null },
    secret: SECRET,
    nextCode: "654321",
  });
  assert.equal(donor.status, 429);
  assert.deepEqual(donor.body, WAIT_BODY);
  assert.deepEqual(stranger.body, donor.body);
  assert.equal(donor.deliverCode, null);
  assert.equal(stranger.deliverCode, null);
});

test("verify enforces expiry and attempt count and does not reveal a missing code", () => {
  const record = {
    codeHash: hashPortalCode("123456", SECRET),
    expiresAt: NOW + 60_000,
    attempts: 0,
    lastSentAt: NOW,
  };

  const missing = decidePortalVerify({ now: NOW, existing: null, secret: SECRET, submittedCode: "123456" });
  const wrong = decidePortalVerify({ now: NOW, existing: record, secret: SECRET, submittedCode: "000000" });
  assert.equal(missing.status, 400);
  assert.deepEqual(missing.body, INVALID_CODE_BODY);
  assert.deepEqual(wrong.body, missing.body);
  assert.equal(wrong.write?.attempts, 1);

  const expired = decidePortalVerify({
    now: NOW + 120_000,
    existing: record,
    secret: SECRET,
    submittedCode: "123456",
  });
  assert.equal(expired.status, 400);
  assert.equal(expired.remove, true);

  let current: CodeRecord = record;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const result = decidePortalVerify({
      now: NOW,
      existing: current,
      secret: SECRET,
      submittedCode: "000000",
    });
    assert.equal(result.status, 400);
    assert.ok(result.write);
    current = result.write;
  }
  assert.equal(current.attempts, 5);
  assert.equal(current.lockedUntil, record.expiresAt);
  const blocked = decidePortalVerify({
    now: NOW,
    existing: current,
    secret: SECRET,
    submittedCode: "123456",
  });
  assert.equal(blocked.status, 400);
  assert.deepEqual(blocked.body, INVALID_CODE_BODY);
  assert.equal(blocked.remove, false);
  assert.equal(blocked.write, null);

  const success = decidePortalVerify({
    now: NOW,
    existing: record,
    secret: SECRET,
    submittedCode: "123456",
  });
  assert.equal(success.status, 200);
  assert.equal(success.remove, true);
  assert.deepEqual(success.body, { verified: true });
});

test("a locked record stays locked across a send and does not email a new code", () => {
  const locked: CodeRecord = {
    codeHash: hashPortalCode("123456", SECRET),
    expiresAt: NOW + 10 * 60 * 1000,
    attempts: 5,
    lastSentAt: NOW - 5 * 60 * 1000,
    lockedUntil: NOW + 10 * 60 * 1000,
  };
  const send = decidePortalSend({
    now: NOW,
    isDonor: true,
    existing: locked,
    secret: SECRET,
    nextCode: "654321",
  });
  assert.equal(send.status, 200);
  assert.deepEqual(send.body, CODE_SENT_BODY);
  assert.equal(send.deliverCode, null);
  assert.equal(send.write, null);
  assert.equal(send.remove, false);

  const recentSend = decidePortalSend({
    now: NOW,
    isDonor: true,
    existing: { ...locked, lastSentAt: NOW - 10_000 },
    secret: SECRET,
    nextCode: "654321",
  });
  assert.equal(recentSend.status, 200);
  assert.equal(recentSend.deliverCode, null);
  assert.equal(recentSend.write, null);

  const guess = decidePortalVerify({
    now: NOW,
    existing: locked,
    secret: SECRET,
    submittedCode: "123456",
  });
  assert.equal(guess.status, 400);
  assert.deepEqual(guess.body, INVALID_CODE_BODY);
  assert.equal(guess.remove, false);
  assert.equal(guess.write, null);
});

test("a send stays limited to one per minute after the lock ends", () => {
  const cooledLock: CodeRecord = {
    codeHash: hashPortalCode("123456", SECRET),
    expiresAt: NOW + 10 * 60 * 1000,
    attempts: 5,
    lastSentAt: NOW - 30_000,
    lockedUntil: NOW - 1_000,
  };
  const blocked = decidePortalSend({
    now: NOW,
    isDonor: true,
    existing: cooledLock,
    secret: SECRET,
    nextCode: "654321",
  });
  assert.equal(blocked.status, 429);
  assert.deepEqual(blocked.body, WAIT_BODY);
  assert.equal(blocked.deliverCode, null);
  assert.equal(blocked.write, null);

  const allowed = decidePortalSend({
    now: NOW,
    isDonor: true,
    existing: { ...cooledLock, lastSentAt: NOW - 60_000 },
    secret: SECRET,
    nextCode: "654321",
  });
  assert.equal(allowed.status, 200);
  assert.equal(allowed.deliverCode, "654321");
  assert.equal(allowed.write?.attempts, 0);
  assert.equal(allowed.write?.lockedUntil, null);
  assert.ok(allowed.write && allowed.write.expiresAt > NOW);
});

test("stored records keep expiresAt for donors and non donors", () => {
  const donor = decidePortalSend({
    now: NOW,
    isDonor: true,
    existing: null,
    secret: SECRET,
    nextCode: "123456",
  });
  const stranger = decidePortalSend({
    now: NOW,
    isDonor: false,
    existing: null,
    secret: SECRET,
    nextCode: "123456",
  });
  assert.equal(donor.write?.expiresAt, NOW + 10 * 60 * 1000);
  assert.equal(stranger.write?.expiresAt, NOW + 10 * 60 * 1000);

  const parsed = readCodeRecord({
    codeHash: null,
    expiresAt: { toMillis: () => NOW + 1000 },
    attempts: 0,
    lastSentAt: NOW,
    lockedUntil: { toMillis: () => NOW + 1000 },
  });
  assert.equal(parsed?.expiresAt, NOW + 1000);
  assert.equal(parsed?.lockedUntil, NOW + 1000);
});
