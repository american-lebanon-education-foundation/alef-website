// Donation crediting shared by checkout, Stripe webhooks, and profile reconciliation.
// Identity comes from a verified Firebase token or from Stripe plus Firebase Auth.
// Request body user ids are never trusted. Crediting is idempotent.

export const ANONYMOUS_USER_ID = "anonymous";

/** Stay under Firestore's 500 operation transaction limit. */
export const MAX_LEDGER_OPERATIONS = 450;

/** get donation, get payment history, merge donation, write payment history. */
export const LINK_OPS_PER_DONATION = 4;

/** One user document write after the per donation work in a chunk. */
export const LINK_TRAILING_OPS = 1;

export type DonationRecord = {
  id: string;
  amount: number;
  currency?: string | null;
  status?: string | null;
  date?: Date | null;
  donationType?: string | null;
  userId?: string | null;
  email?: string | null;
  emailLower?: string | null;
  stripeCustomerId?: string | null;
  stripeSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  stripeInvoiceId?: string | null;
  subscriptionId?: string | null;
  refundedAmount?: number | null;
  balanceApplied?: number | null;
  creditedUserId?: string | null;
  subscriptionStatus?: string | null;
  canceledAt?: Date | null;
};

export type DonationPatch = Partial<Omit<DonationRecord, "id">>;

export type PaymentHistoryRecord = {
  amount: number;
  grossAmount?: number;
  refundedAmount?: number;
  date: Date;
  type: string;
  stripePaymentId: string;
};

export type UserDonationState = {
  totalDonated: number;
  lastDonationDate?: Date | null;
  stripeCustomerId?: string | null;
  subscriptionStatus?: string | null;
};

export type UserMerge = {
  totalDonatedDelta?: number;
  lastDonationDate?: Date | null;
  stripeCustomerId?: string | null;
  subscriptionStatus?: string | null;
};

export interface DonationTransaction {
  getDonation(id: string): Promise<DonationRecord | null>;
  getPaymentHistory(userId: string, donationId: string): Promise<PaymentHistoryRecord | null>;
  getUser(userId: string): Promise<UserDonationState | null>;
  mergeDonation(id: string, patch: DonationPatch): void;
  writePaymentHistory(userId: string, donationId: string, record: PaymentHistoryRecord): void;
  mergeUser(userId: string, patch: UserMerge): void;
}

export interface DonationLedger {
  getDonation(id: string): Promise<DonationRecord | null>;
  findAnonymousDonations(emailLower: string, exactEmails: readonly string[]): Promise<DonationRecord[]>;
  findDonationsByPaymentIntent(paymentIntentId: string): Promise<DonationRecord[]>;
  findMonthlyDonationByCustomer(customerId: string): Promise<DonationRecord | null>;
  mergeDonation(id: string, patch: DonationPatch): Promise<void>;
  runTransaction<T>(fn: (tx: DonationTransaction) => Promise<T>): Promise<T>;
}

export type VerifiedToken = { uid: string; email?: string | null };

export type WebhookContact = {
  email?: string | null;
  name?: string | null;
  phone?: string | null;
};

export type WebhookHandleResult = {
  handled: boolean;
  contact?: WebhookContact;
};

export type DonationWebhookDeps = {
  ledger: DonationLedger;
  lookupUserByEmail: (email: string) => Promise<{ uid: string }>;
  getSubscription?: (subscriptionId: string) => Promise<{
    metadata?: Record<string, string> | null;
    customer?: string | null;
  } | null>;
  getCustomer?: (customerId: string) => Promise<{
    email?: string | null;
    metadata?: Record<string, string> | null;
  } | null>;
  now?: Date;
};

type CheckoutLineItem = {
  price_data: {
    currency: "usd";
    product_data: { name: string };
    unit_amount: number;
    recurring?: { interval: "month" };
  };
  quantity: 1;
};

export type CheckoutSessionCreateParams = {
  mode: "payment" | "subscription";
  line_items: CheckoutLineItem[];
  success_url: string;
  cancel_url: string;
  metadata: Record<string, string>;
  client_reference_id?: string;
  customer?: string;
  customer_email?: string;
  customer_creation?: "always";
  subscription_data?: { metadata: Record<string, string> };
};

