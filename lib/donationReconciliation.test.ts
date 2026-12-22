import assert from "node:assert/strict";
import test from "node:test";
import {
  ANONYMOUS_USER_ID,
  LINK_OPS_PER_DONATION,
  LINK_TRAILING_OPS,
  MAX_LEDGER_OPERATIONS,
  donationMatchesAnonymousEmail,
  donationStatusForCheckout,
  getInvoiceSubscriptionId,
  handleDonationWebhookEvent,
  linkDonationsFromRequest,
  maxItemsPerLedgerChunk,
  nextDonationStatus,
  planCheckoutSession,
  type DonationLedger,
  type DonationPatch,
  type DonationRecord,
  type DonationTransaction,
  type PaymentHistoryRecord,
  type UserDonationState,
  type UserMerge,
} from "./donationReconciliation";

class MemoryLedger implements DonationLedger {
  donations = new Map<string, DonationRecord>();
  histories = new Map<string, PaymentHistoryRecord>();
  users = new Map<string, UserDonationState>();
  chunkOperationCounts: number[] = [];

  seedDonation(record: DonationRecord) {
    this.donations.set(record.id, { ...record });
  }

  seedHistory(userId: string, donationId: string, record: PaymentHistoryRecord) {
    this.histories.set(historyKey(userId, donationId), { ...record });
  }

  seedUser(userId: string, user: UserDonationState) {
    this.users.set(userId, { ...user });
  }

  async getDonation(id: string) {
    const donation = this.donations.get(id);
    return donation ? { ...donation } : null;
  }

  async findAnonymousDonations(emailLower: string, exactEmails: readonly string[]) {
    return [...this.donations.values()]
      .filter((donation) => donationMatchesAnonymousEmail(donation, emailLower, exactEmails))
      .map((donation) => ({ ...donation }));
  }

  async findDonationsByPaymentIntent(paymentIntentId: string) {
    return [...this.donations.values()]
      .filter((donation) => donation.stripePaymentIntentId === paymentIntentId)
      .map((donation) => ({ ...donation }));
  }

  async findMonthlyDonationByCustomer(customerId: string) {
    const match = [...this.donations.values()].find(
      (donation) => donation.stripeCustomerId === customerId && donation.donationType === "monthly",
    );
    return match ? { ...match } : null;
  }

  async mergeDonation(id: string, patch: DonationPatch) {
    const base = this.donations.get(id) ?? { id, amount: 0 };
    this.donations.set(id, { ...base, ...patch, id });
  }

  async runTransaction<T>(fn: (tx: DonationTransaction) => Promise<T>): Promise<T> {
    const tx = new MemoryTransaction(this);
    const result = await fn(tx);
    tx.commit();
    this.chunkOperationCounts.push(tx.operationCount);
    return result;
  }
}

class MemoryTransaction implements DonationTransaction {
  operationCount = 0;
  private writing = false;
  private donationPatches = new Map<string, DonationPatch>();
  private historyPatches = new Map<string, PaymentHistoryRecord>();
  private userPatches = new Map<string, UserDonationState>();

  constructor(private readonly store: MemoryLedger) {}

  async getDonation(id: string) {
    this.noteRead();
    const donation = this.store.donations.get(id);
    return donation ? { ...donation } : null;
  }

  async getPaymentHistory(userId: string, donationId: string) {
    this.noteRead();
    const history = this.store.histories.get(historyKey(userId, donationId));
    return history ? { ...history } : null;
  }

  async getUser(userId: string) {
    this.noteRead();
    const user = this.store.users.get(userId);
    return user ? { ...user } : null;
  }

  mergeDonation(id: string, patch: DonationPatch) {
    this.noteWrite();
    this.donationPatches.set(id, { ...this.donationPatches.get(id), ...patch });
  }

  writePaymentHistory(userId: string, donationId: string, record: PaymentHistoryRecord) {
    this.noteWrite();
    this.historyPatches.set(historyKey(userId, donationId), { ...record });
  }

  mergeUser(userId: string, patch: UserMerge) {
    this.noteWrite();
    const current = this.userPatches.get(userId) ?? this.store.users.get(userId) ?? { totalDonated: 0 };
    const next: UserDonationState = {
      totalDonated: current.totalDonated,
      lastDonationDate: current.lastDonationDate ?? null,
      stripeCustomerId: current.stripeCustomerId ?? null,
      subscriptionStatus: current.subscriptionStatus ?? null,
    };
    if (typeof patch.totalDonatedDelta === "number") {
      next.totalDonated = Math.round((next.totalDonated + patch.totalDonatedDelta) * 100) / 100;
      if (next.totalDonated < 0) next.totalDonated = 0;
    }
    if (patch.lastDonationDate) next.lastDonationDate = patch.lastDonationDate;
    if (patch.stripeCustomerId) next.stripeCustomerId = patch.stripeCustomerId;
    if (patch.subscriptionStatus) next.subscriptionStatus = patch.subscriptionStatus;
    this.userPatches.set(userId, next);
  }

