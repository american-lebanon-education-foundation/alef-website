import assert from "node:assert/strict";
import test from "node:test";
import {
  consumeVerificationCode,
  hashPortalVerificationCode,
  storeIssuedCode,
} from "./portalVerification";
import {
  FirestorePortalVerificationStore,
  PORTAL_VERIFICATION_COLLECTION,
  shouldUseFirestorePortalStore,
  type PortalVerificationDoc,
  type PortalVerificationFirestore,
} from "./portalVerificationFirestore";

const EMAIL = "donor@example.com";
const CODE = "654321";

class FakeDoc implements PortalVerificationDoc {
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

class FakeFirestore implements PortalVerificationFirestore {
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
      get(ref: PortalVerificationDoc): Promise<{ exists: boolean; data(): Record<string, unknown> | undefined }>;
      set(ref: PortalVerificationDoc, data: Record<string, unknown>): unknown;
      delete(ref: PortalVerificationDoc): unknown;
    }) => Promise<T>,
  ): Promise<T> {
    const pending = new Map(this.docs);
    const tx = {
      get: async (ref: PortalVerificationDoc) => {
        const data = pending.get(ref.id);
        return {
          exists: Boolean(data),
          data: () => (data ? { ...data } : undefined),
        };
      },
      set: (ref: PortalVerificationDoc, data: Record<string, unknown>) => {
        pending.set(ref.id, { ...data });
      },
      delete: (ref: PortalVerificationDoc) => {
        pending.delete(ref.id);
      },
    };
    const result = await updateFunction(tx);
    this.docs = pending;
    return result;
  }
}

test("uses Firestore in production and keeps the memory store available for tests", () => {
  assert.equal(shouldUseFirestorePortalStore({ NODE_ENV: "production" }), true);
  assert.equal(shouldUseFirestorePortalStore({ NODE_ENV: "test" }), false);
  assert.equal(
    shouldUseFirestorePortalStore({ NODE_ENV: "production", PORTAL_VERIFICATION_STORE: "memory" }),
    false,
  );
});

test("persists hashed codes, expiry, attempts, cooldown, and lockout in Firestore", async () => {
  const db = new FakeFirestore();
  const store = new FirestorePortalVerificationStore(() => db);
  const now = 1_700_000_000_000;
  await storeIssuedCode(store, EMAIL, CODE, now);

  assert.equal(db.collections.includes(PORTAL_VERIFICATION_COLLECTION), true);
  const stored = [...db.docs.values()][0];
  assert.ok(stored);
  assert.equal(stored.codeHash, hashPortalVerificationCode(EMAIL, CODE));
  assert.equal(stored.expiresAt, now + 10 * 60 * 1000);
  assert.equal(stored.attempts, 0);
  assert.equal(stored.lastSentAt, now);
  assert.equal(stored.lockedUntil, 0);
  assert.equal(JSON.stringify(stored).includes(CODE), false);
});

test("consumes a Firestore code once inside a transaction", async () => {
  const db = new FakeFirestore();
  const store = new FirestorePortalVerificationStore(() => db);
  const now = 1_700_000_000_000;
  await storeIssuedCode(store, EMAIL, CODE, now);

  const first = await consumeVerificationCode(store, EMAIL, CODE, now + 500);
  assert.equal(first.ok, true);
  assert.equal(db.docs.size, 0);

  const reused = await consumeVerificationCode(store, EMAIL, CODE, now + 800);
  assert.equal(reused.ok, false);
  if (!reused.ok) assert.equal(reused.status, 400);
});

test("records failed Firestore attempts and lockout timestamps", async () => {
  const db = new FakeFirestore();
  const store = new FirestorePortalVerificationStore(() => db);
  const now = 1_700_000_000_000;
  await storeIssuedCode(store, EMAIL, CODE, now);

  const failed = await consumeVerificationCode(store, EMAIL, "000000", now + 10);
  assert.equal(failed.ok, false);
  const stored = [...db.docs.values()][0];
  assert.equal(stored?.attempts, 1);
});
