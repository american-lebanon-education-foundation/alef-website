import type { Firestore } from "firebase-admin/firestore";
import { isAllowedStateCode } from "./allowlist";
import { readEnv, type EnvSource } from "./env";
import type { SaveResult, StateConfirmRecord, StateConfirmStore, TokenLookup } from "./store";
import { hashToken, isTokenShape, tokensMatch } from "./tokens";

export const FIREBASE_PROJECT_ENV = ["STATE", "CONFIRM", "FIREBASE", "PROJECT", "ID"].join("_");
export const FIREBASE_EMAIL_ENV = ["STATE", "CONFIRM", "FIREBASE", "CLIENT", "EMAIL"].join("_");
export const FIREBASE_KEY_ENV = ["STATE", "CONFIRM", "FIREBASE", "PRIVATE", "KEY"].join("_");

export const ISSUED_COLLECTION = "stateConfirmIssued";
export const STAGED_COLLECTION = "stateConfirmStaged";

export type FirestoreConfig = {
  projectId: string;
  clientEmail: string;
  privateKey: string;
};

function normalizePrivateKey(value: string): string {
  let key = value.trim();
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1);
  }
  return key.replace(/\\n/g, "\n");
}

export function readFirestoreConfig(env: EnvSource): FirestoreConfig | null {
  const projectId = readEnv(env, FIREBASE_PROJECT_ENV);
  const clientEmail = readEnv(env, FIREBASE_EMAIL_ENV);
  const privateKeyRaw = readEnv(env, FIREBASE_KEY_ENV);
  if (!projectId || !clientEmail || !privateKeyRaw) return null;
  const privateKey = normalizePrivateKey(privateKeyRaw);
  if (!privateKey.includes("BEGIN PRIVATE KEY")) return null;
  return { projectId, clientEmail, privateKey };
}

export class FirestoreStateConfirmStore implements StateConfirmStore {
  private readonly config: FirestoreConfig;
  private dbPromise: Promise<Firestore> | null = null;

  constructor(config: FirestoreConfig) {
    this.config = config;
  }

  private database(): Promise<Firestore> {
    if (!this.dbPromise) {
      this.dbPromise = this.open().catch((error: unknown) => {
        this.dbPromise = null;
        throw error;
      });
    }
    return this.dbPromise;
  }

  private async open(): Promise<Firestore> {
    const { cert, getApps, initializeApp } = await import("firebase-admin/app");
    const { getFirestore } = await import("firebase-admin/firestore");
    const name = "stateConfirm";
    const existing = getApps().find((app) => app.name === name);
    const app =
      existing ??
      initializeApp(
        {
          credential: cert({
            projectId: this.config.projectId,
            clientEmail: this.config.clientEmail,
            privateKey: this.config.privateKey,
          }),
        },
        name
      );
    return getFirestore(app);
  }

  async lookup(token: string): Promise<TokenLookup> {
    if (!isTokenShape(token)) return "missing";
    try {
      const db = await this.database();
      const id = hashToken(token);
      const staged = await db.collection(STAGED_COLLECTION).doc(id).get();
      if (staged.exists && tokensMatch(staged.data()?.token, token)) return "used";
      const issued = await db.collection(ISSUED_COLLECTION).doc(id).get();
      if (issued.exists && tokensMatch(issued.data()?.token, token)) return "issued";
      return "missing";
    } catch {
      console.error("State confirm datastore is unavailable.");
      return "unavailable";
    }
  }

  async save(record: StateConfirmRecord): Promise<SaveResult> {
    if (!isTokenShape(record.token)) return "missing";
    if (!isAllowedStateCode(record.value)) return "unavailable";
    try {
      const db = await this.database();
      const id = hashToken(record.token);
      const stagedRef = db.collection(STAGED_COLLECTION).doc(id);
      const issuedRef = db.collection(ISSUED_COLLECTION).doc(id);
      return await db.runTransaction(async (tx) => {
        const staged = await tx.get(stagedRef);
        if (staged.exists) return "used";
        const issued = await tx.get(issuedRef);
        if (!issued.exists || !tokensMatch(issued.data()?.token, record.token)) return "missing";
        tx.set(stagedRef, {
          token: record.token,
          value: record.value,
          timestamp: record.timestamp,
          pageVersion: record.pageVersion,
        });
        tx.delete(issuedRef);
        return "saved";
      });
    } catch {
      console.error("State confirm datastore is unavailable.");
      return "unavailable";
    }
  }

  async issueTestToken(token: string): Promise<boolean> {
    if (!isTokenShape(token)) return false;
    try {
      const db = await this.database();
      await db.collection(ISSUED_COLLECTION).doc(hashToken(token)).create({
        token,
        testToken: true,
      });
      return true;
    } catch {
      console.error("State confirm datastore is unavailable.");
      return false;
    }
  }
}