  commit() {
    for (const [id, patch] of this.donationPatches) {
      const base = this.store.donations.get(id) ?? { id, amount: 0 };
      this.store.donations.set(id, { ...base, ...patch, id });
    }
    for (const [key, record] of this.historyPatches) this.store.histories.set(key, record);
    for (const [userId, user] of this.userPatches) this.store.users.set(userId, user);
  }

  private noteRead() {
    if (this.writing) throw new Error("Donation transaction read started after a write");
    this.operationCount += 1;
  }

  private noteWrite() {
    this.writing = true;
    this.operationCount += 1;
  }
}

function historyKey(userId: string, donationId: string) {
  return `${userId}::${donationId}`;
}

function userNotFound(code: "code" | "errorInfo" = "code") {
  const err = new Error("user not found") as Error & { code?: string; errorInfo?: { code: string } };
  if (code === "code") err.code = "auth/user-not-found";
  else err.errorInfo = { code: "auth/user-not-found" };
  return err;
}

test("plans ledger chunks under the 450 operation budget", () => {
  const size = maxItemsPerLedgerChunk(LINK_OPS_PER_DONATION, LINK_TRAILING_OPS);
  assert.equal(size, 112);
  assert.ok(size * LINK_OPS_PER_DONATION + LINK_TRAILING_OPS <= MAX_LEDGER_OPERATIONS);
  assert.ok((size + 1) * LINK_OPS_PER_DONATION + LINK_TRAILING_OPS > MAX_LEDGER_OPERATIONS);
  assert.equal(donationStatusForCheckout("paid"), "paid");
  assert.equal(donationStatusForCheckout("unpaid"), "pending");
  assert.equal(nextDonationStatus("refunded", "paid"), "refunded");
  assert.equal(nextDonationStatus("paid", "failed"), "paid");
  assert.equal(nextDonationStatus("pending", "failed"), "failed");
});

test("reads the Clover subscription id before the legacy invoice subscription field", () => {
  assert.equal(
    getInvoiceSubscriptionId({
      parent: { subscription_details: { subscription: "sub_parent" } },
      subscription: "sub_legacy",
    }),
    "sub_parent",
  );
  assert.equal(
    getInvoiceSubscriptionId({
      parent: { subscription_details: { subscription: { id: "sub_obj" } } },
    }),
    "sub_obj",
  );
  assert.equal(getInvoiceSubscriptionId({ subscription: "sub_legacy" }), "sub_legacy");
  assert.equal(getInvoiceSubscriptionId({ subscription: { id: "sub_old_obj" } }), "sub_old_obj");
  assert.equal(getInvoiceSubscriptionId({}), null);
});

test("rejects missing and invalid donation link tokens and ignores body spoofing", async () => {
  const ledger = new MemoryLedger();
  ledger.seedDonation({
    id: "don_spoof",
    amount: 1,
    status: "paid",
    userId: ANONYMOUS_USER_ID,
    email: "attacker@example.com",
    emailLower: "attacker@example.com",
  });
  const body = { userId: "attacker", userEmail: "attacker@example.com" };

  const missing = await linkDonationsFromRequest({
    authorization: null,
    body,
    verifyIdToken: async () => {
      throw new Error("should not be called");
    },
    ledger,
  });
  const emptyBearer = await linkDonationsFromRequest({
    authorization: "Bearer",
    body,
    verifyIdToken: async () => {
      throw new Error("should not be called");
    },
    ledger,
  });
  const wrongScheme = await linkDonationsFromRequest({
    authorization: "Token abc",
    body,
    verifyIdToken: async () => {
      throw new Error("should not be called");
    },
    ledger,
  });
  const invalid = await linkDonationsFromRequest({
    authorization: "Bearer stolen",
    body,
    verifyIdToken: async () => {
      throw Object.assign(new Error("bad token"), { code: "auth/argument-error" });
    },
    ledger,
  });

  assert.equal(missing.status, 401);
  assert.deepEqual(missing.body, { error: "Missing authorization token" });
  assert.equal(emptyBearer.status, 401);
  assert.equal(wrongScheme.status, 401);
  assert.equal(invalid.status, 401);
  assert.deepEqual(invalid.body, { error: "Invalid authorization token" });
  assert.equal(ledger.donations.get("don_spoof")?.userId, ANONYMOUS_USER_ID);
  assert.equal(ledger.users.size, 0);
  assert.equal(ledger.chunkOperationCounts.length, 0);
  assert.equal(missing.creditedAmount, 0);
  assert.equal(invalid.creditedAmount, 0);
});

