import * as admin from "firebase-admin";
import type {
  DonationPatch,
  DonationRecord,
  DonationStore,
  DonationTransaction,
  PaymentHistoryRecord,
  UserDonationPatch,
} from "@/lib/donationLinking";

type Firestore = admin.firestore.Firestore;
type Transaction = admin.firestore.Transaction;
type DocumentData = admin.firestore.DocumentData;

function readDate(value: unknown): Date | null {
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

function mapDonation(id: string, data: DocumentData | undefined): DonationRecord {
  const record = data ?? {};
  return {
    id,
    amount: typeof record.amount === "number" ? record.amount : undefined,
    currency: typeof record.currency === "string" ? record.currency : null,
    status: typeof record.status === "string" ? record.status : null,
    date: readDate(record.date),
    donationType: typeof record.donationType === "string" ? record.donationType : null,
    userId: typeof record.userId === "string" ? record.userId : null,
    email: typeof record.email === "string" ? record.email : null,
    emailLower: typeof record.emailLower === "string" ? record.emailLower : null,
    customerEmail: typeof record.customerEmail === "string" ? record.customerEmail : null,
    stripeCustomerId: typeof record.stripeCustomerId === "string" ? record.stripeCustomerId : null,
    stripeSessionId: typeof record.stripeSessionId === "string" ? record.stripeSessionId : null,
    stripeInvoiceId: typeof record.stripeInvoiceId === "string" ? record.stripeInvoiceId : null,
    stripePaymentId: typeof record.stripePaymentId === "string" ? record.stripePaymentId : null,
  };
}

function donationToFirestore(patch: DonationPatch): DocumentData {
  const data: DocumentData = {};
  if (patch.amount !== undefined) data.amount = patch.amount;
  if (patch.currency !== undefined) data.currency = patch.currency;
  if (patch.status !== undefined) data.status = patch.status;
  if (patch.date !== undefined) data.date = patch.date;
  if (patch.donationType !== undefined) data.donationType = patch.donationType;
  if (patch.userId !== undefined) data.userId = patch.userId;
  if (patch.email !== undefined) data.email = patch.email;
  if (patch.emailLower !== undefined) data.emailLower = patch.emailLower;
  if (patch.stripeCustomerId !== undefined) data.stripeCustomerId = patch.stripeCustomerId;
  if (patch.stripeSessionId !== undefined) data.stripeSessionId = patch.stripeSessionId;
  if (patch.stripeInvoiceId !== undefined) data.stripeInvoiceId = patch.stripeInvoiceId;
  if (patch.stripePaymentId !== undefined) data.stripePaymentId = patch.stripePaymentId;
  if (patch.subscriptionId !== undefined) data.subscriptionId = patch.subscriptionId;
  return data;
}

function historyToFirestore(record: PaymentHistoryRecord): DocumentData {
  return {
    amount: record.amount,
    date: record.date,
    type: record.type,
    stripePaymentId: record.stripePaymentId,
  };
}

function userPatchToFirestore(patch: UserDonationPatch): DocumentData {
  const data: DocumentData = {};
  if (typeof patch.totalDonatedDelta === "number" && patch.totalDonatedDelta !== 0) {
    data.totalDonated = admin.firestore.FieldValue.increment(patch.totalDonatedDelta);
  }
  if (patch.lastDonationDate) data.lastDonationDate = patch.lastDonationDate;
  if (patch.stripeCustomerId) data.stripeCustomerId = patch.stripeCustomerId;
  if (patch.subscriptionStatus) data.subscriptionStatus = patch.subscriptionStatus;
  return data;
}

class FirestoreDonationTransaction implements DonationTransaction {
  private readonly writes: Array<() => void> = [];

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
    const snap = await this.tx.get(
      this.firestore.collection("users").doc(userId).collection("payment_history").doc(donationId),
    );
    if (!snap.exists) return null;
    const data = snap.data() ?? {};
    return {
      amount: typeof data.amount === "number" ? data.amount : 0,
      date: readDate(data.date) ?? new Date(),
      type: typeof data.type === "string" ? data.type : "one-time",
      stripePaymentId: typeof data.stripePaymentId === "string" ? data.stripePaymentId : donationId,
    };
  }

  setDonation(id: string, patch: DonationPatch): void {
    const data = donationToFirestore(patch);
    if (Object.keys(data).length === 0) return;
    this.writes.push(() => {
      this.tx.set(this.firestore.collection("donations").doc(id), data, { merge: true });
    });
  }

  writePaymentHistory(userId: string, donationId: string, record: PaymentHistoryRecord): void {
    this.writes.push(() => {
      this.tx.set(
        this.firestore.collection("users").doc(userId).collection("payment_history").doc(donationId),
        historyToFirestore(record),
        { merge: true },
      );
    });
  }

  mergeUser(userId: string, patch: UserDonationPatch): void {
    const data = userPatchToFirestore(patch);
    if (Object.keys(data).length === 0) return;
    this.writes.push(() => {
      this.tx.set(this.firestore.collection("users").doc(userId), data, { merge: true });
    });
  }

  commitWrites(): void {
    for (const write of this.writes) write();
  }
}

export function createFirestoreDonationStore(firestore: Firestore): DonationStore {
  return {
    async listAnonymousDonations() {
      const snap = await firestore.collection("donations").where("userId", "==", "anonymous").get();
      return snap.docs.map((doc) => mapDonation(doc.id, doc.data()));
    },

    async listDonationsForUser(userId: string) {
      const snap = await firestore.collection("donations").where("userId", "==", userId).get();
      return snap.docs.map((doc) => mapDonation(doc.id, doc.data()));
    },

    async runTransaction<T>(fn: (tx: DonationTransaction) => Promise<T>): Promise<T> {
      return firestore.runTransaction(async (firestoreTx) => {
        const tx = new FirestoreDonationTransaction(firestore, firestoreTx);
        const result = await fn(tx);
        tx.commitWrites();
        return result;
      });
    },
  };
}