export function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * 100) / 100;
}

export function centsToDollars(cents: number): number {
  if (!Number.isFinite(cents)) return 0;
  return roundMoney(cents / 100);
}

export function maxItemsPerLedgerChunk(
  opsPerItem: number,
  trailingOps: number,
  maxOps = MAX_LEDGER_OPERATIONS,
): number {
  if (opsPerItem < 1) throw new Error("opsPerItem must be positive");
  if (trailingOps < 0) throw new Error("trailingOps cannot be negative");
  if (trailingOps >= maxOps) throw new Error("trailing operations exceed the ledger operation budget");
  const size = Math.floor((maxOps - trailingOps) / opsPerItem);
  if (size < 1) throw new Error("ledger operation budget cannot fit one donation");
  return size;
}

export function chunkList<T>(items: readonly T[], size: number): T[][] {
  if (size < 1) throw new Error("Chunk size must be positive");
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

export function extractBearerToken(authorization: string | null | undefined): string | null {
  if (!authorization) return null;
  const match = /^Bearer\s+(\S+)\s*$/i.exec(authorization.trim());
  return match?.[1] ?? null;
}

export function emailLookupVariants(email: string | null | undefined): {
  emailLower: string;
  exactEmails: string[];
} {
  const original = (email ?? "").trim();
  const emailLower = original.toLowerCase();
  const exactEmails: string[] = [];
  if (original) exactEmails.push(original);
  if (emailLower && emailLower !== original) exactEmails.push(emailLower);
  return { emailLower, exactEmails };
}

export function donationMatchesAnonymousEmail(
  donation: Pick<DonationRecord, "userId" | "email" | "emailLower">,
  emailLower: string,
  exactEmails: readonly string[],
): boolean {
  if (donation.userId !== ANONYMOUS_USER_ID) return false;
  if (emailLower && donation.emailLower === emailLower) return true;
  if (donation.email && exactEmails.includes(donation.email)) return true;
  return false;
}

export function isCreditableDonationStatus(status: string | null | undefined): boolean {
  if (!status) return true;
  return status === "paid" || status === "partially_refunded";
}

export function donationStatusForCheckout(paymentStatus: string | null | undefined): string {
  if (paymentStatus === "paid") return "paid";
  if (paymentStatus === "unpaid") return "pending";
  return paymentStatus || "pending";
}

export function nextDonationStatus(current: string | null | undefined, incoming: string): string {
  if (!current) return incoming;
  if (current === "refunded") return "refunded";
  if (current === "partially_refunded") {
    return incoming === "refunded" ? "refunded" : "partially_refunded";
  }
  if (current === "paid" && (incoming === "failed" || incoming === "pending")) return "paid";
  if (current === "failed" && incoming === "pending") return "failed";
  return incoming;
}

export function idFromStripeField(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (value && typeof value === "object" && "id" in value) {
    const id = (value as { id?: unknown }).id;
    if (typeof id === "string" && id.trim()) return id.trim();
  }
  return null;
}

export function getInvoiceSubscriptionId(invoice: unknown): string | null {
  const record = asRecord(invoice);
  if (!record) return null;
  const parent = asRecord(record.parent);
  const details = asRecord(parent?.subscription_details);
  const fromParent = idFromStripeField(details?.subscription);
  if (fromParent) return fromParent;
  return idFromStripeField(record.subscription);
}

export function isUserNotFound(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as { code?: unknown }).code;
  if (code === "auth/user-not-found") return true;
  const errorInfo = (err as { errorInfo?: { code?: unknown } }).errorInfo;
  return errorInfo?.code === "auth/user-not-found";
}

export async function lookupFirebaseUserByEmail(
  email: string | null | undefined,
  getUserByEmail: (email: string) => Promise<{ uid: string }>,
): Promise<string | null> {
  const emailLower = (email ?? "").trim().toLowerCase();
  if (!emailLower) return null;
  try {
    const user = await getUserByEmail(emailLower);
    const uid = user.uid?.trim();
    return uid || null;
  } catch (err) {
    if (isUserNotFound(err)) return null;
    throw err;
  }
}

