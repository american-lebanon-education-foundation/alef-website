import { createHash, createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { normalizeEmail } from "./donorAuth";

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_INTERVAL_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

export const CODE_SENT_BODY = { success: true, message: "Verification code sent." };
export const WAIT_BODY = { error: "Please wait at least 1 minute before requesting a new code." };
export const CODE_REQUIRED_BODY = { error: "Verification code is required." };
export const EXPIRED_BODY = { error: "Code has expired. Please request a new one." };
export const TOO_MANY_BODY = { error: "Too many failed attempts. Please request a new code." };
export const INVALID_CODE_BODY = { error: "Invalid code. Please try again." };

export type CodeRecord = {
  codeHash: string | null;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
};

export type PortalDecision = {
  status: number;
  body: Record<string, unknown>;
  write: CodeRecord | null;
  remove: boolean;
  deliverCode: string | null;
};

export function generatePortalCode(nextInt: (min: number, max: number) => number = randomInt): string {
  return nextInt(100000, 1000000).toString();
}

export function hashPortalCode(code: string, secret: string): string {
  return createHmac("sha256", secret).update(code).digest("base64url");
}

export function portalVerificationDocId(email: string): string {
  return createHash("sha256").update(normalizeEmail(email)).digest("hex");
}

export function readCodeRecord(data: unknown): CodeRecord | null {
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;
  if (typeof record.expiresAt !== "number" || !Number.isFinite(record.expiresAt)) return null;
  if (typeof record.attempts !== "number" || !Number.isFinite(record.attempts)) return null;
  if (typeof record.lastSentAt !== "number" || !Number.isFinite(record.lastSentAt)) return null;
  if (record.codeHash !== null && typeof record.codeHash !== "string") return null;
  return {
    codeHash: typeof record.codeHash === "string" ? record.codeHash : null,
    expiresAt: record.expiresAt,
    attempts: record.attempts,
    lastSentAt: record.lastSentAt,
  };
}

function hashesMatch(provided: string, expected: string): boolean {
  const providedBuf = Buffer.from(provided);
  const expectedBuf = Buffer.from(expected);
  if (providedBuf.length === 0 || providedBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(providedBuf, expectedBuf);
}

function unchanged(status: number, body: Record<string, unknown>): PortalDecision {
  return { status, body, write: null, remove: false, deliverCode: null };
}

export function decidePortalSend(input: {
  now: number;
  isDonor: boolean;
  existing: CodeRecord | null;
  secret: string;
  nextCode: string;
}): PortalDecision {
  if (input.existing && input.now - input.existing.lastSentAt < RESEND_INTERVAL_MS) {
    return unchanged(429, WAIT_BODY);
  }

  const deliverCode = input.isDonor ? input.nextCode : null;
  return {
    status: 200,
    body: CODE_SENT_BODY,
    write: {
      codeHash: deliverCode ? hashPortalCode(deliverCode, input.secret) : null,
      expiresAt: input.now + CODE_TTL_MS,
      attempts: 0,
      lastSentAt: input.now,
    },
    remove: false,
    deliverCode,
  };
}

export function decidePortalVerify(input: {
  now: number;
  existing: CodeRecord | null;
  secret: string;
  submittedCode: string;
}): PortalDecision {
  const submitted = input.submittedCode.trim();
  if (!submitted) return unchanged(400, CODE_REQUIRED_BODY);
  if (!input.existing) return unchanged(400, INVALID_CODE_BODY);
  if (input.now > input.existing.expiresAt) {
    return { status: 400, body: EXPIRED_BODY, write: null, remove: true, deliverCode: null };
  }
  if (input.existing.attempts >= MAX_ATTEMPTS) {
    return { status: 429, body: TOO_MANY_BODY, write: null, remove: true, deliverCode: null };
  }

  const submittedHash = hashPortalCode(submitted.slice(0, 32), input.secret);
  const matches = input.existing.codeHash !== null && hashesMatch(submittedHash, input.existing.codeHash);
  if (!matches) {
    return {
      status: 400,
      body: INVALID_CODE_BODY,
      write: { ...input.existing, attempts: input.existing.attempts + 1 },
      remove: false,
      deliverCode: null,
    };
  }

  return { status: 200, body: { verified: true }, write: null, remove: true, deliverCode: null };
}
