import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const PORTAL_GRANT_TTL_MS = 15 * 60 * 1000;
export const PORTAL_GRANT_PURPOSE = "billing_portal";

export type PortalGrantPayload = {
  email: string;
  exp: number;
  purpose: typeof PORTAL_GRANT_PURPOSE;
  nonce: string;
};

export type PortalGrantVerification =
  | { ok: true; payload: PortalGrantPayload }
  | { ok: false; reason: "malformed" | "invalid" | "expired" | "unconfigured" };

const MAX_TOKEN_LENGTH = 4096;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function portalGrantSecret(
  env: Record<string, string | undefined> = process.env,
): string | null {
  const secret = env.PORTAL_GRANT_SECRET?.trim();
  return secret || null;
}

export function normalizePortalEmail(email: unknown): string | null {
  if (typeof email !== "string") return null;
  const normalized = email.toLowerCase().trim();
  if (!normalized || normalized.length > 320 || !EMAIL_PATTERN.test(normalized)) {
    return null;
  }
  return normalized;
}

function validPayload(value: unknown): value is PortalGrantPayload {
  if (!value || typeof value !== "object") return false;
  const payload = value as Record<string, unknown>;
  return (
    typeof payload.email === "string" &&
    normalizePortalEmail(payload.email) === payload.email &&
    typeof payload.exp === "number" &&
    Number.isFinite(payload.exp) &&
    payload.purpose === PORTAL_GRANT_PURPOSE &&
    typeof payload.nonce === "string" &&
    /^[A-Za-z0-9_-]{16,64}$/.test(payload.nonce)
  );
}

function decodeBase64Url(value: string): Buffer | null {
  if (!value || value.length > MAX_TOKEN_LENGTH) return null;
  try {
    const bytes = Buffer.from(value, "base64url");
    if (bytes.length === 0 || bytes.toString("base64url") !== value) return null;
    return bytes;
  } catch {
    return null;
  }
}

function signaturesMatch(actual: Buffer, expected: Buffer): boolean {
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function signPortalGrantToken(input: {
  email: string;
  secret: string;
  now?: number;
  nonce?: string;
}): string {
  const email = normalizePortalEmail(input.email);
  const now = input.now ?? Date.now();
  const nonce = input.nonce ?? randomBytes(16).toString("base64url");
  if (!input.secret || !email) {
    throw new Error("Invalid portal grant payload.");
  }
  const payload: PortalGrantPayload = {
    email,
    exp: now + PORTAL_GRANT_TTL_MS,
    purpose: PORTAL_GRANT_PURPOSE,
    nonce,
  };
  if (!validPayload(payload)) {
    throw new Error("Invalid portal grant payload.");
  }
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = createHmac("sha256", input.secret).update(body).digest("base64url");
  return `${body}.${mac}`;
}

export function verifyPortalGrantToken(
  token: unknown,
  secret: string | null,
  now = Date.now(),
): PortalGrantVerification {
  try {
    if (!secret) return { ok: false, reason: "unconfigured" };
    if (typeof token !== "string") return { ok: false, reason: "malformed" };
    if (token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
      return { ok: false, reason: "malformed" };
    }
    const parts = token.split(".");
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      return { ok: false, reason: "malformed" };
    }
    const [body, mac] = parts;
    const expected = createHmac("sha256", secret).update(body).digest();
    const actual = decodeBase64Url(mac);
    if (!actual || !signaturesMatch(actual, expected)) {
      return { ok: false, reason: "invalid" };
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    } catch {
      return { ok: false, reason: "malformed" };
    }
    if (!validPayload(parsed)) return { ok: false, reason: "malformed" };
    if (parsed.exp <= now) return { ok: false, reason: "expired" };
    if (parsed.exp > now + PORTAL_GRANT_TTL_MS + 60_000) {
      return { ok: false, reason: "invalid" };
    }
    return { ok: true, payload: parsed };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}
