import { isAllowedStateCode } from "./allowlist";
import type { EnvSource } from "./env";
import { isTokenShape, tokensMatch } from "./tokens";
import { FirestoreStateConfirmStore, readFirestoreConfig } from "./firestoreStore";

export type StateConfirmRecord = {
  token: string;
  value: string;
  timestamp: string;
  pageVersion: string;
};

export type TokenLookup = "issued" | "missing" | "used" | "unavailable";
export type SaveResult = "saved" | "missing" | "used" | "unavailable";

export interface StateConfirmStore {
  lookup(token: string): Promise<TokenLookup>;
  save(record: StateConfirmRecord): Promise<SaveResult>;
  issueTestToken(token: string): Promise<boolean>;
}

export function storedRecord(record: StateConfirmRecord): StateConfirmRecord {
  return {
    token: record.token,
    value: record.value,
    timestamp: record.timestamp,
    pageVersion: record.pageVersion,
  };
}

export class MemoryStateConfirmStore implements StateConfirmStore {
  readonly records: StateConfirmRecord[] = [];
  private readonly issued = new Set<string>();

  async lookup(token: string): Promise<TokenLookup> {
    if (!isTokenShape(token)) return "missing";
    if (this.records.some((record) => tokensMatch(record.token, token))) return "used";
    if (this.issued.has(token)) return "issued";
    return "missing";
  }

  async save(record: StateConfirmRecord): Promise<SaveResult> {
    if (!isTokenShape(record.token)) return "missing";
    if (!isAllowedStateCode(record.value)) return "unavailable";
    if (this.records.some((existing) => tokensMatch(existing.token, record.token))) return "used";
    if (!this.issued.has(record.token)) return "missing";
    this.issued.delete(record.token);
    this.records.push(storedRecord(record));
    return "saved";
  }

  async issueTestToken(token: string): Promise<boolean> {
    if (!isTokenShape(token)) return false;
    if (this.issued.has(token)) return false;
    if (this.records.some((record) => tokensMatch(record.token, token))) return false;
    this.issued.add(token);
    return true;
  }
}

export class UnavailableStateConfirmStore implements StateConfirmStore {
  async lookup(token: string): Promise<TokenLookup> {
    void token;
    return "unavailable";
  }

  async save(record: StateConfirmRecord): Promise<SaveResult> {
    void record;
    return "unavailable";
  }

  async issueTestToken(token: string): Promise<boolean> {
    void token;
    return false;
  }
}

export function createStateConfirmStore(env: EnvSource = process.env): StateConfirmStore {
  const config = readFirestoreConfig(env);
  if (!config) return new UnavailableStateConfirmStore();
  return new FirestoreStateConfirmStore(config);
}