export function validateDonationAmount(
  amount: unknown,
): { ok: true; amount: number } | { ok: false; error: string } {
  const value = typeof amount === "number" ? amount : typeof amount === "string" ? Number(amount) : Number.NaN;
  if (!Number.isFinite(value) || value < 1) {
    return { ok: false, error: "Minimum donation amount is $1." };
  }
  return { ok: true, amount: value };
}

export function donationProductName(donationType: string): string {
  if (donationType === "sponsor") return "Sponsorship Contribution to ALEF";
  if (donationType === "monthly") return "Monthly Donation to ALEF";
  return "One-Time Donation to ALEF";
}

export function buildCheckoutSessionCreateParams(input: {
  amountDollars: number;
  donationType: string;
  origin: string;
  firebaseUserId: string | null;
  customerEmail: string | null;
  stripeCustomerId: string | null;
}): CheckoutSessionCreateParams {
  const isSubscription = input.donationType === "monthly";
  const metadata: Record<string, string> = { donationType: input.donationType };
  if (input.firebaseUserId) metadata.firebaseUserId = input.firebaseUserId;

  const params: CheckoutSessionCreateParams = {
    mode: isSubscription ? "subscription" : "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: { name: donationProductName(input.donationType) },
          unit_amount: Math.round(input.amountDollars * 100),
          ...(isSubscription ? { recurring: { interval: "month" as const } } : {}),
        },
        quantity: 1,
      },
    ],
    success_url: `${input.origin}/donate/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${input.origin}/donate?canceled=true`,
    metadata,
  };

  if (input.firebaseUserId) params.client_reference_id = input.firebaseUserId;
  if (input.stripeCustomerId) {
    params.customer = input.stripeCustomerId;
  } else if (input.customerEmail) {
    params.customer_email = input.customerEmail;
  }

  // One-time payments should always create a Stripe customer. Subscriptions create one
  // through the subscription, and an existing customer id cannot be combined with this flag.
  if (!isSubscription && !input.stripeCustomerId) {
    params.customer_creation = "always";
  }

  if (isSubscription) {
    params.subscription_data = { metadata: { ...metadata } };
  }

  return params;
}

export async function planCheckoutSession(input: {
  authorization: string | null;
  body: unknown;
  origin: string | null;
  verifyIdToken: (token: string) => Promise<VerifiedToken>;
  loadStripeCustomerId: (userId: string) => Promise<string | null>;
}): Promise<{ status: number; error?: string; params?: CheckoutSessionCreateParams }> {
  const body = asRecord(input.body);
  if (!body) return { status: 400, error: "Invalid request body" };

  // body.userId is intentionally ignored. Only a verified token can set firebaseUserId.
  const amount = validateDonationAmount(body.amount);
  if (!amount.ok) return { status: 400, error: amount.error };
  const donationType = typeof body.donationType === "string" && body.donationType.trim()
    ? body.donationType.trim()
    : "one-time";
  const bodyEmail = typeof body.userEmail === "string" ? body.userEmail.trim() : "";

  const token = extractBearerToken(input.authorization);
  let firebaseUserId: string | null = null;
  let verifiedEmail: string | null = null;
  if (token) {
    try {
      const decoded = await input.verifyIdToken(token);
      const uid = decoded.uid?.trim();
      if (!uid) return { status: 401, error: "Invalid authorization token" };
      firebaseUserId = uid;
      verifiedEmail = decoded.email?.trim() ? decoded.email.trim() : null;
    } catch {
      return { status: 401, error: "Invalid authorization token" };
    }
  }

  let stripeCustomerId: string | null = null;
  if (firebaseUserId) {
    stripeCustomerId = await input.loadStripeCustomerId(firebaseUserId);
  }

  const params = buildCheckoutSessionCreateParams({
    amountDollars: amount.amount,
    donationType,
    origin: input.origin ?? "",
    firebaseUserId,
    customerEmail: verifiedEmail || bodyEmail || null,
    stripeCustomerId,
  });
  return { status: 200, params };
}

