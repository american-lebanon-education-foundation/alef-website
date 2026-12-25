import assert from "node:assert/strict";
import test from "node:test";
import { createCheckoutFromRequest, isValidDonationAmount } from "./checkout";
import type { VerifiedIdToken } from "./donationLinking";

const ENV = { NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://www.usalef.org" };

function unusedCheckout() {
  const calls = { verify: 0, user: 0, session: 0 };
  return {
    calls,
    verifyIdToken: async () => {
      calls.verify += 1;
      throw new Error("should not verify");
    },
    getUserData: async () => {
      calls.user += 1;
      return { stripeCustomerId: "cus_user" };
    },
    createCheckoutUrl: async () => {
      calls.session += 1;
      return "https://checkout.stripe.com/session";
    },
  };
}

test("accepts only finite donation amounts between 1 and 1000000", () => {
  assert.equal(isValidDonationAmount(1), true);
  assert.equal(isValidDonationAmount(25.5), true);
  assert.equal(isValidDonationAmount(1_000_000), true);
  assert.equal(isValidDonationAmount(0.99), false);
  assert.equal(isValidDonationAmount(1_000_000.01), false);
  assert.equal(isValidDonationAmount(Number.NaN), false);
  assert.equal(isValidDonationAmount(Number.POSITIVE_INFINITY), false);
  assert.equal(isValidDonationAmount("25"), false);
  assert.equal(isValidDonationAmount(null), false);
});

test("rejects invalid amounts before auth or Stripe", async () => {
  const deps = unusedCheckout();
  const result = await createCheckoutFromRequest({
    authorization: null,
    body: { amount: "50", donationType: "one-time", userId: "attacker" },
    origin: "https://www.usalef.org",
    env: ENV,
    ...deps,
  });
  assert.equal(result.status, 400);
  assert.equal(deps.calls.verify, 0);
  assert.equal(deps.calls.user, 0);
  assert.equal(deps.calls.session, 0);
});

test("treats a request without Authorization as guest checkout and ignores body userId", async () => {
  const seen: Array<string | null> = [];
  const result = await createCheckoutFromRequest({
    authorization: null,
    body: {
      amount: 50,
      donationType: "one-time",
      userId: "attacker",
      userEmail: "guest@example.com",
    },
    origin: null,
    env: ENV,
    verifyIdToken: async () => {
      throw new Error("guest checkout");
    },
    getUserData: async (uid) => {
      seen.push(uid);
      return { stripeCustomerId: "cus_stolen" };
    },
    createCheckoutUrl: async (input) => {
      seen.push(input.uid, input.email, input.stripeCustomerId, input.successUrl, input.cancelUrl);
      return "https://checkout.stripe.com/guest";
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { url: "https://checkout.stripe.com/guest" });
  assert.deepEqual(seen, [
    null,
    "guest@example.com",
    null,
    "https://www.usalef.org/donate/success?session_id={CHECKOUT_SESSION_ID}",
    "https://www.usalef.org/donate?canceled=true",
  ]);
});

test("derives uid and email from a verified Firebase token", async () => {
  const seen: Array<string | null> = [];
  const result = await createCheckoutFromRequest({
    authorization: "Bearer good-token",
    body: {
      amount: 100,
      donationType: "monthly",
      userId: "spoofed",
      userEmail: "attacker@example.com",
    },
    origin: "https://usalef.org",
    env: ENV,
    verifyIdToken: async (token): Promise<VerifiedIdToken> => {
      assert.equal(token, "good-token");
      return { uid: "user_verified", email: "donor@example.com", email_verified: true };
    },
    getUserData: async (uid) => {
      seen.push(uid);
      return { stripeCustomerId: "cus_from_user" };
    },
    createCheckoutUrl: async (input) => {
      seen.push(input.uid, input.email, input.stripeCustomerId, input.successUrl, input.cancelUrl);
      return "https://checkout.stripe.com/user";
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(seen, [
    "user_verified",
    "user_verified",
    "donor@example.com",
    "cus_from_user",
    "https://usalef.org/donate/success?session_id={CHECKOUT_SESSION_ID}",
    "https://usalef.org/donate?canceled=true",
  ]);
});

test("rejects invalid or expired Firebase tokens with HTTP 401", async () => {
  const deps = unusedCheckout();
  const invalid = await createCheckoutFromRequest({
    authorization: "Bearer expired",
    body: { amount: 25, donationType: "one-time", userId: "spoofed" },
    origin: "https://www.usalef.org",
    env: ENV,
    verifyIdToken: async () => {
      throw new Error("expired");
    },
    getUserData: deps.getUserData,
    createCheckoutUrl: deps.createCheckoutUrl,
  });
  assert.equal(invalid.status, 401);
  assert.equal(deps.calls.user, 0);
  assert.equal(deps.calls.session, 0);

  const malformed = await createCheckoutFromRequest({
    authorization: "Token not-a-bearer",
    body: { amount: 25, donationType: "one-time" },
    origin: "https://www.usalef.org",
    env: ENV,
    ...deps,
  });
  assert.equal(malformed.status, 401);
});

test("never emits a relative checkout URL when Origin is omitted or untrusted", async () => {
  const urls: string[] = [];
  await createCheckoutFromRequest({
    authorization: null,
    body: { amount: 10, donationType: "one-time" },
    origin: "https://evil.example",
    env: ENV,
    verifyIdToken: async () => {
      throw new Error("guest");
    },
    getUserData: async () => null,
    createCheckoutUrl: async (input) => {
      urls.push(input.successUrl, input.cancelUrl);
      return "https://checkout.stripe.com/safe";
    },
  });
  assert.deepEqual(urls, [
    "https://www.usalef.org/donate/success?session_id={CHECKOUT_SESSION_ID}",
    "https://www.usalef.org/donate?canceled=true",
  ]);
  assert.equal(urls.every((url) => url.startsWith("https://")), true);
});
