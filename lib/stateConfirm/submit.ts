import { isAllowedStateCode } from "./allowlist";
import { COPY, PAGE_VERSION } from "./copy";
import {
  DEFAULT_RATE_LIMITS,
  type RateLimiter,
  type RateLimitSettings,
  ipRateKey,
  sharedRateLimiter,
  tokenRateKey,
} from "./rateLimit";
import { normalizeIp } from "./security";
import type { StateConfirmStore } from "./store";
import { readTokenParam } from "./tokens";

export type SubmitResult =
  | { status: "saved" }
  | { status: "disabled" }
  | { status: "rejected"; message: string };

export type SubmitInput = {
  enabled: boolean;
  token: string | null;
  value: string | null;
  ip: string | null;
  now: Date;
  https: boolean;
  store: StateConfirmStore;
  pageVersion?: string;
  limits?: RateLimitSettings;
  limiter?: RateLimiter;
};

export async function submitStateConfirmation(input: SubmitInput): Promise<SubmitResult> {
  if (!input.enabled) return { status: "disabled" };
  if (!input.https) return { status: "rejected", message: COPY.insecure };

  const limits = input.limits ?? DEFAULT_RATE_LIMITS;
  const limiter = input.limiter ?? sharedRateLimiter();
  const now = input.now.getTime();
  const ip = normalizeIp(input.ip);
  if (ip && !limiter.allow(ipRateKey(ip), limits.ipLimit, limits.windowMs, now)) {
    return { status: "rejected", message: COPY.rateLimited };
  }

  const token = readTokenParam(input.token);
  if (!token) return { status: "rejected", message: COPY.tokenRejected };
  if (!limiter.allow(tokenRateKey(token), limits.tokenLimit, limits.windowMs, now)) {
    return { status: "rejected", message: COPY.rateLimited };
  }

  const value = input.value?.trim() ?? "";
  if (!isAllowedStateCode(value)) return { status: "rejected", message: COPY.invalidValue };

  const outcome = await input.store.save({
    token,
    value,
    timestamp: input.now.toISOString(),
    pageVersion: input.pageVersion ?? PAGE_VERSION,
  });

  if (outcome === "saved") return { status: "saved" };
  if (outcome === "unavailable") return { status: "rejected", message: COPY.unavailable };
  return { status: "rejected", message: COPY.tokenRejected };
}
