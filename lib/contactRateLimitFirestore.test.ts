import assert from "node:assert/strict";
import test from "node:test";
import {
  CONTACT_RATE_LIMIT_COLLECTION,
  consumeContactRateLimit,
  hashContactClientIp,
} from "./contactRateLimit";
import {
  FirestoreContactRateLimitStore,
  shouldUseFirestoreContactRateLimitStore,
  type ContactRateLimitDoc,
  type ContactRateLimitFirestore,
} from "./contactRateLimitFirestore";

class FakeDoc implements ContactRateLimitDoc {
  constructor(
    private readonly db: FakeFirestore,
    readonly id: string,
  ) {}

  async get() {
    const data = this.db.docs.get(this.id);
    return {
      exists: Boolean(data),
      data: () => (data ? { ...data } : undefined),
    };
  }

  async set(data: Record<string, unknown>) {
    this.db.docs.set(this.id, { ...data });
  }

  async delete() {
    this.db.docs.delete(this.id);
  }
}

class FakeFirestore implements ContactRateLimitFirestore {
  docs = new Map<string, Record<string, unknown>>();
  collections: string[] = [];

  collection(name: string) {
    this.collections.push(name);
    return {
      doc: (id: string) => new FakeDoc(this, id),
    };
  }

  async runTransaction<T>(
    updateFunction: (tx: {
      get(ref: ContactRateLimitDoc): Promise<{ exists: boolean; data(): Record<string, unknown> | undefined }>;
      set(ref: ContactRateLimitDoc, data: Record<string, unknown>): unknown;
      delete(ref: ContactRateLimitDoc): unknown;
    }) => Promise<T>,
  ): Promise<T> {
    const pending = new Map(this.docs);
    const tx = {
      get: async (ref: ContactRateLimitDoc) => {
        const data = pending.get(ref.id);
        return {
          exists: Boolean(data),
          data: () => (data ? { ...data } : undefined),
        };
      },
      set: (ref: ContactRateLimitDoc, data: Record<string, unknown>) => {
        pending.set(ref.id, { ...data });
      },
      delete: (ref: ContactRateLimitDoc) => {
        pending.delete(ref.id);
      },
    };
    const result = await updateFunction(tx);
    this.docs = pending;
    return result;
  }
}

test("uses Firestore in production and keeps the memory store available for tests", () => {
  assert.equal(shouldUseFirestoreContactRateLimitStore({ NODE_ENV: "production" }), true);
  assert.equal(shouldUseFirestoreContactRateLimitStore({ NODE_ENV: "test" }), false);
  assert.equal(
    shouldUseFirestoreContactRateLimitStore({
      NODE_ENV: "production",
      CONTACT_RATE_LIMIT_STORE: "memory",
    }),
    false,
  );
});

test("stores hashed IP rate limit timestamps in Firestore", async () => {
  const db = new FakeFirestore();
  const store = new FirestoreContactRateLimitStore(() => db);
  const ipHash = hashContactClientIp("203.0.113.10");
  const now = 1_700_000_000_000;
  const decision = await consumeContactRateLimit(store, ipHash, now);
  assert.equal(decision.ok, true);
  assert.equal(db.collections.includes(CONTACT_RATE_LIMIT_COLLECTION), true);
  const stored = db.docs.get(ipHash);
  assert.ok(stored);
  assert.deepEqual(stored.timestamps, [now]);
  assert.equal(JSON.stringify(stored).includes("203.0.113.10"), false);
});
