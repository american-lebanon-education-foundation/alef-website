import {
  CONTACT_RATE_LIMIT_COLLECTION,
  MemoryContactRateLimitStore,
  type ContactRateLimitRecord,
  type ContactRateLimitStore,
} from "./contactRateLimit";

export type ContactRateLimitDoc = {
  id: string;
  get(): Promise<{ exists: boolean; data(): Record<string, unknown> | undefined }>;
  set(data: Record<string, unknown>): Promise<unknown> | unknown;
  delete(): Promise<unknown> | unknown;
};

export type ContactRateLimitCollection = {
  doc(id: string): ContactRateLimitDoc;
};

export type ContactRateLimitFirestore = {
  collection(name: string): ContactRateLimitCollection;
  runTransaction<T>(
    updateFunction: (tx: {
      get(ref: ContactRateLimitDoc): Promise<{ exists: boolean; data(): Record<string, unknown> | undefined }>;
      set(ref: ContactRateLimitDoc, data: Record<string, unknown>): unknown;
      delete(ref: ContactRateLimitDoc): unknown;
    }) => Promise<T>,
  ): Promise<T>;
};

function asTimestamps(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is number => typeof item === "number" && Number.isFinite(item));
}

export function rateLimitRecordFromDoc(
  data: Record<string, unknown> | undefined,
): ContactRateLimitRecord | null {
  if (!data) return null;
  return { timestamps: asTimestamps(data.timestamps) };
}

export function rateLimitRecordToDoc(record: ContactRateLimitRecord): Record<string, unknown> {
  return { timestamps: record.timestamps };
}

export class FirestoreContactRateLimitStore implements ContactRateLimitStore {
  constructor(
    private readonly getDb: () => Promise<ContactRateLimitFirestore> | ContactRateLimitFirestore,
    private readonly collectionName = CONTACT_RATE_LIMIT_COLLECTION,
  ) {}

  async transact<T>(
    ipHash: string,
    updater: (record: ContactRateLimitRecord | null) => {
      record: ContactRateLimitRecord | null;
      result: T;
    },
  ): Promise<T> {
    const db = await this.getDb();
    const ref = db.collection(this.collectionName).doc(ipHash);
    return db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const current = snap.exists ? rateLimitRecordFromDoc(snap.data()) : null;
      const outcome = updater(current);
      if (outcome.record) {
        tx.set(ref, rateLimitRecordToDoc(outcome.record));
      } else {
        tx.delete(ref);
      }
      return outcome.result;
    });
  }
}

const memoryStore = new MemoryContactRateLimitStore();
let defaultStore: ContactRateLimitStore | null = null;

export function shouldUseFirestoreContactRateLimitStore(
  env: Record<string, string | undefined> = process.env,
): boolean {
  if (env.NODE_ENV === "test") return false;
  if (env.CONTACT_RATE_LIMIT_STORE === "memory") return false;
  if (env.NODE_ENV === "production") return true;
  return Boolean(env.FIREBASE_CLIENT_EMAIL?.trim() && env.FIREBASE_PRIVATE_KEY?.trim());
}

export function getContactRateLimitStore(
  env: Record<string, string | undefined> = process.env,
): ContactRateLimitStore {
  if (defaultStore) return defaultStore;
  if (shouldUseFirestoreContactRateLimitStore(env)) {
    defaultStore = new FirestoreContactRateLimitStore(async () => {
      const { adminDb } = await import("./firebaseAdmin");
      return adminDb as unknown as ContactRateLimitFirestore;
    });
    return defaultStore;
  }
  defaultStore = memoryStore;
  return defaultStore;
}

export function resetContactRateLimitStoreForTests(): void {
  defaultStore = null;
}

export { MemoryContactRateLimitStore };
