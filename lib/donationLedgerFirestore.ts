import * as admin from "firebase-admin";
import {
  donationMatchesAnonymousEmail,
  type DonationLedger,
  type DonationPatch,
  type DonationRecord,
  type DonationTransaction,
  type PaymentHistoryRecord,
  type UserDonationState,
  type UserMerge,
} from "@/lib/donationReconciliation";

type Firestore = admin.firestore.Firestore;
type Transaction = admin.firestore.Transaction;
type DocumentData = admin.firestore.DocumentData;

// Queries stay aligned with donationMatchesAnonymousEmail. userId is filtered in memory so
// email and emailLower lookups use single field indexes and do not need a composite index.
export function createFirestoreDonationLedger(firestore: Firestore): DonationLedger {
  const donations = () => firestore.collection("donations");

  return {
    async getDonation(id) {
      const snap = await donations().doc(id).get();
      if (!snap.exists) return null;
      return mapDonation(snap.id, snap.data());
    },

    async findAnonymousDonations(emailLower, exactEmails) {
      const queries = [];
      if (emailLower) queries.push(donations().where("emailLower", "==", emailLower).get());
      const seenEmails = new Set<string>();
      for (const email of exactEmails) {
        if (!email || seenEmails.has(email)) continue;
        seenEmails.add(email);
        queries.push(donations().where("email", "==", email).get());
      }
      const snaps = await Promise.all(queries);
      const byId = new Map<string, DonationRecord>();
      for (const snap of snaps) {
        for (const doc of snap.docs) {
          const record = mapDonation(doc.id, doc.data());
          if (!donationMatchesAnonymousEmail(record, emailLower, exactEmails)) continue;
          byId.set(record.id, record);
        }
      }
      return [...byId.values()];
    },

    async findDonationsByPaymentIntent(paymentIntentId) {
      if (!paymentIntentId) return [];
      const snap = await donations().where("stripePaymentIntentId", "==", paymentIntentId).get();
      return snap.docs.map((doc) => mapDonation(doc.id, doc.data()));
    },

    async findMonthlyDonationByCustomer(customerId) {
      const snap = await donations()
        .where("stripeCustomerId", "==", customerId)
        .where("donationType", "==", "monthly")
        .limit(1)
        .get();
      if (snap.empty) return null;
      return mapDonation(snap.docs[0].id, snap.docs[0].data());
    },

    async mergeDonation(id, patch) {
      const data = donationToFirestore(patch);
      if (!hasKeys(data)) return;
      await donations().doc(id).set(data, { merge: true });
    },

    async runTransaction(fn) {
      return firestore.runTransaction(async (tx) => fn(new FirestoreDonationTransaction(firestore, tx)));
    },
  };
}

class FirestoreDonationTransaction implements DonationTransaction {
  constructor(
    private readonly firestore: Firestore,
    private readonly tx: Transaction,
  ) {}

  async getDonation(id: string): Promise<DonationRecord | null> {
    const snap = await this.tx.get(this.firestore.collection("donations").doc(id));
    if (!snap.exists) return null;
    return mapDonation(snap.id, snap.data());
  }

  async getPaymentHistory(userId: string, donationId: string): Promise<PaymentHistoryRecord | null> {
    const snap = await this.tx.get(this.historyRef(userId, donationId));
    if (!snap.exists) return null;
    return mapHistory(snap.data());
  }

  async getUser(userId: string): Promise<UserDonationState | null> {
    const snap = await this.tx.get(this.firestore.collection("users").doc(userId));
    if (!snap.exists) return null;
    return mapUser(snap.data());
  }

  mergeDonation(id: string, patch: DonationPatch): void {
    const data = donationToFirestore(patch);
    if (!hasKeys(data)) return;
    this.tx.set(this.firestore.collection("donations").doc(id), data, { merge: true });
  }

  writePaymentHistory(userId: string, donationId: string, record: PaymentHistoryRecord): void {
    this.tx.set(this.historyRef(userId, donationId), historyToFirestore(record), { merge: true });
  }

  mergeUser(userId: string, patch: UserMerge): void {
    const data: DocumentData = {};
    if (typeof patch.totalDonatedDelta === "number" && patch.totalDonatedDelta !== 0) {
      data.totalDonated = admin.firestore.FieldValue.increment(patch.totalDonatedDelta);
    }
    if (patch.lastDonationDate) data.lastDonationDate = patch.lastDonationDate;
    if (patch.stripeCustomerId) data.stripeCustomerId = patch.stripeCustomerId;
    if (patch.subscriptionStatus) data.subscriptionStatus = patch.subscriptionStatus;
    if (!hasKeys(data)) return;
    this.tx.set(this.firestore.collection("users").doc(userId), data, { merge: true });
  }