test("matches anonymous donations by emailLower and by exact or lowercased email", async () => {
  const ledger = new MemoryLedger();
  ledger.seedDonation({
    id: "by_lower",
    amount: 1,
    status: "paid",
    userId: ANONYMOUS_USER_ID,
    email: "Donor@Example.com",
    emailLower: "donor@example.com",
  });
  ledger.seedDonation({
    id: "by_exact",
    amount: 2,
    status: "paid",
    userId: ANONYMOUS_USER_ID,
    email: "Donor@Example.com",
  });
  ledger.seedDonation({
    id: "by_lower_exact",
    amount: 4,
    status: "paid",
    userId: ANONYMOUS_USER_ID,
    email: "donor@example.com",
  });
  ledger.seedDonation({
    id: "someone_else",
    amount: 8,
    status: "paid",
    userId: ANONYMOUS_USER_ID,
    email: "other@example.com",
  });

  const result = await linkDonationsFromRequest({
    authorization: "Bearer good-token",
    body: { userId: "attacker", userEmail: "other@example.com" },
    verifyIdToken: async (token) => {
      assert.equal(token, "good-token");
      return { uid: "real-user", email: "Donor@Example.com" };
    },
    ledger,
  });

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { linked: 3 });
  assert.equal(result.creditedAmount, 7);
  assert.equal(ledger.users.get("real-user")?.totalDonated, 7);
  assert.equal(ledger.users.has("attacker"), false);
  assert.equal(ledger.donations.get("someone_else")?.userId, ANONYMOUS_USER_ID);
  assert.equal(ledger.histories.get(historyKey("real-user", "by_lower"))?.amount, 1);
  assert.equal(ledger.donations.get("by_exact")?.emailLower, "donor@example.com");

  const again = await linkDonationsFromRequest({
    authorization: "Bearer good-token",
    body: { userId: "attacker", userEmail: "Donor@Example.com" },
    verifyIdToken: async () => ({ uid: "real-user", email: "Donor@Example.com" }),
    ledger,
  });
  assert.deepEqual(again.body, { linked: 0 });
  assert.equal(ledger.users.get("real-user")?.totalDonated, 7);
});

test("does not credit pending donations and does not credit a history row twice", async () => {
  const ledger = new MemoryLedger();
  ledger.seedDonation({
    id: "pending_ach",
    amount: 9,
    status: "pending",
    userId: ANONYMOUS_USER_ID,
    email: "donor@example.com",
    emailLower: "donor@example.com",
  });
  ledger.seedDonation({
    id: "already_credited",
    amount: 5,
    status: "paid",
    userId: ANONYMOUS_USER_ID,
    email: "donor@example.com",
    emailLower: "donor@example.com",
  });
  ledger.seedHistory("real-user", "already_credited", {
    amount: 5,
    date: new Date("2026-01-01T00:00:00.000Z"),
    type: "one-time",
    stripePaymentId: "pi_old",
  });
  ledger.seedUser("real-user", { totalDonated: 5 });

  const result = await linkDonationsFromRequest({
    authorization: "Bearer good-token",
    body: { userId: "attacker" },
    verifyIdToken: async () => ({ uid: "real-user", email: "donor@example.com" }),
    ledger,
  });

  assert.deepEqual(result.body, { linked: 2 });
  assert.equal(result.creditedAmount, 0);
  assert.equal(ledger.users.get("real-user")?.totalDonated, 5);
  assert.equal(ledger.donations.get("pending_ach")?.userId, "real-user");
  assert.equal(ledger.histories.has(historyKey("real-user", "pending_ach")), false);
  assert.equal(ledger.histories.get(historyKey("real-user", "already_credited"))?.amount, 5);
});