export async function linkDonationsFromRequest(input: {
  authorization: string | null;
  body: unknown;
  verifyIdToken: (token: string) => Promise<VerifiedToken>;
  ledger: DonationLedger;
  now?: Date;
}): Promise<{ status: number; body: { linked: number } | { error: string }; creditedAmount: number }> {
  // Identity is taken only from the verified token. Body userId and userEmail cannot grant credit.
  void input.body;
  const verified = await verifyDonorAuthorization(input.authorization, input.verifyIdToken);
  if (!verified.ok) {
    return { status: verified.status, body: { error: verified.error }, creditedAmount: 0 };
  }
  const result = await linkAnonymousDonations({
    ledger: input.ledger,
    userId: verified.donor.uid,
    email: verified.donor.email,
    now: input.now,
  });
  return { status: 200, body: { linked: result.linked }, creditedAmount: result.creditedAmount };
}

export async function linkAnonymousDonations(input: {
  ledger: DonationLedger;
  userId: string;
  email: string;
  now?: Date;
}): Promise<{ linked: number; creditedAmount: number }> {
  const { emailLower, exactEmails } = emailLookupVariants(input.email);
  if (!input.userId || !emailLower) return { linked: 0, creditedAmount: 0 };

  const matches = await input.ledger.findAnonymousDonations(emailLower, exactEmails);
  const unique = dedupeDonations(matches).filter((donation) =>
    donationMatchesAnonymousEmail(donation, emailLower, exactEmails),
  );
  const chunkSize = maxItemsPerLedgerChunk(LINK_OPS_PER_DONATION, LINK_TRAILING_OPS);
  const now = input.now ?? new Date();
  let linked = 0;
  let creditedAmount = 0;

  for (const chunk of chunkList(unique, chunkSize)) {
    const chunkResult = await input.ledger.runTransaction(async (tx) => {
      const rows: Array<{ current: DonationRecord; history: PaymentHistoryRecord | null }> = [];
      for (const donation of chunk) {
        const current = (await tx.getDonation(donation.id)) ?? donation;
        const history = await tx.getPaymentHistory(input.userId, donation.id);
        rows.push({ current, history });
      }

      let chunkLinked = 0;
      let chunkCredited = 0;
      let latest: Date | null = null;
      let stripeCustomerId: string | null = null;
      let activateSubscription = false;
      const donationWrites: Array<{ id: string; patch: DonationPatch }> = [];
      const historyWrites: Array<{ id: string; record: PaymentHistoryRecord }> = [];

      for (const row of rows) {
        const current = row.current;
        if (
          current.userId &&
          current.userId !== ANONYMOUS_USER_ID &&
          current.userId !== input.userId
        ) {
          continue;
        }

        const patch: DonationPatch = { userId: input.userId };
        if (!current.emailLower && current.email && current.email.toLowerCase() === emailLower) {
          patch.emailLower = emailLower;
        }

        if (!row.history && isCreditableDonationStatus(current.status)) {
          const gross = roundMoney(current.amount || 0);
          const net = roundMoney(Math.max(0, gross - (current.refundedAmount ?? 0)));
          const date = current.date ?? now;
          historyWrites.push({
            id: current.id,
            record: {
              amount: net,
              grossAmount: gross,
              refundedAmount: current.refundedAmount ?? 0,
              date,
              type: current.donationType || "one-time",
              stripePaymentId: current.stripePaymentIntentId || current.stripeSessionId || current.id,
            },
          });
          patch.creditedUserId = input.userId;
          patch.balanceApplied = net;
          if (net > 0) {
            chunkCredited = roundMoney(chunkCredited + net);
            if (!latest || date > latest) latest = date;
          }
          if (current.stripeCustomerId) stripeCustomerId = current.stripeCustomerId;
          if (current.donationType && current.donationType !== "one-time") activateSubscription = true;
        }

        donationWrites.push({ id: current.id, patch });
        chunkLinked += 1;
      }

      for (const write of donationWrites) tx.mergeDonation(write.id, write.patch);
      for (const write of historyWrites) tx.writePaymentHistory(input.userId, write.id, write.record);
      if (chunkCredited > 0 || stripeCustomerId || activateSubscription) {
        tx.mergeUser(input.userId, {
          ...(chunkCredited > 0 ? { totalDonatedDelta: chunkCredited, lastDonationDate: latest } : {}),
          ...(stripeCustomerId ? { stripeCustomerId } : {}),
          ...(activateSubscription ? { subscriptionStatus: "active" } : {}),
        });
      }

      return { linked: chunkLinked, creditedAmount: chunkCredited };
    });

    linked += chunkResult.linked;
    creditedAmount = roundMoney(creditedAmount + chunkResult.creditedAmount);
  }

  return { linked, creditedAmount };
}

