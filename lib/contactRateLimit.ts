import { createHash } from "node:crypto";

export const CONTACT_RATE_LIMIT_COLLECTION = "contact_rate_limits";
export const RATE_LIMIT_WINDOW_15M_MS = 15 * 60 * 1000;
export const RATE_LIMIT_WINDOW_24H_MS = 24 * 60 * 60 * 1000;
export const RATE_LIMIT_MAX_15M = 5;
export const RATE_LIMIT_MAX_24H = 15;
export const RATE_LIMIT_ERROR =
  "Too many contact form submissions. Please wait and try again.";

export type ContactRateLimitRecord = {
  timestamps: number[];
};

export type ContactRateLimitDecision =
  | { ok: true }
  | { ok: false; retryAfterSeconds: number };

export type ContactRateLimitStore = {
  transact<T>(
    ipHash: string,
    updater: (record: ContactRateLimitRecord | null) => {
      record: ContactRateLimitRecord | null;
      result: T;
    },
  ): Promise<T>;
};

export function hashContactClientIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex");
}

export function extractContactClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

function cloneRecord(record: ContactRateLimitRecord): ContactRateLimitRecord {
  return { timestamps: [...record.timestamps] };
}

function pruneTimestamps(timestamps: number[], now: number): number[] {
  return timestamps.filter((stamp) => now - stamp < RATE_LIMIT_WINDOW_24H_MS);
}

function retryAfterSeconds(timestamps: number[], now: number): number {
  const recent15 = timestamps
    .filter((stamp) => now - stamp < RATE_LIMIT_WINDOW_15M_MS)
    .sort((a, b) => a - b);
  const recent24 = [...timestamps].sort((a, b) => a - b);
  let waitMs = 1000;
  if (recent15.length >= RATE_LIMIT_MAX_15M && recent15[0] !== undefined) {
    waitMs = Math.max(waitMs, recent15[0] + RATE_LIMIT_WINDOW_15M_MS - now);
  }
  if (recent24.length >= RATE_LIMIT_MAX_24H && recent24[0] !== undefined) {
    waitMs = Math.max(waitMs, recent24[0] + RATE_LIMIT_WINDOW_24H_MS - now);
  }
  return Math.max(1, Math.ceil(waitMs / 1000));
}

export function evaluateContactRateLimit(
  record: ContactRateLimitRecord | null,
  now: number,
): { record: ContactRateLimitRecord; decision: ContactRateLimitDecision } {
  const timestamps = pruneTimestamps(record?.timestamps ?? [], now);
  const count15 = timestamps.filter((stamp) => now - stamp < RATE_LIMIT_WINDOW_15M_MS).length;
  const count24 = timestamps.length;
  if (count15 >= RATE_LIMIT_MAX_15M || count24 >= RATE_LIMIT_MAX_24H) {
    return {
      record: { timestamps },
      decision: { ok: false, retryAfterSeconds: retryAfterSeconds(timestamps, now) },
    };
  }
  return {
    record: { timestamps: [...timestamps, now] },
    decision: { ok: true },
  };
}

export class MemoryContactRateLimitStore implements ContactRateLimitStore {
  private records = new Map<string, ContactRateLimitRecord>();

  async transact<T>(
    ipHash: string,
    updater: (record: ContactRateLimitRecord | null) => {
      record: ContactRateLimitRecord | null;
      result: T;
    },
  ): Promise<T> {
    const current = this.records.get(ipHash);
    const outcome = updater(current ? cloneRecord(current) : null);
    if (outcome.record) {
      this.records.set(ipHash, cloneRecord(outcome.record));
    } else {
      this.records.delete(ipHash);
    }
    return outcome.result;
  }

  snapshot(ipHash: string): ContactRateLimitRecord | null {
    const record = this.records.get(ipHash);
    return record ? cloneRecord(record) : null;
  }
}

export async function consumeContactRateLimit(
  store: ContactRateLimitStore,
  ipHash: string,
  now = Date.now(),
): Promise<ContactRateLimitDecision> {
  return store.transact(ipHash, (current) => {
    const outcome = evaluateContactRateLimit(current, now);
    return { record: outcome.record, result: outcome.decision };
  });
}
