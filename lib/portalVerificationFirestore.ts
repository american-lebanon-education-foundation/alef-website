import type { PortalVerificationStore, VerificationRecord } from "./portalVerification";
import { MemoryPortalVerificationStore, portalVerificationStore } from "./portalVerification";

export const PORTAL_VERIFICATION_COLLECTION = "portal_verifications";

export type PortalVerificationDoc = {
  id: string;
  get(): Promise<{ exists: boolean; data(): Record<string, unknown> | undefined }>;
  set(data: Record<string, unknown>): Promise<unknown> | unknown;
  delete(): Promise<unknown> | unknown;
};

export type PortalVerificationCollection = {
  doc(id: string): PortalVerificationDoc;
};

export type PortalVerificationFirestore = {
  collection(name: string): PortalVerificationCollection;
  runTransaction<T>(
    updateFunction: (tx: {
      get(ref: PortalVerificationDoc): Promise<{ exists: boolean; data(): Record<string, unknown> | undefined }>;
      set(ref: PortalVerificationDoc, data: Record<string, unknown>): unknown;
      delete(ref: PortalVerificationDoc): unknown;
    }) => Promise<T>,
  ): Promise<T>;
};

function asNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function verificationDocId(email: string): string {
  return email.replace(/\//g, "_");
}

export function recordFromDoc(data: Record<string, unknown> | undefined): VerificationRecord | null {
  if (!data) return null;
  return {
    codeHash: asString(data.codeHash),
    expiresAt: asNumber(data.expiresAt),
    attempts: asNumber(data.attempts),
    lastSentAt: asNumber(data.lastSentAt),
    lockedUntil: asNumber(data.lockedUntil),
  };
}

export function recordToDoc(record: VerificationRecord): Record<string, unknown> {
  return {
    codeHash: record.codeHash,
    expiresAt: record.expiresAt,
    attempts: record.attempts,
    lastSentAt: record.lastSentAt,
    lockedUntil: record.lockedUntil,
  };
}

export class FirestorePortalVerificationStore implements PortalVerificationStore {
  constructor(
    private readonly getDb: () => Promise<PortalVerificationFirestore> | PortalVerificationFirestore,
    private readonly collectionName = PORTAL_VERIFICATION_COLLECTION,
  ) {}

  private async doc(email: string): Promise<PortalVerificationDoc> {
    const db = await this.getDb();
    return db.collection(this.collectionName).doc(verificationDocId(email));
  }

  async get(email: string): Promise<VerificationRecord | null> {
    const snap = await (await this.doc(email)).get();
    if (!snap.exists) return null;
    return recordFromDoc(snap.data());
  }

  async set(email: string, record: VerificationRecord): Promise<void> {
    await (await this.doc(email)).set(recordToDoc(record));
  }

  async delete(email: string): Promise<void> {
    await (await this.doc(email)).delete();
  }

  async transact<T>(
    email: string,
    updater: (record: VerificationRecord | null) => {
      record: VerificationRecord | null;
      result: T;
    },
  ): Promise<T> {
    const db = await this.getDb();
    const ref = db.collection(this.collectionName).doc(verificationDocId(email));
    return db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const current = snap.exists ? recordFromDoc(snap.data()) : null;
      const outcome = updater(current);
      if (outcome.record) {
        tx.set(ref, recordToDoc(outcome.record));
      } else {
        tx.delete(ref);
      }
      return outcome.result;
    });
  }
}

let defaultStore: PortalVerificationStore | null = null;

export function shouldUseFirestorePortalStore(
  env: Record<string, string | undefined> = process.env,
): boolean {
  if (env.NODE_ENV === "test") return false;
  if (env.PORTAL_VERIFICATION_STORE === "memory") return false;
  if (env.NODE_ENV === "production") return true;
  return Boolean(env.FIREBASE_CLIENT_EMAIL?.trim() && env.FIREBASE_PRIVATE_KEY?.trim());
}

export function getPortalVerificationStore(
  env: Record<string, string | undefined> = process.env,
): PortalVerificationStore {
  if (defaultStore) return defaultStore;
  if (shouldUseFirestorePortalStore(env)) {
    defaultStore = new FirestorePortalVerificationStore(async () => {
      const { adminDb } = await import("./firebaseAdmin");
      return adminDb as unknown as PortalVerificationFirestore;
    });
    return defaultStore;
  }
  defaultStore = portalVerificationStore;
  return defaultStore;
}

export function resetPortalVerificationStoreForTests(): void {
  defaultStore = null;
}

export { MemoryPortalVerificationStore };
