import { randomInt, timingSafeEqual } from "node:crypto";
import { normalizePortalEmail } from "./portalGrantToken";

export const CODE_TTL_MS = 10 * 60 * 1000;
export const LOCKOUT_MS = 15 * 60 * 1000;
export const MAX_ATTEMPTS = 5;
export const RESEND_COOLDOWN_MS = 60 * 1000;

export type VerificationRecord = {
  code: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
  lockedUntil: number;
};

export type PortalVerificationStore = {
  get(email: string): VerificationRecord | null;
  set(email: string, record: VerificationRecord): void;
  delete(email: string): void;
};

export type SendCodeDecision =
  | { ok: true }
  | { ok: false; status: number; error: string };

export type VerifyCodeDecision =
  | { ok: true; email: string }
  | { ok: false; status: number; error: string };

export class MemoryPortalVerificationStore implements PortalVerificationStore {
  private records = new Map<string, VerificationRecord>();

  get(email: string): VerificationRecord | null {
    return this.records.get(email) ?? null;
  }

  set(email: string, record: VerificationRecord): void {
    this.records.set(email, { ...record });
  }

  delete(email: string): void {
    this.records.delete(email);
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

export function evaluateSendCode(
  store: PortalVerificationStore,
  email: unknown,
  now = Date.now(),
): SendCodeDecision {
  const normalized = normalizePortalEmail(email);
  if (!normalized) {
    return { ok: false, status: 400, error: "Valid email is required" };
  }

  const existing = store.get(normalized);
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

export function storeIssuedCode(
  store: PortalVerificationStore,
  email: string,
  code: string,
  now = Date.now(),
): void {
  const normalized = normalizePortalEmail(email);
  if (!normalized) {
    throw new Error("Valid email is required");
  }
  store.set(normalized, {
    code,
    expiresAt: now + CODE_TTL_MS,
    attempts: 0,
    lastSentAt: now,
    lockedUntil: 0,
  });
}

export function consumeVerificationCode(
  store: PortalVerificationStore,
  email: unknown,
  code: unknown,
  now = Date.now(),
): VerifyCodeDecision {
  const normalized = normalizePortalEmail(email);
  if (!normalized) {
    return { ok: false, status: 400, error: "Valid email is required" };
  }
  if (typeof code !== "string" || !code.trim()) {
    return { ok: false, status: 400, error: "Verification code is required." };
  }

  const stored = store.get(normalized);
  if (!stored) {
    return {
      ok: false,
      status: 400,
      error: "No verification code found. Please request a new one.",
    };
  }

  if (isLocked(stored, now)) {
    return {
      ok: false,
      status: 429,
      error: "Too many failed attempts. Please request a new code.",
    };
  }

  if (now > stored.expiresAt) {
    store.delete(normalized);
    return {
      ok: false,
      status: 400,
      error: "Code has expired. Please request a new one.",
    };
  }

  if (!codesMatch(code, stored.code)) {
    const attempts = stored.attempts + 1;
    const lockedUntil = attempts >= MAX_ATTEMPTS ? now + LOCKOUT_MS : stored.lockedUntil;
    store.set(normalized, {
      ...stored,
      attempts,
      lockedUntil,
    });
    if (attempts >= MAX_ATTEMPTS) {
      return {
        ok: false,
        status: 429,
        error: "Too many failed attempts. Please request a new code.",
      };
    }
    return { ok: false, status: 400, error: "Invalid code. Please try again." };
  }

  store.delete(normalized);
  return { ok: true, email: normalized };
}
