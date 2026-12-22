import assert from "node:assert/strict";
import test from "node:test";
import {
  ANONYMOUS_USER_ID,
  donationMatchesEmail,
  linkAnonymousDonations,
  linkDonationsFromRequest,
  recordCheckoutDonation,
  type AuthUserLookup,
  type DonationPatch,
  type DonationRecord,
  type DonationStore,
  type DonationTransaction,
  type PaymentHistoryRecord,
  type UserDonationPatch,
  type VerifiedIdToken,
} from "./donationLinking";

type MemoryUser = {
  totalDonated: number;
  lastDonationDate?: Date;
  stripeCustomerId?: string;
  subscriptionStatus?: string;
};

class MemoryStore implements DonationStore {
  donations = new Map<string, DonationRecord>();
  histories = new Map<string, PaymentHistoryRecord>();
  users = new Map<string, MemoryUser>();

  seedDonation(record: DonationRecord) {
    this.donations.set(record.id, { ...record });
  }

  historyKey(userId: string, donationId: string) {
    return `${userId}:${donationId}`;
  }

  async listAnonymousDonations() {
    return [...this.donations.values()]
      .filter((donation) => !donation.userId || donation.userId === ANONYMOUS_USER_ID)
      .map((donation) => ({ ...donation }));
  }

  async listDonationsForUser(userId: string) {
    return [...this.donations.values()]
      .filter((donation) => donation.userId === userId)
      .map((donation) => ({ ...donation }));
  }

  async runTransaction<T>(fn: (tx: DonationTransaction) => Promise<T>): Promise<T> {
    const pendingDonations = new Map<string, DonationRecord>();
    const pendingHistories = new Map<string, PaymentHistoryRecord>();
    const pendingUsers = new Map<string, MemoryUser>();

    const readDonation = (id: string) => pendingDonations.get(id) ?? this.donations.get(id) ?? null;
    const readHistory = (userId: string, donationId: string) =>
      pendingHistories.get(this.historyKey(userId, donationId)) ??
      this.histories.get(this.historyKey(userId, donationId)) ??
      null;
    const readUser = (userId: string) => pendingUsers.get(userId) ?? this.users.get(userId) ?? { totalDonated: 0 };

    const tx: DonationTransaction = {
      getDonation: async (id) => {
        const donation = readDonation(id);
        return donation ? { ...donation } : null;
      },
      getPaymentHistory: async (userId, donationId) => {
        const history = readHistory(userId, donationId);
        return history ? { ...history } : null;
      },
      setDonation: (id, patch: DonationPatch) => {
        const current = readDonation(id) ?? { id };
        pendingDonations.set(id, { ...current, ...patch, id });
      },
      writePaymentHistory: (userId, donationId, record) => {
        pendingHistories.set(this.historyKey(userId, donationId), { ...record });
      },
      mergeUser: (userId, patch: UserDonationPatch) => {
        const current = { ...readUser(userId) };
        if (typeof patch.totalDonatedDelta === "number") {
          current.totalDonated += patch.totalDonatedDelta;
        }
        if (patch.lastDonationDate) current.lastDonationDate = patch.lastDonationDate;
        if (patch.stripeCustomerId) current.stripeCustomerId = patch.stripeCustomerId;
        if (patch.subscriptionStatus) current.subscriptionStatus = patch.subscriptionStatus;
        pendingUsers.set(userId, current);
      },
    };

    const result = await fn(tx);
    for (const [id, donation] of pendingDonations) this.donations.set(id, donation);
    for (const [key, history] of pendingHistories) this.histories.set(key, history);
    for (const [id, user] of pendingUsers) this.users.set(id, user);
    return result;
  }
}

function lookupFrom(users: Record<string, AuthUserLookup>) {
  return async (email: string) => {
    const user = users[email.trim().toLowerCase()];
    if (!user) {
      const err = new Error("user not found") as Error & { code: string };
      err.code = "auth/user-not-found";
      throw err;
    }
    return user;
  };
}

const verifiedDonor: AuthUserLookup = { uid: "user_verified", emailVerified: true };
const unverifiedDonor: AuthUserLookup = { uid: "user_unverified", emailVerified: false };

test("guest webhook auto links a completed gift to an existing verified user", async () => {
  const store = new MemoryStore();
  const result = await recordCheckoutDonation({
    donation: {
      sessionId: "cs_test_guest_verified",
      amount: 1,
      currency: "usd",
      status: "paid",
      donationType: "one-time",
      email: "Donor@Example.COM",
      stripeCustomerId: "cus_123",
      stripePaymentId: "pi_123",
    },
    store,
    lookupUserByEmail: lookupFrom({ "donor@example.com": verifiedDonor }),
    now: new Date("2026-12-01T00:00:00Z"),
  });

  assert.equal(result.userId, "user_verified");
  assert.equal(result.credited, true);
  assert.equal(store.donations.get("cs_test_guest_verified")?.userId, "user_verified");
  assert.equal(store.donations.get("cs_test_guest_verified")?.email, "Donor@Example.COM");
  assert.equal(store.donations.get("cs_test_guest_verified")?.emailLower, "donor@example.com");
  assert.equal(store.users.get("user_verified")?.totalDonated, 1);
  assert.equal(store.histories.get("user_verified:cs_test_guest_verified")?.amount, 1);
});