test("chunks reconciliation writes so no transaction exceeds 450 operations", async () => {
  const ledger = new MemoryLedger();
  for (let index = 0; index < 300; index += 1) {
    ledger.seedDonation({
      id: `don_${index}`,
      amount: 1,
      status: "paid",
      userId: ANONYMOUS_USER_ID,
      email: "donor@example.com",
      emailLower: "donor@example.com",
      ...(index === 0 ? { stripeCustomerId: "cus_chunk" } : {}),
    });
  }

  const result = await linkDonationsFromRequest({
    authorization: "Bearer good-token",
    body: { userId: "attacker", userEmail: "attacker@example.com" },
    verifyIdToken: async () => ({ uid: "donor-user", email: "donor@example.com" }),
    ledger,
  });

  assert.deepEqual(result.body, { linked: 300 });
  assert.equal(result.creditedAmount, 300);
  assert.deepEqual(ledger.chunkOperationCounts, [449, 449, 305]);
  for (const count of ledger.chunkOperationCounts) {
    assert.ok(count <= MAX_LEDGER_OPERATIONS);
  }
  assert.equal(ledger.users.get("donor-user")?.totalDonated, 300);
  assert.equal(ledger.users.get("donor-user")?.stripeCustomerId, "cus_chunk");
  assert.equal(ledger.histories.size, 300);
  assert.equal(ledger.users.has("attacker"), false);

  const counts = [...ledger.chunkOperationCounts];
  const again = await linkDonationsFromRequest({
    authorization: "Bearer good-token",
    body: { userId: "attacker" },
    verifyIdToken: async () => ({ uid: "donor-user", email: "donor@example.com" }),
    ledger,
  });
  assert.deepEqual(again.body, { linked: 0 });
  assert.equal(again.creditedAmount, 0);
  assert.equal(ledger.users.get("donor-user")?.totalDonated, 300);
  assert.deepEqual(ledger.chunkOperationCounts, counts);
});

test("auto links a one dollar guest checkout by email and ignores webhook retries", async () => {
  const ledger = new MemoryLedger();
  const lookups: string[] = [];
  const session = {
    id: "cs_one",
    amount_total: 100,
    currency: "usd",
    payment_status: "paid",
    customer: "cus_one",
    customer_details: { email: "Donor@Example.com", name: "Donor Name", phone: "+15551212" },
    payment_intent: "pi_one",
    metadata: { donationType: "one-time" },
  };
  const deps = {
    ledger,
    lookupUserByEmail: async (email: string) => {
      lookups.push(email);
      throw userNotFound();
    },
  };

  const first = await handleDonationWebhookEvent(
    { type: "checkout.session.completed", data: { object: session } },
    deps,
  );
  await handleDonationWebhookEvent(
    { type: "checkout.session.completed", data: { object: session } },
    deps,
  );

  assert.deepEqual(lookups, ["donor@example.com", "donor@example.com"]);
  assert.equal(first.contact?.email, "Donor@Example.com");
  const stored = ledger.donations.get("cs_one");
  assert.equal(stored?.userId, ANONYMOUS_USER_ID);
  assert.equal(stored?.email, "Donor@Example.com");
  assert.equal(stored?.emailLower, "donor@example.com");
  assert.equal(stored?.status, "paid");
  assert.equal(stored?.amount, 1);
  assert.equal(stored?.stripePaymentIntentId, "pi_one");
  assert.equal(ledger.users.size, 0);

  const linked = await linkDonationsFromRequest({
    authorization: "Bearer good-token",
    body: { userId: "attacker", userEmail: "attacker@example.com" },
    verifyIdToken: async () => ({ uid: "user_1", email: "donor@example.com" }),
    ledger,
  });
  assert.equal(linked.creditedAmount, 1);
  assert.equal(ledger.users.get("user_1")?.totalDonated, 1);
  assert.equal(ledger.users.get("user_1")?.stripeCustomerId, "cus_one");
  assert.equal(ledger.histories.get(historyKey("user_1", "cs_one"))?.amount, 1);
  assert.equal(ledger.users.has("attacker"), false);

  await linkDonationsFromRequest({
    authorization: "Bearer good-token",
    body: {},
    verifyIdToken: async () => ({ uid: "user_1", email: "donor@example.com" }),
    ledger,
  });
  await handleDonationWebhookEvent(
    { type: "checkout.session.completed", data: { object: session } },
    deps,
  );
  assert.equal(ledger.users.get("user_1")?.totalDonated, 1);
});

