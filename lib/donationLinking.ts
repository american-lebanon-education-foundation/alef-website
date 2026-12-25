export const ANONYMOUS_USER_ID = "anonymous";

export type AuthUserLookup = {
  uid: string;
  emailVerified: boolean;
};

export type VerifiedIdToken = {
  uid?: string;
  email?: string;
  email_verified?: boolean;
};

export type DonationRecord = {
  id: string;
  amount?: number;
  currency?: string | null;
  status?: string | null;
  date?: Date | null;
  donationType?: string | null;
  userId?: string | null;
  email?: string | null;
  emailLower?: string | null;
  customerEmail?: string | null;
  stripeCustomerId?: string | null;
  stripeSessionId?: string | null;
  stripeInvoiceId?: string | null;
  stripePaymentId?: string | null;
};

export type PaymentHistoryRecord = {
  amount: number;
  date: Date;
  type: string;
  stripePaymentId: string;
};

export type UserDonationPatch = {
  totalDonatedDelta?: number;
  lastDonationDate?: Date;
  stripeCustomerId?: string;
  subscriptionStatus?: string;
};

export type DonationPatch = {
  amount?: number;
  currency?: string | null;
  status?: string | null;
  date?: Date;
  donationType?: string | null;
  userId?: string;
  email?: string | null;
  emailLower?: string | null;
  stripeCustomerId?: string | null;
  stripeSessionId?: string | null;
  stripeInvoiceId?: string | null;
  stripePaymentId?: string | null;
  subscriptionId?: string | null;
};

export type DonationTransaction = {
  getDonation(id: string): Promise<DonationRecord | null>;
  getPaymentHistory(userId: string, donationId: string): Promise<PaymentHistoryRecord | null>;
  setDonation(id: string, patch: DonationPatch): void;
  writePaymentHistory(userId: string, donationId: string, record: PaymentHistoryRecord): void;
  mergeUser(userId: string, patch: UserDonationPatch): void;
};

export type DonationStore = {
  listAnonymousDonations(): Promise<DonationRecord[]>;
  listDonationsForUser(userId: string): Promise<DonationRecord[]>;
  runTransaction<T>(fn: (tx: DonationTransaction) => Promise<T>): Promise<T>;
};

export type CheckoutDonationInput = {
  sessionId: string;
  amount: number;
  currency?: string | null;
  status?: string | null;
  donationType?: string | null;
  firebaseUserId?: string | null;
  email?: string | null;
  stripeCustomerId?: string | null;
  stripePaymentId?: string | null;
};

export type InvoiceDonationInput = {
  invoiceId: string;
  amount: number;
  currency?: string | null;
  email?: string | null;
  stripeCustomerId?: string | null;
  subscriptionId?: string | null;
};

export function normalizeEmail(email?: string | null): string {
  return (email ?? "").trim().toLowerCase();
}

export function extractBearerToken(authorization: string | null | undefined): string | null {
  if (!authorization) return null;
  const match = /^Bearer\s+(\S+)\s*$/i.exec(authorization.trim());
  return match?.[1] ?? null;
}

export function isUserNotFound(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as { code?: unknown }).code;
  if (code === "auth/user-not-found") return true;
  const errorInfo = (err as { errorInfo?: { code?: unknown } }).errorInfo;
  return errorInfo?.code === "auth/user-not-found";
}

export function donationEmails(donation: Pick<DonationRecord, "email" | "emailLower" | "customerEmail">): string[] {
  return [donation.emailLower, donation.email, donation.customerEmail]
    .map((value) => normalizeEmail(value))
    .filter((value) => value.length > 0);
}

export function donationMatchesEmail(
  donation: Pick<DonationRecord, "email" | "emailLower" | "customerEmail">,
  email: string,
): boolean {
  const emailLower = normalizeEmail(email);
  if (!emailLower) return false;
  return donationEmails(donation).includes(emailLower);
}

export function isUnlinkedUserId(userId?: string | null): boolean {
  return !userId || userId === ANONYMOUS_USER_ID;
}

export async function lookupVerifiedUserByEmail(
  email: string | null | undefined,
  getUserByEmail: (email: string) => Promise<AuthUserLookup>,
): Promise<AuthUserLookup | null> {
  const emailLower = normalizeEmail(email);
  if (!emailLower) return null;
  try {
    const user = await getUserByEmail(emailLower);
    const uid = user.uid?.trim();
    if (!uid) return null;
    return { uid, emailVerified: user.emailVerified === true };
  } catch (err) {
    if (isUserNotFound(err)) return null;
    throw err;
  }
}

