import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { normalizePortalEmail } from "./portalGrantToken";

export const CODE_TTL_MS = 10 * 60 * 1000;
export const LOCKOUT_MS = 15 * 60 * 1000;
export const MAX_ATTEMPTS = 5;
export const RESEND_COOLDOWN_MS = 60 * 1000;

export type VerificationRecord = {
  codeHash: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
  lockedUntil: number;
};

export type PortalVerificationStore = {
  get(email: string): Promise<VerificationRecord | null>;
  set(email: string, record: VerificationRecord): Promise<void>;
  delete(email: string): Promise<void>;
  transact<T>(
    email: string,
    updater: (record: VerificationRecord | null) => {
      record: VerificationRecord | null;
      result: T;
    },
  ): Promise<T>;
};

export type SendCodeDecision =
  | { ok: true }
  | { ok: false; status: number; error: string };

export type VerifyCodeDecision =
  | { ok: true; email: string }
  | { ok: false; status: number; error: string };

export function hashPortalVerificationCode(email: string, code: string): string {
  return createHash("sha256").update(`${email}:${code.trim()}`).digest("hex");
}

function cloneRecord(record: VerificationRecord): VerificationRecord {
  return { ...record };
}

export class MemoryPortalVerificationStore implements PortalVerificationStore {
  private records = new Map<string, VerificationRecord>();

  async get(email: string): Promise<VerificationRecord | null> {
    const record = this.records.get(email);
    return record ? cloneRecord(record) : null;
  }

  async set(email: string, record: VerificationRecord): Promise<void> {
    this.records.set(email, cloneRecord(record));
  }

  async delete(email: string): Promise<void> {
    this.records.delete(email);
  }

  async transact<T>(
    email: string,
    updater: (record: VerificationRecord | null) => {
      record: VerificationRecord | null;
      result: T;
    },
  ): Promise<T> {
    const current = this.records.get(email);
    const outcome = updater(current ? cloneRecord(current) : null);
    if (outcome.record) {
      this.records.set(email, cloneRecord(outcome.record));
    } else {
      this.records.delete(email);
    }
    return outcome.result;
  }

  cleanup(now: number): void {
    for (const [email, record] of this.records.entries()) {
      const lockActive = record.lockedUntil > now;
      const codeActive = record.expiresAt > now;
      if (!lockActive && !codeActive) {
        this.records.delete(email);
      }
    }
  }
}

export const portalVerificationStore = new MemoryPortalVerificationStore();

const cleanupTimer = setInterval(() => {
  portalVerificationStore.cleanup(Date.now());
}, 10 * 60 * 1000);
cleanupTimer.unref?.();

export function generatePortalVerificationCode(): string {
  return randomInt(100000, 1000000).toString();
}

export function hashesMatch(providedHash: string, expectedHash: string): boolean {
  const left = Buffer.from(providedHash, "utf8");
  const right = Buffer.from(expectedHash, "utf8");
  const length = Math.max(left.length, right.length, 1);
  const a = Buffer.alloc(length);
  const b = Buffer.alloc(length);
  left.copy(a);
  right.copy(b);
  return timingSafeEqual(a, b) && left.length === right.length;
}

export function codesMatch(provided: unknown, expected: string): boolean {
  if (typeof provided !== "string") return false;
  const left = Buffer.from(provided.trim(), "utf8");
  const right = Buffer.from(expected, "utf8");
  const length = Math.max(left.length, right.length, 1);
  const a = Buffer.alloc(length);
  const b = Buffer.alloc(length);
  left.copy(a);
  right.copy(b);
  return timingSafeEqual(a, b) && left.length === right.length;
}

function isLocked(record: VerificationRecord, now: number): boolean {
  return record.lockedUntil > now;
}