test("links a guest checkout immediately when Firebase already has that email", async () => {
  const ledger = new MemoryLedger();
  const session = {
    id: "cs_known",
    amount_total: 500,
    payment_status: "paid",
    customer_details: { email: "known@example.com" },
    payment_intent: "pi_known",
    metadata: {},
  };

  await handleDonationWebhookEvent(
    { type: "checkout.session.completed", data: { object: session } },
    {
      ledger,
      lookupUserByEmail: async () => ({ uid: "known_user" }),
    },
  );
  await handleDonationWebhookEvent(
    { type: "checkout.session.completed", data: { object: session } },
    {
      ledger,
      lookupUserByEmail: async () => ({ uid: "known_user" }),
    },
  );

  assert.equal(ledger.donations.get("cs_known")?.userId, "known_user");
  assert.equal(ledger.donations.get("cs_known")?.emailLower, "known@example.com");
  assert.equal(ledger.users.get("known_user")?.totalDonated, 5);
  assert.equal(ledger.histories.size, 1);
});

test("leaves an unpaid ACH checkout pending, then credits or fails it once", async () => {
  const successLedger = new MemoryLedger();
  const session = {
    id: "cs_ach",
    amount_total: 2500,
    currency: "usd",
    payment_status: "unpaid",
    customer: "cus_ach",
    customer_details: { email: "ach@example.com", name: "Ach Donor" },
    payment_intent: "pi_ach",
    metadata: { firebaseUserId: "user_ach", donationType: "one-time" },
  };

  const pending = await handleDonationWebhookEvent(
    { type: "checkout.session.completed", data: { object: session } },
    { ledger: successLedger, lookupUserByEmail: async () => { throw new Error("unused"); } },
  );
  assert.equal(pending.contact?.email, "ach@example.com");
  assert.equal(successLedger.donations.get("cs_ach")?.status, "pending");
  assert.equal(successLedger.donations.get("cs_ach")?.userId, "user_ach");
  assert.equal(successLedger.users.size, 0);
  assert.equal(successLedger.histories.size, 0);

  await handleDonationWebhookEvent(
    {
      type: "checkout.session.async_payment_succeeded",
      data: { object: { ...session, payment_status: "paid" } },
    },
    { ledger: successLedger, lookupUserByEmail: async () => { throw new Error("unused"); } },
  );
  await handleDonationWebhookEvent(
    {
      type: "checkout.session.async_payment_succeeded",
      data: { object: { ...session, payment_status: "paid" } },
    },
    { ledger: successLedger, lookupUserByEmail: async () => { throw new Error("unused"); } },
  );
  assert.equal(successLedger.donations.get("cs_ach")?.status, "paid");
  assert.equal(successLedger.users.get("user_ach")?.totalDonated, 25);
  assert.equal(successLedger.histories.get(historyKey("user_ach", "cs_ach"))?.amount, 25);

  const failedLedger = new MemoryLedger();
  await handleDonationWebhookEvent(
    { type: "checkout.session.completed", data: { object: session } },
    { ledger: failedLedger, lookupUserByEmail: async () => { throw new Error("unused"); } },
  );
  const failed = await handleDonationWebhookEvent(
    { type: "checkout.session.async_payment_failed", data: { object: session } },
    { ledger: failedLedger, lookupUserByEmail: async () => { throw new Error("unused"); } },
  );
  assert.equal(failed.contact, undefined);
  assert.equal(failedLedger.donations.get("cs_ach")?.status, "failed");
  assert.equal(failedLedger.users.size, 0);
  assert.equal(failedLedger.histories.size, 0);
});

test("records refunds once and does not let a checkout retry add the amount back", async () => {
  const ledger = new MemoryLedger();
  const session = {
    id: "cs_refund",
    amount_total: 1000,
    payment_status: "paid",
    customer: "cus_refund",
    customer_details: { email: "refund@example.com" },
    payment_intent: "pi_refund",
    metadata: { firebaseUserId: "user_refund", donationType: "one-time" },
  };
  const deps = {
    ledger,
    lookupUserByEmail: async () => { throw new Error("unused"); },
  };

  await handleDonationWebhookEvent({ type: "checkout.session.completed", data: { object: session } }, deps);
  assert.equal(ledger.users.get("user_refund")?.totalDonated, 10);

  await handleDonationWebhookEvent(
    {
      type: "charge.refunded",
      data: { object: { id: "ch_1", amount_refunded: 400, refunded: false, payment_intent: "pi_refund" } },
    },
    deps,
  );
  assert.equal(ledger.users.get("user_refund")?.totalDonated, 6);
  assert.equal(ledger.donations.get("cs_refund")?.status, "partially_refunded");
  assert.equal(ledger.donations.get("cs_refund")?.refundedAmount, 4);
  assert.equal(ledger.histories.get(historyKey("user_refund", "cs_refund"))?.amount, 6);

  const fullRefund = {
    id: "ch_1",
    amount_refunded: 1000,
    refunded: true,
    payment_intent: "pi_refund",
  };
  await handleDonationWebhookEvent({ type: "charge.refunded", data: { object: fullRefund } }, deps);
  await handleDonationWebhookEvent({ type: "charge.refunded", data: { object: fullRefund } }, deps);
  await handleDonationWebhookEvent({ type: "checkout.session.completed", data: { object: session } }, deps);

  assert.equal(ledger.users.get("user_refund")?.totalDonated, 0);
  assert.equal(ledger.donations.get("cs_refund")?.status, "refunded");
  assert.equal(ledger.donations.get("cs_refund")?.refundedAmount, 10);
  assert.equal(ledger.histories.has(historyKey("user_refund", "cs_refund")), true);
});