function donationAmount(donation: DonationRecord, fallback = 0): number {
  return typeof donation.amount === "number" && Number.isFinite(donation.amount) ? donation.amount : fallback;
}

function donationDate(donation: DonationRecord, fallback: Date): Date {
  return donation.date instanceof Date && !Number.isNaN(donation.date.getTime()) ? donation.date : fallback;
}

function paymentIdForDonation(donation: DonationRecord, fallback: string): string {
  return donation.stripePaymentId || donation.stripeSessionId || donation.stripeInvoiceId || donation.id || fallback;
}

function userPatchForDonation(donation: DonationRecord, amount: number, date: Date): UserDonationPatch {
  const patch: UserDonationPatch = {
    totalDonatedDelta: amount,
    lastDonationDate: date,
  };
  if (donation.stripeCustomerId) patch.stripeCustomerId = donation.stripeCustomerId;
  if (donation.donationType && donation.donationType !== "one-time") {
    patch.subscriptionStatus = "active";
  }
  return patch;
}

async function creditDonationIfNeeded(
  tx: DonationTransaction,
  donation: DonationRecord,
  userId: string,
  now: Date,
): Promise<boolean> {
  const history = await tx.getPaymentHistory(userId, donation.id);
  const amount = donationAmount(donation);
  const date = donationDate(donation, now);
  const emailLower = normalizeEmail(donation.emailLower || donation.email || donation.customerEmail);

  tx.setDonation(donation.id, {
    userId,
    ...(emailLower ? { emailLower } : {}),
  });

  if (history) return false;

  tx.writePaymentHistory(userId, donation.id, {
    amount,
    date,
    type: donation.donationType || "one-time",
    stripePaymentId: paymentIdForDonation(donation, donation.id),
  });
  tx.mergeUser(userId, userPatchForDonation(donation, amount, date));
  return true;
}

export async function recordCheckoutDonation(input: {
  donation: CheckoutDonationInput;
  store: DonationStore;
  lookupUserByEmail: (email: string) => Promise<AuthUserLookup>;
  now?: Date;
}): Promise<{ userId: string; credited: boolean }> {
  const now = input.now ?? new Date();
  const donationId = input.donation.sessionId;
  const email = input.donation.email?.trim() || null;
  const emailLower = normalizeEmail(email) || null;
  const metadataUserId = input.donation.firebaseUserId?.trim() || null;

  let resolvedUserId = metadataUserId;
  if (!resolvedUserId && emailLower) {
    const authUser = await lookupVerifiedUserByEmail(emailLower, input.lookupUserByEmail);
    if (authUser?.emailVerified) resolvedUserId = authUser.uid;
  }

  return input.store.runTransaction(async (tx) => {
    const existing = await tx.getDonation(donationId);
    const existingUserId = existing?.userId?.trim() || null;
    const userId = !isUnlinkedUserId(existingUserId)
      ? existingUserId!
      : resolvedUserId || ANONYMOUS_USER_ID;

    const record: DonationRecord = {
      id: donationId,
      amount: existing?.amount && existing.amount > 0 ? existing.amount : input.donation.amount,
      currency: input.donation.currency ?? existing?.currency ?? "usd",
      status: input.donation.status ?? existing?.status ?? null,
      date: existing?.date ?? now,
      donationType: input.donation.donationType || existing?.donationType || "one-time",
      userId,
      email: email || existing?.email || null,
      emailLower: emailLower || existing?.emailLower || null,
      customerEmail: existing?.customerEmail ?? null,
      stripeCustomerId: input.donation.stripeCustomerId || existing?.stripeCustomerId || null,
      stripeSessionId: donationId,
      stripePaymentId: input.donation.stripePaymentId || existing?.stripePaymentId || donationId,
    };

    tx.setDonation(donationId, {
      amount: record.amount,
      currency: record.currency,
      status: record.status,
      date: record.date ?? now,
      donationType: record.donationType,
      userId,
      email: record.email,
      emailLower: record.emailLower,
      stripeCustomerId: record.stripeCustomerId,
      stripeSessionId: record.stripeSessionId,
      stripePaymentId: record.stripePaymentId,
    });

    if (isUnlinkedUserId(userId)) {
      return { userId: ANONYMOUS_USER_ID, credited: false };
    }

    const credited = await creditDonationIfNeeded(tx, record, userId, now);
    return { userId, credited };
  });
}

