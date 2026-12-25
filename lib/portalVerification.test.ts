import assert from "node:assert/strict";
import test from "node:test";
import {
  CODE_TTL_MS,
  LOCKOUT_MS,
  MAX_ATTEMPTS,
  MemoryPortalVerificationStore,
  consumeVerificationCode,
  evaluateSendCode,
  storeIssuedCode,
} from "./portalVerification";

const EMAIL = "donor@example.com";
const CODE = "123456";

test("consumes a valid code once and rejects reuse", () => {
  const store = new MemoryPortalVerificationStore();
  const now = 1_700_000_000_000;
  storeIssuedCode(store, EMAIL, CODE, now);

  const first = consumeVerificationCode(store, EMAIL, CODE, now + 1000);
  assert.equal(first.ok, true);
  if (first.ok) assert.equal(first.email, EMAIL);

  const reused = consumeVerificationCode(store, EMAIL, CODE, now + 2000);
  assert.equal(reused.ok, false);
  if (!reused.ok) assert.equal(reused.status, 400);
});

test("rejects expired codes on the server", () => {
  const store = new MemoryPortalVerificationStore();
  const now = 1_700_000_000_000;
  storeIssuedCode(store, EMAIL, CODE, now);

  const expired = consumeVerificationCode(store, EMAIL, CODE, now + CODE_TTL_MS + 1);
  assert.equal(expired.ok, false);
  if (!expired.ok) {
    assert.equal(expired.status, 400);
    assert.match(expired.error, /expired/i);
  }
  assert.equal(store.get(EMAIL), null);
});

test("locks out after failed attempts without resetting the lockout window", () => {
  const store = new MemoryPortalVerificationStore();
  const now = 1_700_000_000_000;
  storeIssuedCode(store, EMAIL, CODE, now);

  for (let i = 0; i < MAX_ATTEMPTS - 1; i += 1) {
    const failed = consumeVerificationCode(store, EMAIL, "000000", now + i);
    assert.equal(failed.ok, false);
    if (!failed.ok) assert.equal(failed.status, 400);
  }

  const lockedAt = now + 10;
  const locked = consumeVerificationCode(store, EMAIL, "000000", lockedAt);
  assert.equal(locked.ok, false);
  if (!locked.ok) assert.equal(locked.status, 429);

  const record = store.get(EMAIL);
  assert.ok(record);
  assert.equal(record?.lockedUntil, lockedAt + LOCKOUT_MS);

  const laterFailure = consumeVerificationCode(store, EMAIL, "000000", lockedAt + 5_000);
  assert.equal(laterFailure.ok, false);
  if (!laterFailure.ok) assert.equal(laterFailure.status, 429);
  assert.equal(store.get(EMAIL)?.lockedUntil, lockedAt + LOCKOUT_MS);

  const sendDuringLockout = evaluateSendCode(store, EMAIL, lockedAt + 6_000);
  assert.equal(sendDuringLockout.ok, false);
  if (!sendDuringLockout.ok) assert.equal(sendDuringLockout.status, 429);
  assert.equal(store.get(EMAIL)?.lockedUntil, lockedAt + LOCKOUT_MS);

  const stillLocked = consumeVerificationCode(store, EMAIL, CODE, lockedAt + 7_000);
  assert.equal(stillLocked.ok, false);
  if (!stillLocked.ok) assert.equal(stillLocked.status, 429);

  const afterLockout = evaluateSendCode(store, EMAIL, lockedAt + LOCKOUT_MS + 1);
  assert.equal(afterLockout.ok, true);
});