test("records a refund on a guest donation without creating a user balance", async () => {
  const ledger = new MemoryLedger();
  const session = {
    id: "cs_guest_refund",
    amount_total: 1000,
    payment_status: "paid",
    customer_details: { email: "guest@example.com" },
    payment_intent: "pi_guest_refund",
    metadata: { donationType: "one-time" },
  };
  await handleDonationWebhookEvent(
    { type: "checkout.session.completed", data: { object: session } },
    { ledger, lookupUserByEmail: async () => { throw userNotFound("errorInfo"); } },
  );
  await handleDonationWebhookEvent(
    {
      type: "charge.refunded",
      data: { object: { amount_refunded: 1000, refunded: true, payment_intent: "pi_guest_refund" } },
    },
    { ledger, lookupUserByEmail: async () => { throw new Error("unused"); } },
  );

  assert.equal(ledger.donations.get("cs_guest_refund")?.status, "refunded");
  assert.equal(ledger.donations.get("cs_guest_refund")?.userId, ANONYMOUS_USER_ID);
  assert.equal(ledger.users.size, 0);
});

test("credits a Clover renewal from invoice.parent.subscription_details and ignores retries", async () => {
  const ledger = new MemoryLedger();
  let subscriptionReads = 0;
  const invoice = {
    id: "in_clover",
    amount_paid: 2500,
    currency: "usd",
    billing_reason: "subscription_cycle",
    customer: "cus_9",
    customer_email: "Donor@Example.com",
    customer_name: "Donor Name",
    subscription: "sub_legacy",
    parent: {
      subscription_details: {
        subscription: "sub_clover",
        metadata: { firebaseUserId: "uid_sub" },
      },
    },
  };

  const deps = {
    ledger,
    lookupUserByEmail: async () => { throw new Error("email lookup should not run"); },
    getSubscription: async () => {
      subscriptionReads += 1;
      throw new Error("subscription retrieve should not run");
    },
  };

  const first = await handleDonationWebhookEvent(
    { type: "invoice.payment_succeeded", data: { object: invoice } },
    deps,
  );
  await handleDonationWebhookEvent({ type: "invoice.payment_succeeded", data: { object: invoice } }, deps);

  assert.equal(subscriptionReads, 0);
  assert.equal(first.contact?.email, "Donor@Example.com");
  assert.equal(ledger.donations.get("in_clover")?.subscriptionId, "sub_clover");
  assert.equal(ledger.donations.get("in_clover")?.emailLower, "donor@example.com");
  assert.equal(ledger.donations.get("in_clover")?.donationType, "monthly-renewal");
  assert.equal(ledger.donations.get("in_clover")?.userId, "uid_sub");
  assert.equal(ledger.users.get("uid_sub")?.totalDonated, 25);
  assert.equal(ledger.users.get("uid_sub")?.subscriptionStatus, "active");
  assert.equal(ledger.histories.get(historyKey("uid_sub", "in_clover"))?.type, "monthly-renewal");
});