export async function recordInvoiceDonation(input: {
  donation: InvoiceDonationInput;
  store: DonationStore;
  now?: Date;
}): Promise<void> {
  const now = input.now ?? new Date();
  const email = input.donation.email?.trim() || null;
  const emailLower = normalizeEmail(email) || null;

  await input.store.runTransaction(async (tx) => {
    const existing = await tx.getDonation(input.donation.invoiceId);
    tx.setDonation(input.donation.invoiceId, {
      amount: existing?.amount && existing.amount > 0 ? existing.amount : input.donation.amount,
      currency: input.donation.currency ?? existing?.currency ?? "usd",
      status: "paid",
      date: existing?.date ?? now,
      donationType: "monthly-renewal",
      userId: existing?.userId && !isUnlinkedUserId(existing.userId) ? existing.userId : ANONYMOUS_USER_ID,
      email: email || existing?.email || null,
      emailLower: emailLower || existing?.emailLower || null,
      stripeCustomerId: input.donation.stripeCustomerId || existing?.stripeCustomerId || null,
      stripeInvoiceId: input.donation.invoiceId,
      subscriptionId: input.donation.subscriptionId || null,
    });
  });
}

export async function linkAnonymousDonations(input: {
  store: DonationStore;
  userId: string;
  email: string;
  now?: Date;
}): Promise<{ linked: number; creditedAmount: number }> {
  const now = input.now ?? new Date();
  const emailLower = normalizeEmail(input.email);
  if (!input.userId || !emailLower) return { linked: 0, creditedAmount: 0 };

  const [anonymous, owned] = await Promise.all([
    input.store.listAnonymousDonations(),
    input.store.listDonationsForUser(input.userId),
  ]);

  const matches = new Map<string, DonationRecord>();
  for (const donation of anonymous) {
    if (!isUnlinkedUserId(donation.userId)) continue;
    if (!donationMatchesEmail(donation, emailLower)) continue;
    matches.set(donation.id, donation);
  }
  for (const donation of owned) {
    if (donation.userId !== input.userId) continue;
    matches.set(donation.id, donation);
  }

  let linked = 0;
  let creditedAmount = 0;

  for (const donation of matches.values()) {
    const result = await input.store.runTransaction(async (tx) => {
      const current = (await tx.getDonation(donation.id)) ?? donation;
      if (!isUnlinkedUserId(current.userId) && current.userId !== input.userId) {
        return { linked: false, creditedAmount: 0 };
      }
      if (isUnlinkedUserId(current.userId) && !donationMatchesEmail(current, emailLower)) {
        return { linked: false, creditedAmount: 0 };
      }

      const credited = await creditDonationIfNeeded(tx, current, input.userId, now);
      return {
        linked: true,
        creditedAmount: credited ? donationAmount(current) : 0,
      };
    });

    if (result.linked) linked += 1;
    creditedAmount += result.creditedAmount;
  }

  return { linked, creditedAmount };
}

export async function linkDonationsFromRequest(input: {
  authorization: string | null;
  verifyIdToken: (token: string) => Promise<VerifiedIdToken>;
  store: DonationStore;
  now?: Date;
}): Promise<{ status: number; body: { linked: number } | { error: string } }> {
  const token = extractBearerToken(input.authorization);
  if (!token) {
    return { status: 401, body: { error: "Authentication required." } };
  }

  let decoded: VerifiedIdToken;
  try {
    decoded = await input.verifyIdToken(token);
  } catch {
    return { status: 401, body: { error: "Invalid authorization token." } };
  }

  const uid = decoded.uid?.trim();
  if (!uid) {
    return { status: 401, body: { error: "Invalid authorization token." } };
  }

  if (decoded.email_verified !== true) {
    return { status: 403, body: { error: "Email verification required." } };
  }

  const email = decoded.email?.trim() ?? "";
  if (!email) {
    return { status: 403, body: { error: "Email verification required." } };
  }

  const result = await linkAnonymousDonations({
    store: input.store,
    userId: uid,
    email,
    now: input.now,
  });

  return { status: 200, body: { linked: result.linked } };
}
