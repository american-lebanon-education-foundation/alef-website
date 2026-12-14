import { createHmac, timingSafeEqual } from "node:crypto";
import { normalizeEmail } from "./donorAuth";

const PREFIX = "pg1";
const DEFAULT_TTL_MS = 10 * 60 * 1000;

export function portalGrantSecretFrom(value: string | undefined): string | null {
  const key = value?.replace(/\\n/g, "\n").trim();
  if (!key) return null;
  return key;
}

export function selectPortalGrantSecret(
  dedicated: string | undefined,
  fallback: string | undefined,
): string | null {
  return portalGrantSecretFrom(dedicated) ?? portalGrantSecretFrom(fallback);
}

export function portalGrantSecret(): string | null {
  return selectPortalGrantSecret(process.env.PORTAL_GRANT_SECRET, process.env.FIREBASE_PRIVATE_KEY);
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function signaturesMatch(provided: string, expected: string): boolean {
  const providedBuf = Buffer.from(provided);
  const expectedBuf = Buffer.from(expected);
  if (providedBuf.length === 0 || providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return timingSafeEqual(providedBuf, expectedBuf);
}

export function createPortalGrant(
  email: string,
  secret: string,
  nowMs = Date.now(),
  ttlMs = DEFAULT_TTL_MS,
): string {
  const payload = Buffer.from(
    JSON.stringify({ email: normalizeEmail(email), exp: nowMs + ttlMs }),
    "utf8",
  ).toString("base64url");
  return `${PREFIX}.${payload}.${sign(payload, secret)}`;
}

export function readPortalGrant(
  token: string,
  secret: string,
  nowMs = Date.now(),
): { email: string } | null {
  if (!secret) return null;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== PREFIX) return null;
  const payload = parts[1];
  const signature = parts[2];
  if (!payload || !signature || !signaturesMatch(signature, sign(payload, secret))) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      email?: unknown;
      exp?: unknown;
    };
    if (typeof data.email !== "string" || typeof data.exp !== "number") return null;
    if (!Number.isFinite(data.exp) || data.exp <= nowMs) return null;
    const email = normalizeEmail(data.email);
    if (!email.includes("@")) return null;
    return { email };
  } catch {
    return null;
  }
}
