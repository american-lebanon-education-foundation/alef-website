import { createHmac, timingSafeEqual } from "node:crypto";
import { isSafeSlug } from "./draftPreview";

export const APPROVAL_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export type ApprovalAction = "approve" | "reject";

export type ApprovalPayload = {
  draftId: string;
  slug: string;
  action: ApprovalAction;
  exp: number;
};

export type ApprovalVerification =
  | { ok: true; payload: ApprovalPayload }
  | { ok: false; reason: "malformed" | "invalid" | "expired" };

// ARTICLE_APPROVAL_SECRET signs review links. If it is unset, DRAFT_PREVIEW_SECRET is used so a
// preview deployment can still send approve and reject links. Set a dedicated secret before production use.
export function approvalSecret(env: Record<string, string | undefined>): string | null {
  const dedicated = env.ARTICLE_APPROVAL_SECRET?.trim();
  if (dedicated) return dedicated;
  const fallback = env.DRAFT_PREVIEW_SECRET?.trim();
  return fallback || null;
}

export function rawDraftId(id: string): string {
  return id.replace(/^drafts\./, "");
}

function validPayload(value: unknown): value is ApprovalPayload {
  if (!value || typeof value !== "object") return false;
  const payload = value as Record<string, unknown>;
  return (
    typeof payload.draftId === "string" &&
    /^[A-Za-z0-9-]{8,80}$/.test(payload.draftId) &&
    !payload.draftId.startsWith("drafts.") &&
    typeof payload.slug === "string" &&
    isSafeSlug(payload.slug) &&
    (payload.action === "approve" || payload.action === "reject") &&
    typeof payload.exp === "number" &&
    Number.isFinite(payload.exp)
  );
}

function decodeBase64Url(value: string): Buffer | null {
  try {
    const bytes = Buffer.from(value, "base64url");
    if (bytes.length === 0 || bytes.toString("base64url") !== value) return null;
    return bytes;
  } catch {
    return null;
  }
}

export function signApprovalToken(input: {
  draftId: string;
  slug: string;
  action: ApprovalAction;
  secret: string;
  now?: number;
}): string {
  const now = input.now ?? Date.now();
  const payload: ApprovalPayload = {
    draftId: rawDraftId(input.draftId),
    slug: input.slug,
    action: input.action,
    exp: now + APPROVAL_TTL_MS,
  };
  if (!input.secret || !validPayload(payload)) {
    throw new Error("Invalid approval payload.");
  }
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = createHmac("sha256", input.secret).update(body).digest("base64url");
  return `${body}.${mac}`;
}

export function verifyApprovalToken(token: string, secret: string, now = Date.now()): ApprovalVerification {
  if (!secret) return { ok: false, reason: "invalid" };
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return { ok: false, reason: "malformed" };
  const [body, mac] = parts;
  const expected = createHmac("sha256", secret).update(body).digest();
  const actual = decodeBase64Url(mac);
  if (!actual || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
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
  if (parsed.exp > now + APPROVAL_TTL_MS + 60_000) return { ok: false, reason: "invalid" };
  return { ok: true, payload: parsed };
}