export async function handleDonationWebhookEvent(
  event: { type: string; data: { object: unknown } },
  deps: DonationWebhookDeps,
): Promise<WebhookHandleResult> {
  switch (event.type) {
    case "checkout.session.completed":
      return applyCheckoutSession(event.data.object, deps, "completed");
    case "checkout.session.async_payment_succeeded":
      return applyCheckoutSession(event.data.object, deps, "async_succeeded");
    case "checkout.session.async_payment_failed":
      return applyCheckoutSession(event.data.object, deps, "async_failed");
    case "charge.refunded":
      return applyChargeRefunded(event.data.object, deps);
    case "invoice.payment_succeeded":
      return applySubscriptionInvoice(event.data.object, deps);
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      return applySubscriptionChange(event.data.object, deps);
    default:
      return { handled: false };
  }
}

async function applyCheckoutSession(
  sessionValue: unknown,
  deps: DonationWebhookDeps,
  mode: "completed" | "async_succeeded" | "async_failed",
): Promise<WebhookHandleResult> {
  const session = parseCheckoutSession(sessionValue);
  if (!session) throw new Error("Checkout session is missing an id");

  const now = deps.now ?? new Date();
  const existing = await deps.ledger.getDonation(session.id);
  const metadataUserId = cleanId(session.metadataUserId);
  const donorId = metadataUserId
    ? metadataUserId
    : await resolveDonorId({
        existingUserId: existing?.userId,
        email: session.email,
        lookupUserByEmail: deps.lookupUserByEmail,
      });

  const incoming = mode === "async_failed"
    ? { status: "failed", credit: false }
    : mode === "async_succeeded"
      ? session.paymentStatus === "unpaid"
        ? { status: "pending", credit: false }
        : { status: "paid", credit: true }
      : {
          status: donationStatusForCheckout(session.paymentStatus),
          credit: session.paymentStatus === "paid",
        };

  await deps.ledger.runTransaction(async (tx) => {
    const current = await tx.getDonation(session.id);
    const userId = preferredUserId(current, donorId);
    const history = userId === ANONYMOUS_USER_ID
      ? null
      : await tx.getPaymentHistory(userId, session.id);
    const status = nextDonationStatus(current?.status, incoming.status);
    const amount = current?.amount && current.amount > 0 ? current.amount : session.amount;
    const email = session.email || current?.email || null;
    const emailLower = email ? email.toLowerCase() : current?.emailLower || null;

    const patch: DonationPatch = {
      amount,
      currency: session.currency || current?.currency || "usd",
      status,
      date: current?.date ?? now,
      donationType: session.donationType || current?.donationType || "one-time",
      userId,
      email,
      emailLower,
      stripeCustomerId: session.customerId || current?.stripeCustomerId || null,
      stripeSessionId: session.id,
      stripePaymentIntentId: session.paymentIntentId || current?.stripePaymentIntentId || null,
    };

    const creditNow = incoming.credit && status === "paid" && userId !== ANONYMOUS_USER_ID && !history;
    if (creditNow) {
      const gross = roundMoney(amount);
      const alreadyRefunded = current?.refundedAmount ?? 0;
      const net = roundMoney(Math.max(0, gross - alreadyRefunded));
      tx.writePaymentHistory(userId, session.id, {
        amount: net,
        grossAmount: gross,
        refundedAmount: alreadyRefunded,
        date: current?.date ?? now,
        type: patch.donationType || "one-time",
        stripePaymentId: session.paymentIntentId || session.id,
      });
      patch.creditedUserId = userId;
      patch.balanceApplied = net;
      if (net > 0 || session.customerId || patch.donationType !== "one-time") {
        tx.mergeUser(userId, {
          ...(net > 0 ? { totalDonatedDelta: net, lastDonationDate: current?.date ?? now } : {}),
          ...(session.customerId ? { stripeCustomerId: session.customerId } : {}),
          ...(patch.donationType !== "one-time" ? { subscriptionStatus: "active" } : {}),
        });
      }
    }

    tx.mergeDonation(session.id, patch);
  });

  return {
    handled: true,
    ...(mode === "async_failed"
      ? {}
      : { contact: { email: session.email, name: session.name, phone: session.phone } }),
  };
}

