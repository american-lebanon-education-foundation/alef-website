import assert from "node:assert/strict";
import test from "node:test";
import {
  CODE_TTL_MS,
  MemoryPortalVerificationStore,
  VERIFY_FAILURE_ERROR,
} from "./portalVerification";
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
  assert.equal(record?.codeHash.length, 64);
  assert.equal(record?.expiresAt, 1_700_000_000_100 + CODE_TTL_MS);
  assert.equal(record?.attempts, 0);
});

async function runSendVerifySend(input: {
  email: string;
  donor: boolean;
  sendEmail?: (email: string, code: string) => Promise<void>;
}) {
  const store = new MemoryPortalVerificationStore();
  const now = 1_700_000_000_000;
  const deps = {
    store,
    findStripeCustomer: async () => input.donor,
    sendVerificationEmail: input.sendEmail ?? (async () => undefined),
    generateCode: () => "123456",
    grantSecret: "portal-grant-secret",
  };

  const firstSend = await handlePortalVerify({
    ...deps,
    body: { email: input.email, action: "send" },
    now,
  });
  const wrongVerify = await handlePortalVerify({
    ...deps,
    body: { email: input.email, action: "verify", code: "000000" },
    now: now + 1_000,
  });
  const secondSend = await handlePortalVerify({
    ...deps,
    body: { email: input.email, action: "send" },
    now: now + 2_000,
  });
  const record = await store.get(input.email);
  return { firstSend, wrongVerify, secondSend, record };
}

test("donor and non donor emails get identical send verify send responses", async () => {
  const donor = await runSendVerifySend({ email: "donor@example.com", donor: true });
  const stranger = await runSendVerifySend({ email: "nobody@example.com", donor: false });

  assert.equal(donor.firstSend.status, stranger.firstSend.status);
  assert.deepEqual(donor.firstSend.body, stranger.firstSend.body);
  assert.deepEqual(donor.firstSend.body, UNIFORM_SEND_RESPONSE);

  assert.equal(donor.wrongVerify.status, stranger.wrongVerify.status);
  assert.deepEqual(donor.wrongVerify.body, stranger.wrongVerify.body);
  assert.equal(donor.wrongVerify.status, 400);
  assert.deepEqual(donor.wrongVerify.body, { error: VERIFY_FAILURE_ERROR });

  assert.equal(donor.secondSend.status, stranger.secondSend.status);
  assert.deepEqual(donor.secondSend.body, stranger.secondSend.body);
  assert.equal(donor.secondSend.status, 429);

  assert.equal(donor.record?.attempts, 1);
  assert.equal(stranger.record?.attempts, 1);
  assert.equal(donor.record?.expiresAt, stranger.record?.expiresAt);
  assert.ok(donor.record);
  assert.ok(stranger.record);
});

test("an email provider error still returns the uniform send response", async () => {
  const store = new MemoryPortalVerificationStore();
  const result = await handlePortalVerify({
    body: { email: "donor@example.com", action: "send" },
    store,
    findStripeCustomer: async () => true,
    sendVerificationEmail: async () => {
      throw new Error("resend unavailable");
    },
    generateCode: () => "123456",
    now: 1_700_000_000_000,
  });

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, UNIFORM_SEND_RESPONSE);
  const record = await store.get("donor@example.com");
  assert.ok(record);
  assert.equal(record?.expiresAt, 1_700_000_000_000 + CODE_TTL_MS);
});
