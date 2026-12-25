import assert from "node:assert/strict";
import test from "node:test";
import {
  PORTAL_GRANT_TTL_MS,
  portalGrantSecret,
  signPortalGrantToken,
  verifyPortalGrantToken,
} from "./portalGrantToken";

const SECRET = "portal-grant-secret";

test("signs and verifies a portal grant payload", () => {
  const now = 1_700_000_000_000;
  const token = signPortalGrantToken({
    email: "Donor@Example.COM",
    secret: SECRET,
    now,
    nonce: "abcdefghijklmnop",
  });
  const verified = verifyPortalGrantToken(token, SECRET, now);
  assert.equal(verified.ok, true);
  if (verified.ok) {
    assert.equal(verified.payload.email, "donor@example.com");
    assert.equal(verified.payload.purpose, "billing_portal");
    assert.equal(verified.payload.exp, now + PORTAL_GRANT_TTL_MS);
    assert.equal(verified.payload.nonce, "abcdefghijklmnop");
  }
});

test("rejects expired, tampered, and unconfigured portal grants", () => {
  const now = 1_700_000_000_000;
  const token = signPortalGrantToken({
    email: "donor@example.com",
    secret: SECRET,
    now,
    nonce: "abcdefghijklmnop",
  });

  const expired = verifyPortalGrantToken(token, SECRET, now + PORTAL_GRANT_TTL_MS + 1);
  assert.equal(expired.ok, false);
  if (!expired.ok) assert.equal(expired.reason, "expired");

  const [body, mac] = token.split(".");
  const tampered = verifyPortalGrantToken(`${body.slice(0, -2)}aa.${mac}`, SECRET, now);
  assert.equal(tampered.ok, false);
  if (!tampered.ok) assert.equal(tampered.reason, "invalid");

  const flippedMac = verifyPortalGrantToken(`${body}.${mac.slice(0, -2)}aa`, SECRET, now);
  assert.equal(flippedMac.ok, false);
  if (!flippedMac.ok) assert.equal(flippedMac.reason, "invalid");

  const wrongSecret = verifyPortalGrantToken(token, "other-secret", now);
  assert.equal(wrongSecret.ok, false);
  if (!wrongSecret.ok) assert.equal(wrongSecret.reason, "invalid");

  const missingSecret = verifyPortalGrantToken(token, null, now);
  assert.equal(missingSecret.ok, false);
  if (!missingSecret.ok) assert.equal(missingSecret.reason, "unconfigured");

  const malformed = verifyPortalGrantToken("not-a-token", SECRET, now);
  assert.equal(malformed.ok, false);
  if (!malformed.ok) assert.equal(malformed.reason, "malformed");
});

test("reads PORTAL_GRANT_SECRET and fails closed when it is missing", () => {
  assert.equal(portalGrantSecret({}), null);
  assert.equal(portalGrantSecret({ PORTAL_GRANT_SECRET: "  " }), null);
  assert.equal(portalGrantSecret({ PORTAL_GRANT_SECRET: "grant-secret" }), "grant-secret");
});