test("guest webhook stays anonymous when no verified user exists", async () => {
  const store = new MemoryStore();

  const missing = await recordCheckoutDonation({
    donation: {
      sessionId: "cs_test_guest_missing",
      amount: 1,
      status: "paid",
      email: "guest@example.com",
    },
    store,
    lookupUserByEmail: lookupFrom({}),
  });
  assert.equal(missing.userId, ANONYMOUS_USER_ID);
  assert.equal(missing.credited, false);
  assert.equal(store.donations.get("cs_test_guest_missing")?.userId, ANONYMOUS_USER_ID);
  assert.equal(store.users.size, 0);

  const unverified = await recordCheckoutDonation({
    donation: {
      sessionId: "cs_test_guest_unverified",
      amount: 1,
      status: "paid",
      email: "pending@example.com",
    },
    store,
    lookupUserByEmail: lookupFrom({ "pending@example.com": unverifiedDonor }),
  });
  assert.equal(unverified.userId, ANONYMOUS_USER_ID);
  assert.equal(store.donations.get("cs_test_guest_unverified")?.userId, ANONYMOUS_USER_ID);
  assert.equal(store.histories.size, 0);
});

test("link donations rejects missing or invalid tokens and unverified emails", async () => {
  const store = new MemoryStore();
  const verifyIdToken = async (token: string): Promise<VerifiedIdToken> => {
    if (token === "good") {
      return { uid: "user_verified", email: "donor@example.com", email_verified: true };
    }
    if (token === "unverified") {
      return { uid: "user_unverified", email: "donor@example.com", email_verified: false };
    }
    throw new Error("invalid");
  };

  const missing = await linkDonationsFromRequest({
    authorization: null,
    verifyIdToken,
    store,
  });
  assert.equal(missing.status, 401);

  const invalid = await linkDonationsFromRequest({
    authorization: "Bearer bad",
    verifyIdToken,
    store,
  });
  assert.equal(invalid.status, 401);

  const unverified = await linkDonationsFromRequest({
    authorization: "Bearer unverified",
    verifyIdToken,
    store,
  });
  assert.equal(unverified.status, 403);
});

test("link donations matches legacy mixed case donor emails", async () => {
  const store = new MemoryStore();
  store.seedDonation({
    id: "cs_legacy_mixed",
    amount: 1,
    userId: ANONYMOUS_USER_ID,
    email: "Donor@Example.COM",
    donationType: "one-time",
    date: new Date("2026-11-01T00:00:00Z"),
  });
  store.seedDonation({
    id: "cs_legacy_customer_email",
    amount: 5,
    userId: ANONYMOUS_USER_ID,
    customerEmail: "DONOR@EXAMPLE.COM",
    donationType: "one-time",
  });
  store.seedDonation({
    id: "cs_other_donor",
    amount: 25,
    userId: ANONYMOUS_USER_ID,
    email: "other@example.com",
  });

  assert.equal(donationMatchesEmail(store.donations.get("cs_legacy_mixed")!, "donor@example.com"), true);

  const result = await linkAnonymousDonations({
    store,
    userId: "user_verified",
    email: "donor@example.com",
  });

  assert.equal(result.linked, 2);
  assert.equal(result.creditedAmount, 6);
  assert.equal(store.donations.get("cs_legacy_mixed")?.userId, "user_verified");
  assert.equal(store.donations.get("cs_legacy_customer_email")?.userId, "user_verified");
  assert.equal(store.donations.get("cs_other_donor")?.userId, ANONYMOUS_USER_ID);
  assert.equal(store.users.get("user_verified")?.totalDonated, 6);
});

test("repeated webhook and link calls never double count a gift", async () => {
  const store = new MemoryStore();
  const donation = {
    sessionId: "cs_retry",
    amount: 1,
    status: "paid",
    email: "donor@example.com",
    stripePaymentId: "pi_retry",
  };

  const firstWebhook = await recordCheckoutDonation({
    donation,
    store,
    lookupUserByEmail: lookupFrom({ "donor@example.com": verifiedDonor }),
  });
  const secondWebhook = await recordCheckoutDonation({
    donation,
    store,
    lookupUserByEmail: lookupFrom({ "donor@example.com": verifiedDonor }),
  });

  assert.equal(firstWebhook.credited, true);
  assert.equal(secondWebhook.credited, false);
  assert.equal(store.users.get("user_verified")?.totalDonated, 1);
  assert.equal(store.histories.size, 1);

  const guestStore = new MemoryStore();
  await recordCheckoutDonation({
    donation: {
      sessionId: "cs_guest_then_link",
      amount: 1,
      status: "paid",
      email: "Donor@Example.COM",
    },
    store: guestStore,
    lookupUserByEmail: lookupFrom({}),
  });

  const firstLink = await linkDonationsFromRequest({
    authorization: "Bearer good",
    verifyIdToken: async () => ({
      uid: "user_verified",
      email: "donor@example.com",
      email_verified: true,
    }),
    store: guestStore,
  });
  const secondLink = await linkDonationsFromRequest({
    authorization: "Bearer good",
    verifyIdToken: async () => ({
      uid: "user_verified",
      email: "donor@example.com",
      email_verified: true,
    }),
    store: guestStore,
  });

  assert.equal(firstLink.status, 200);
  assert.deepEqual(firstLink.body, { linked: 1 });
  assert.equal(secondLink.status, 200);
  assert.deepEqual(secondLink.body, { linked: 1 });
  assert.equal(guestStore.users.get("user_verified")?.totalDonated, 1);
  assert.equal(guestStore.histories.size, 1);
});