export async function evaluateSendCode(
  store: PortalVerificationStore,
  email: unknown,
  now = Date.now(),
): Promise<SendCodeDecision> {
  const normalized = normalizePortalEmail(email);
  if (!normalized) {
    return { ok: false, status: 400, error: "Valid email is required" };
  }

  const existing = await store.get(normalized);
  if (existing && isLocked(existing, now)) {
    return {
      ok: false,
      status: 429,
      error: "Too many failed attempts. Please request a new code.",
    };
  }

  if (existing && now - existing.lastSentAt < RESEND_COOLDOWN_MS) {
    return {
      ok: false,
      status: 429,
      error: "Please wait at least 1 minute before requesting a new code.",
    };
  }

  return { ok: true };
}

export async function storeIssuedCode(
  store: PortalVerificationStore,
  email: string,
  code: string,
  now = Date.now(),
): Promise<void> {
  const normalized = normalizePortalEmail(email);
  if (!normalized) {
    throw new Error("Valid email is required");
  }
  await store.set(normalized, {
    codeHash: hashPortalVerificationCode(normalized, code),
    expiresAt: now + CODE_TTL_MS,
    attempts: 0,
    lastSentAt: now,
    lockedUntil: 0,
  });
}

export async function recordSendAttempt(
  store: PortalVerificationStore,
  email: string,
  now = Date.now(),
): Promise<void> {
  const normalized = normalizePortalEmail(email);
  if (!normalized) {
    throw new Error("Valid email is required");
  }
  const existing = await store.get(normalized);
  await store.set(normalized, {
    codeHash: existing?.codeHash ?? "",
    expiresAt: existing?.expiresAt ?? 0,
    attempts: existing?.attempts ?? 0,
    lastSentAt: now,
    lockedUntil: existing?.lockedUntil ?? 0,
  });
}

function consumeDecision(
  stored: VerificationRecord | null,
  email: string,
  code: unknown,
  now: number,
): { record: VerificationRecord | null; result: VerifyCodeDecision } {
  if (typeof code !== "string" || !code.trim()) {
    return {
      record: stored,
      result: { ok: false, status: 400, error: "Verification code is required." },
    };
  }

  if (!stored) {
    return {
      record: null,
      result: {
        ok: false,
        status: 400,
        error: "No verification code found. Please request a new one.",
      },
    };
  }

  if (isLocked(stored, now)) {
    return {
      record: stored,
      result: {
        ok: false,
        status: 429,
        error: "Too many failed attempts. Please request a new code.",
      },
    };
  }

  if (now > stored.expiresAt || !stored.codeHash) {
    return {
      record: null,
      result: {
        ok: false,
        status: 400,
        error: stored && now > stored.expiresAt
          ? "Code has expired. Please request a new one."
          : "No verification code found. Please request a new one.",
      },
    };
  }

  const providedHash = hashPortalVerificationCode(email, code);
  if (!hashesMatch(providedHash, stored.codeHash)) {
    const attempts = stored.attempts + 1;
    const lockedUntil = attempts >= MAX_ATTEMPTS ? now + LOCKOUT_MS : stored.lockedUntil;
    const next = {
      ...stored,
      attempts,
      lockedUntil,
    };
    if (attempts >= MAX_ATTEMPTS) {
      return {
        record: next,
        result: {
          ok: false,
          status: 429,
          error: "Too many failed attempts. Please request a new code.",
        },
      };
    }
    return {
      record: next,
      result: { ok: false, status: 400, error: "Invalid code. Please try again." },
    };
  }

  return { record: null, result: { ok: true, email } };
}

export async function consumeVerificationCode(
  store: PortalVerificationStore,
  email: unknown,
  code: unknown,
  now = Date.now(),
): Promise<VerifyCodeDecision> {
  const normalized = normalizePortalEmail(email);
  if (!normalized) {
    return { ok: false, status: 400, error: "Valid email is required" };
  }
  if (typeof code !== "string" || !code.trim()) {
    return { ok: false, status: 400, error: "Verification code is required." };
  }

  return store.transact(normalized, (stored) => consumeDecision(stored, normalized, code, now));
}
