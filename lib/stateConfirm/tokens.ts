import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43,128}$/;

export function generateTestToken(): string {
  return randomBytes(32).toString("base64url");
}

export function isTokenShape(value: string): boolean {
  return TOKEN_PATTERN.test(value);
}

export function readTokenParam(value: string | string[] | undefined | null): string | null {
  if (typeof value !== "string") return null;
  const token = value.trim();
  return isTokenShape(token) ? token : null;
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function tokensMatch(left: unknown, right: string): boolean {
  if (typeof left !== "string") return false;
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