  private historyRef(userId: string, donationId: string) {
    return this.firestore.collection("users").doc(userId).collection("payment_history").doc(donationId);
  }
}

function mapDonation(id: string, data: DocumentData | undefined): DonationRecord {
  const record = data ?? {};
  return {
    id,
    amount: asNumber(record.amount) ?? 0,
    currency: asString(record.currency),
    status: asString(record.status),
    date: asDate(record.date),
    donationType: asString(record.donationType),
    userId: asString(record.userId),
    email: asString(record.email),
    emailLower: asString(record.emailLower),
    stripeCustomerId: asString(record.stripeCustomerId),
    stripeSessionId: asString(record.stripeSessionId),
    stripePaymentIntentId: asString(record.stripePaymentIntentId),
    stripeInvoiceId: asString(record.stripeInvoiceId),
    subscriptionId: asString(record.subscriptionId),
    refundedAmount: asNumber(record.refundedAmount),
    balanceApplied: asNumber(record.balanceApplied),
    creditedUserId: asString(record.creditedUserId),
    subscriptionStatus: asString(record.subscriptionStatus),
    canceledAt: asDate(record.canceledAt),
  };
}

function mapHistory(data: DocumentData | undefined): PaymentHistoryRecord | null {
  if (!data) return null;
  const amount = asNumber(data.amount);
  if (amount === null) return null;
  return {
    amount,
    grossAmount: asNumber(data.grossAmount) ?? undefined,
    refundedAmount: asNumber(data.refundedAmount) ?? undefined,
    date: asDate(data.date) ?? new Date(0),
    type: asString(data.type) ?? "one-time",
    stripePaymentId: asString(data.stripePaymentId) ?? "",
  };
}

function mapUser(data: DocumentData | undefined): UserDonationState {
  const record = data ?? {};
  return {
    totalDonated: asNumber(record.totalDonated) ?? 0,
    lastDonationDate: asDate(record.lastDonationDate),
    stripeCustomerId: asString(record.stripeCustomerId),
    subscriptionStatus: asString(record.subscriptionStatus),
  };
}

function donationToFirestore(patch: DonationPatch): DocumentData {
  const data: DocumentData = {};
  assignNumber(data, "amount", patch.amount);
  assignNumber(data, "refundedAmount", patch.refundedAmount);
  assignNumber(data, "balanceApplied", patch.balanceApplied);
  assignString(data, "currency", patch.currency);
  assignString(data, "status", patch.status);
  assignString(data, "donationType", patch.donationType);
  assignString(data, "userId", patch.userId);
  assignString(data, "email", patch.email);
  assignString(data, "emailLower", patch.emailLower);
  assignString(data, "stripeCustomerId", patch.stripeCustomerId);
  assignString(data, "stripeSessionId", patch.stripeSessionId);
  assignString(data, "stripePaymentIntentId", patch.stripePaymentIntentId);
  assignString(data, "stripeInvoiceId", patch.stripeInvoiceId);
  assignString(data, "subscriptionId", patch.subscriptionId);
  assignString(data, "creditedUserId", patch.creditedUserId);
  assignString(data, "subscriptionStatus", patch.subscriptionStatus);
  if (patch.date) data.date = patch.date;
  if (patch.canceledAt) data.canceledAt = patch.canceledAt;
  return data;
}

function historyToFirestore(record: PaymentHistoryRecord): DocumentData {
  const data: DocumentData = {
    amount: record.amount,
    date: record.date,
    type: record.type,
    stripePaymentId: record.stripePaymentId,
  };
  if (typeof record.grossAmount === "number") data.grossAmount = record.grossAmount;
  if (typeof record.refundedAmount === "number") data.refundedAmount = record.refundedAmount;
  return data;
}

function assignNumber(target: DocumentData, key: string, value: number | null | undefined): void {
  if (typeof value === "number" && Number.isFinite(value)) target[key] = value;
}

function assignString(target: DocumentData, key: string, value: string | null | undefined): void {
  if (typeof value === "string") target[key] = value;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function asDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "object" && value !== null && "toDate" in value) {
    const toDate = (value as { toDate?: unknown }).toDate;
    if (typeof toDate === "function") {
      const date = toDate.call(value);
      return date instanceof Date ? date : null;
    }
  }
  return null;
}

function hasKeys(value: DocumentData): boolean {
  return Object.keys(value).length > 0;
}
