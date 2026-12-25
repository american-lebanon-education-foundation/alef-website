import assert from "node:assert/strict";
import test from "node:test";
import { MemoryPortalVerificationStore } from "./portalVerification";
import { UNIFORM_SEND_RESPONSE, handlePortalVerify } from "./portalVerifyHandler";

test("returns a uniform HTTP 200 for send whether or not Stripe history exists", async () => {
  const store = new MemoryPortalVerificationStore();
  const sent: string[] = [];
  const lookups: string[] = [];

  const withHistory = await handlePortalVerify({
    body: { email: "donor@example.com", action: "send" },
    store,
    findStripeCustomer: async (email) => {
      lookups.push(email);
      return true;
    },
    sendVerificationEmail: async (email) => {
      sent.push(email);
    },
    generateCode: () => "123456",
    now: 1_700_000_000_000,
  });

  const withoutHistory = await handlePortalVerify({
    body: { email: "nobody@example.com", action: "send" },
    store,
    findStripeCustomer: async (email) => {
      lookups.push(email);
      return false;
    },
    sendVerificationEmail: async (email) => {
      sent.push(email);
    },
    generateCode: () => "999999",
    now: 1_700_000_000_000,
  });

  assert.equal(withHistory.status, 200);
  assert.equal(withoutHistory.status, 200);
  assert.deepEqual(withHistory.body, UNIFORM_SEND_RESPONSE);
  assert.deepEqual(withoutHistory.body, UNIFORM_SEND_RESPONSE);
  assert.deepEqual(sent, ["donor@example.com"]);
  assert.deepEqual(lookups, ["donor@example.com", "nobody@example.com"]);
});

test("does not send a verification email when no Stripe customer exists", async () => {
  const store = new MemoryPortalVerificationStore();
  let sendCount = 0;
  const result = await handlePortalVerify({
    body: { email: "unknown@example.com", action: "send" },
    store,
    findStripeCustomer: async () => false,
    sendVerificationEmail: async () => {
      sendCount += 1;
    },
    now: 1_700_000_000_100,
  });
  assert.equal(result.status, 200);
  assert.equal(sendCount, 0);
  const record = await store.get("unknown@example.com");
  assert.ok(record);
  assert.equal(record?.codeHash, "");
});