async function applyChargeRefunded(
  chargeValue: unknown,
  deps: DonationWebhookDeps,
): Promise<WebhookHandleResult> {
  const charge = parseCharge(chargeValue);
  if (!charge) return { handled: true };

  const found = new Map<string, DonationRecord>();
  if (charge.paymentIntentId) {
    const matches = await deps.ledger.findDonationsByPaymentIntent(charge.paymentIntentId);
    for (const donation of matches) found.set(donation.id, donation);
  }
  if (charge.invoiceId) {
    const byInvoice = await deps.ledger.getDonation(charge.invoiceId);
    if (byInvoice) found.set(byInvoice.id, byInvoice);
  }
  if (found.size === 0) return { handled: true };

  const cumulative = centsToDollars(charge.amountRefundedCents);
  await deps.ledger.runTransaction(async (tx) => {
    const rows: Array<{
      current: DonationRecord;
      history: PaymentHistoryRecord | null;
      user: UserDonationState | null;
      userId: string | null;
    }> = [];

    for (const donation of found.values()) {
      const current = (await tx.getDonation(donation.id)) ?? donation;
      const userId = creditedUserId(current);
      const history = userId ? await tx.getPaymentHistory(userId, current.id) : null;
      const user = userId ? await tx.getUser(userId) : null;
      rows.push({ current, history, user, userId });
    }

    for (const row of rows) {
      const current = row.current;
      const previouslyCredited = Boolean(row.history) || (current.balanceApplied ?? 0) > 0 || Boolean(current.creditedUserId);
      const balanceApplied = current.balanceApplied ?? (row.history ? row.history.amount : 0);
      const desired = previouslyCredited
        ? roundMoney(Math.max(0, (current.amount || 0) - cumulative))
        : balanceApplied;
      const rawDelta = previouslyCredited ? roundMoney(desired - balanceApplied) : 0;
      const currentTotal = row.user?.totalDonated ?? 0;
      const delta = rawDelta < 0 ? roundMoney(Math.max(rawDelta, -Math.max(0, currentTotal))) : rawDelta;
      const status = cumulative <= 0
        ? current.status || "paid"
        : charge.fullyRefunded || cumulative >= (current.amount || 0)
          ? "refunded"
          : "partially_refunded";

      const patch: DonationPatch = {
        refundedAmount: cumulative,
        status,
      };
      if (previouslyCredited) patch.balanceApplied = desired;

      if (row.userId && previouslyCredited && row.history) {
        tx.writePaymentHistory(row.userId, current.id, {
          ...row.history,
          amount: desired,
          grossAmount: row.history.grossAmount ?? current.amount,
          refundedAmount: cumulative,
        });
      }
      if (row.userId && delta !== 0) {
        tx.mergeUser(row.userId, { totalDonatedDelta: delta });
      }
      tx.mergeDonation(current.id, patch);
    }
  });

  return { handled: true };
}