test("falls back to the legacy invoice subscription and then customer metadata or email", async () => {
  const legacyLedger = new MemoryLedger();
  await handleDonationWebhookEvent(
    {
      type: "invoice.payment_succeeded",
      data: {
        object: {
          id: "in_legacy",
          amount_paid: 1000,
          billing_reason: "subscription_cycle",
          subscription: "sub_legacy",
          customer: "cus_legacy",
          customer_email: "legacy@example.com",
        },
      },
    },
    {
      ledger: legacyLedger,
      lookupUserByEmail: async (email) => {
        assert.equal(email, "legacy@example.com");
        return { uid: "uid_legacy" };
      },
    },
  );
  assert.equal(legacyLedger.donations.get("in_legacy")?.subscriptionId, "sub_legacy");
  assert.equal(legacyLedger.users.get("uid_legacy")?.totalDonated, 10);

  const customerLedger = new MemoryLedger();
  await handleDonationWebhookEvent(
    {
      type: "invoice.payment_succeeded",
      data: {
        object: {
          id: "in_customer",
          amount_paid: 1500,
          billing_reason: "subscription_cycle",
          customer: "cus_customer",
          parent: { subscription_details: { subscription: { id: "sub_from_customer" } } },
        },
      },
    },
    {
      ledger: customerLedger,
      lookupUserByEmail: async () => { throw new Error("email lookup should not run"); },
      getSubscription: async () => ({ metadata: {}, customer: "cus_customer" }),
      getCustomer: async (customerId) => {
        assert.equal(customerId, "cus_customer");
        return { email: "customer@example.com", metadata: { firebaseUserId: "uid_customer" } };
      },
    },
  );
  assert.equal(customerLedger.donations.get("in_customer")?.subscriptionId, "sub_from_customer");
  assert.equal(customerLedger.users.get("uid_customer")?.totalDonated, 15);

  const subscriptionLedger = new MemoryLedger();
  await handleDonationWebhookEvent(
    {
      type: "invoice.payment_succeeded",
      data: {
        object: {
          id: "in_sub_meta",
          amount_paid: 2000,
          billing_reason: "subscription_cycle",
          customer: "cus_sub",
          parent: { subscription_details: { subscription: "sub_meta" } },
        },
      },
    },
    {
      ledger: subscriptionLedger,
      lookupUserByEmail: async () => { throw new Error("email lookup should not run"); },
      getSubscription: async (subscriptionId) => {
        assert.equal(subscriptionId, "sub_meta");
        return { metadata: { firebaseUserId: "uid_from_sub" }, customer: "cus_sub" };
      },
      getCustomer: async () => { throw new Error("customer retrieve should not run"); },
    },
  );
  assert.equal(subscriptionLedger.users.get("uid_from_sub")?.totalDonated, 20);
});

test("skips the first subscription invoice and stores an anonymous renewal when no user exists", async () => {
  const ledger = new MemoryLedger();
  const createResult = await handleDonationWebhookEvent(
    {
      type: "invoice.payment_succeeded",
      data: {
        object: {
          id: "in_create",
          amount_paid: 5000,
          billing_reason: "subscription_create",
          parent: { subscription_details: { subscription: "sub_create", metadata: { firebaseUserId: "uid_create" } } },
        },
      },
    },
    {
      ledger,
      lookupUserByEmail: async () => { throw new Error("should not look up"); },
    },
  );
  assert.equal(createResult.handled, true);
  assert.equal(ledger.donations.size, 0);
  assert.equal(ledger.users.size, 0);

  await handleDonationWebhookEvent(
    {
      type: "invoice.payment_succeeded",
      data: {
        object: {
          id: "in_missing_user",
          amount_paid: 800,
          billing_reason: "subscription_cycle",
          subscription: "sub_missing",
          customer_email: "missing@example.com",
        },
      },
    },
    {
      ledger,
      lookupUserByEmail: async () => { throw userNotFound("errorInfo"); },
    },
  );
  assert.equal(ledger.donations.get("in_missing_user")?.userId, ANONYMOUS_USER_ID);
  assert.equal(ledger.donations.get("in_missing_user")?.emailLower, "missing@example.com");
  assert.equal(ledger.users.size, 0);
});

test("rethrows unexpected auth lookup failures and ignores unrelated events", async () => {
  const ledger = new MemoryLedger();
  await assert.rejects(
    () => handleDonationWebhookEvent(
      {
        type: "checkout.session.completed",
        data: {
          object: {
            id: "cs_boom",
            amount_total: 100,
            payment_status: "paid",
            customer_details: { email: "boom@example.com" },
          },
        },
      },
      { ledger, lookupUserByEmail: async () => { throw new Error("auth unavailable"); } },
    ),
    /auth unavailable/,
  );
  const ignored = await handleDonationWebhookEvent(
    { type: "charge.succeeded", data: { object: { id: "ch_other" } } },
    { ledger, lookupUserByEmail: async () => { throw new Error("unused"); } },
  );
  assert.equal(ignored.handled, false);
  assert.equal(ledger.donations.size, 0);
});

test("marks a monthly donation canceled from the subscription customer", async () => {
  const ledger = new MemoryLedger();
  ledger.seedDonation({
    id: "don_monthly",
    amount: 10,
    status: "paid",
    userId: "user_monthly",
    donationType: "monthly",
    stripeCustomerId: "cus_monthly",
  });
  await handleDonationWebhookEvent(
    {
      type: "customer.subscription.deleted",
      data: { object: { status: "canceled", customer: { id: "cus_monthly" } } },
    },
    { ledger, lookupUserByEmail: async () => { throw new Error("unused"); } },
  );
  assert.equal(ledger.donations.get("don_monthly")?.subscriptionStatus, "canceled");
  assert.ok(ledger.donations.get("don_monthly")?.canceledAt instanceof Date);
});