async function applySubscriptionInvoice(
  invoiceValue: unknown,
  deps: DonationWebhookDeps,
): Promise<WebhookHandleResult> {
  const invoice = parseInvoice(invoiceValue);
  if (!invoice) return { handled: true };
  if (invoice.billingReason !== "subscription_cycle") return { handled: true };

  const subscriptionId = getInvoiceSubscriptionId(invoiceValue);
  if (!subscriptionId) return { handled: true };

  let metadataUserId = readMetadataUserId(invoice.subscriptionMetadata);
  let customerId = invoice.customerId;
  let email = invoice.email;

  if (!metadataUserId && deps.getSubscription) {
    const subscription = await deps.getSubscription(subscriptionId);
    metadataUserId = readMetadataUserId(subscription?.metadata);
    customerId = customerId || subscription?.customer || null;
  }
  if (!metadataUserId && customerId && deps.getCustomer) {
    const customer = await deps.getCustomer(customerId);
    metadataUserId = readMetadataUserId(customer?.metadata);
    email = email || customer?.email || null;
  }

  const donorId = metadataUserId
    ? metadataUserId
    : await lookupFirebaseUserByEmail(email, deps.lookupUserByEmail) ?? ANONYMOUS_USER_ID;

  const now = deps.now ?? new Date();
  const emailLower = email ? email.trim().toLowerCase() : null;

  await deps.ledger.runTransaction(async (tx) => {
    const current = await tx.getDonation(invoice.id);
    const userId = preferredUserId(current, donorId);
    const history = userId === ANONYMOUS_USER_ID
      ? null
      : await tx.getPaymentHistory(userId, invoice.id);
    const amount = current?.amount && current.amount > 0 ? current.amount : invoice.amount;
    const status = nextDonationStatus(current?.status, "paid");

    const patch: DonationPatch = {
      amount,
      currency: invoice.currency || "usd",
      status,
      date: current?.date ?? now,
      donationType: "monthly-renewal",
      userId,
      email: email || current?.email || null,
      emailLower: emailLower || current?.emailLower || null,
      stripeCustomerId: customerId,
      stripeInvoiceId: invoice.id,
      stripePaymentIntentId: invoice.paymentIntentId || current?.stripePaymentIntentId || null,
      subscriptionId,
    };

    if (status === "paid" && userId !== ANONYMOUS_USER_ID && !history) {
      const gross = roundMoney(amount);
      const net = roundMoney(Math.max(0, gross - (current?.refundedAmount ?? 0)));
      tx.writePaymentHistory(userId, invoice.id, {
        amount: net,
        grossAmount: gross,
        refundedAmount: current?.refundedAmount ?? 0,
        date: current?.date ?? now,
        type: "monthly-renewal",
        stripePaymentId: invoice.paymentIntentId || invoice.id,
      });
      patch.creditedUserId = userId;
      patch.balanceApplied = net;
      if (net > 0 || customerId) {
        tx.mergeUser(userId, {
          ...(net > 0 ? { totalDonatedDelta: net, lastDonationDate: current?.date ?? now } : {}),
          ...(customerId ? { stripeCustomerId: customerId } : {}),
          subscriptionStatus: "active",
        });
      }
    }

    tx.mergeDonation(invoice.id, patch);
  });

  return {
    handled: true,
    contact: { email, name: invoice.name, phone: invoice.phone },
  };
}

async function applySubscriptionChange(
  subscriptionValue: unknown,
  deps: DonationWebhookDeps,
): Promise<WebhookHandleResult> {
  const record = asRecord(subscriptionValue);
  if (!record) return { handled: true };
  if (record.status !== "canceled") return { handled: true };
  const customerId = idFromStripeField(record.customer);
  if (!customerId) return { handled: true };
  const donation = await deps.ledger.findMonthlyDonationByCustomer(customerId);
  if (!donation) return { handled: true };
  await deps.ledger.mergeDonation(donation.id, {
    subscriptionStatus: "canceled",
    canceledAt: deps.now ?? new Date(),
  });
  return { handled: true };
}

async function verifyDonorAuthorization(
  authorization: string | null,
  verifyIdToken: (token: string) => Promise<VerifiedToken>,
): Promise<{ ok: true; donor: { uid: string; email: string } } | { ok: false; status: number; error: string }> {
  const token = extractBearerToken(authorization);
  if (!token) return { ok: false, status: 401, error: "Missing authorization token" };
  let decoded: VerifiedToken;
  try {
    decoded = await verifyIdToken(token);
  } catch {
    return { ok: false, status: 401, error: "Invalid authorization token" };
  }
  const uid = decoded.uid?.trim();
  if (!uid) return { ok: false, status: 401, error: "Invalid authorization token" };
  const email = decoded.email?.trim() ?? "";
  if (!email) return { ok: false, status: 400, error: "Missing email on account" };
  return { ok: true, donor: { uid, email } };
}

async function resolveDonorId(input: {
  existingUserId?: string | null;
  email?: string | null;
  lookupUserByEmail: (email: string) => Promise<{ uid: string }>;
}): Promise<string> {
  const existing = cleanId(input.existingUserId);
  if (existing && existing !== ANONYMOUS_USER_ID) return existing;
  const lookedUp = await lookupFirebaseUserByEmail(input.email, input.lookupUserByEmail);
  return lookedUp ?? ANONYMOUS_USER_ID;
}

function preferredUserId(current: DonationRecord | null, fallback: string): string {
  if (current?.creditedUserId) return current.creditedUserId;
  if (current?.userId && current.userId !== ANONYMOUS_USER_ID) return current.userId;
  return fallback || ANONYMOUS_USER_ID;
}

function creditedUserId(donation: DonationRecord): string | null {
  if (donation.creditedUserId) return donation.creditedUserId;
  if (donation.userId && donation.userId !== ANONYMOUS_USER_ID) return donation.userId;
  return null;
}

function cleanId(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function dedupeDonations(donations: readonly DonationRecord[]): DonationRecord[] {
  const byId = new Map<string, DonationRecord>();
  for (const donation of donations) byId.set(donation.id, donation);
  return [...byId.values()];
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function readMetadataUserId(metadata: unknown): string | null {
  const record = asRecord(metadata);
  if (!record) return null;
  return readString(record.firebaseUserId);
}

type ParsedSession = {
  id: string;
  amount: number;
  currency: string | null;
  paymentStatus: string | null;
  customerId: string | null;
  email: string | null;
  name: string | null;
  phone: string | null;
  metadataUserId: string | null;
  donationType: string | null;
  paymentIntentId: string | null;
};

function parseCheckoutSession(value: unknown): ParsedSession | null {
  const record = asRecord(value);
  const id = readString(record?.id);
  if (!record || !id) return null;
  const details = asRecord(record.customer_details);
  const metadata = asRecord(record.metadata);
  const amountTotal = record.amount_total;
  return {
    id,
    amount: typeof amountTotal === "number" ? centsToDollars(amountTotal) : 0,
    currency: readString(record.currency),
    paymentStatus: readString(record.payment_status),
    customerId: idFromStripeField(record.customer),
    email: readString(details?.email),
    name: readString(details?.name),
    phone: readString(details?.phone),
    metadataUserId: readString(metadata?.firebaseUserId),
    donationType: readString(metadata?.donationType),
    paymentIntentId: idFromStripeField(record.payment_intent),
  };
}

type ParsedCharge = {
  paymentIntentId: string | null;
  invoiceId: string | null;
  amountRefundedCents: number;
  fullyRefunded: boolean;
};

function parseCharge(value: unknown): ParsedCharge | null {
  const record = asRecord(value);
  if (!record) return null;
  const amount = record.amount_refunded;
  return {
    paymentIntentId: idFromStripeField(record.payment_intent),
    invoiceId: idFromStripeField(record.invoice),
    amountRefundedCents: typeof amount === "number" ? amount : 0,
    fullyRefunded: record.refunded === true,
  };
}

type ParsedInvoice = {
  id: string;
  amount: number;
  currency: string | null;
  billingReason: string | null;
  customerId: string | null;
  email: string | null;
  name: string | null;
  phone: string | null;
  paymentIntentId: string | null;
  subscriptionMetadata: unknown;
};

function parseInvoice(value: unknown): ParsedInvoice | null {
  const record = asRecord(value);
  const id = readString(record?.id);
  if (!record || !id) return null;
  const parent = asRecord(record.parent);
  const details = asRecord(parent?.subscription_details);
  const amountPaid = record.amount_paid;
  return {
    id,
    amount: typeof amountPaid === "number" ? centsToDollars(amountPaid) : 0,
    currency: readString(record.currency),
    billingReason: readString(record.billing_reason),
    customerId: idFromStripeField(record.customer),
    email: readString(record.customer_email),
    name: readString(record.customer_name),
    phone: readString(record.customer_phone),
    paymentIntentId: invoicePaymentIntentId(record),
    subscriptionMetadata: details?.metadata,
  };
}

function invoicePaymentIntentId(invoice: Record<string, unknown>): string | null {
  const direct = idFromStripeField(invoice.payment_intent);
  if (direct) return direct;
  const payments = asRecord(invoice.payments);
  const data = payments?.data;
  if (!Array.isArray(data)) return null;
  for (const item of data) {
    const payment = asRecord(asRecord(item)?.payment);
    const id = idFromStripeField(payment?.payment_intent);
    if (id) return id;
  }
  return null;
}