test("ignores a spoofed checkout user id and creates a customer for one time payments", async () => {
  let loadedUser: string | null = null;
  const guest = await planCheckoutSession({
    authorization: null,
    body: { amount: 1, donationType: "one-time", userId: "attacker", userEmail: "guest@example.com" },
    origin: "https://alef.example",
    verifyIdToken: async () => { throw new Error("should not be called"); },
    loadStripeCustomerId: async (userId) => {
      loadedUser = userId;
      return "cus_ignored";
    },
  });
  assert.equal(guest.status, 200);
  assert.equal(loadedUser, null);
  assert.equal(guest.params?.mode, "payment");
  assert.equal(guest.params?.customer_creation, "always");
  assert.equal(guest.params?.customer_email, "guest@example.com");
  assert.equal(guest.params?.client_reference_id, undefined);
  assert.equal(guest.params?.metadata.firebaseUserId, undefined);
  assert.equal(guest.params?.metadata.donationType, "one-time");
  assert.equal(guest.params?.line_items[0].price_data.unit_amount, 100);
  assert.equal(guest.params?.line_items[0].price_data.product_data.name, "One-Time Donation to ALEF");
  assert.equal("payment_method_types" in (guest.params ?? {}), false);
  assert.match(guest.params?.success_url ?? "", /\/donate\/success\?session_id=\{CHECKOUT_SESSION_ID\}$/);

  const signedIn = await planCheckoutSession({
    authorization: "Bearer good-token",
    body: { amount: 25, donationType: "one-time", userId: "attacker", userEmail: "attacker@example.com" },
    origin: "https://alef.example",
    verifyIdToken: async (token) => {
      assert.equal(token, "good-token");
      return { uid: "real-user", email: "Real@Example.com" };
    },
    loadStripeCustomerId: async (userId) => {
      assert.equal(userId, "real-user");
      return null;
    },
  });
  assert.equal(signedIn.params?.client_reference_id, "real-user");
  assert.equal(signedIn.params?.metadata.firebaseUserId, "real-user");
  assert.equal(signedIn.params?.customer_email, "Real@Example.com");
  assert.equal(signedIn.params?.customer_creation, "always");
  assert.equal(signedIn.params?.customer, undefined);

  const existingCustomer = await planCheckoutSession({
    authorization: "Bearer good-token",
    body: { amount: 25, donationType: "monthly", userId: "attacker" },
    origin: "https://alef.example",
    verifyIdToken: async () => ({ uid: "real-user", email: "real@example.com" }),
    loadStripeCustomerId: async () => "cus_real",
  });
  assert.equal(existingCustomer.params?.mode, "subscription");
  assert.equal(existingCustomer.params?.customer, "cus_real");
  assert.equal(existingCustomer.params?.customer_email, undefined);
  assert.equal(existingCustomer.params?.customer_creation, undefined);
  assert.equal(existingCustomer.params?.client_reference_id, "real-user");
  assert.equal(existingCustomer.params?.subscription_data?.metadata.firebaseUserId, "real-user");
  assert.equal(existingCustomer.params?.subscription_data?.metadata.donationType, "monthly");
  assert.equal(existingCustomer.params?.line_items[0].price_data.recurring?.interval, "month");
  assert.equal(existingCustomer.params?.line_items[0].price_data.product_data.name, "Monthly Donation to ALEF");

  const invalid = await planCheckoutSession({
    authorization: "Bearer bad-token",
    body: { amount: 5, donationType: "one-time", userId: "attacker", userEmail: "attacker@example.com" },
    origin: "https://alef.example",
    verifyIdToken: async () => { throw new Error("bad token"); },
    loadStripeCustomerId: async () => { throw new Error("should not load a user"); },
  });
  assert.equal(invalid.status, 401);
  assert.equal(invalid.params, undefined);

  const tooSmall = await planCheckoutSession({
    authorization: null,
    body: { amount: 0.5, donationType: "sponsor" },
    origin: "https://alef.example",
    verifyIdToken: async () => { throw new Error("unused"); },
    loadStripeCustomerId: async () => null,
  });
  assert.equal(tooSmall.status, 400);
  assert.equal(tooSmall.error, "Minimum donation amount is $1.");
});
