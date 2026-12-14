import { hashToken } from "./tokens";

export type RateLimitSettings = {
  tokenLimit: number;
  ipLimit: number;
  windowMs: number;
};

export const DEFAULT_RATE_LIMITS: RateLimitSettings = {
  tokenLimit: 5,
  ipLimit: 30,
  windowMs: 10 * 60 * 1000,
};

type Bucket = { count: number; windowStart: number; windowMs: number };

export type RateLimiter = {
  allow(key: string, limit: number, windowMs: number, now: number): boolean;
};

export function createRateLimiter(): RateLimiter {
  const buckets = new Map<string, Bucket>();

  return {
    allow(key, limit, windowMs, now) {
      if (buckets.size > 5000) {
        for (const [bucketKey, bucket] of buckets) {
          if (now - bucket.windowStart >= bucket.windowMs) buckets.delete(bucketKey);
        }
      }

      const existing = buckets.get(key);
      if (!existing || now - existing.windowStart >= existing.windowMs) {
        buckets.set(key, { count: 1, windowStart: now, windowMs });
        return true;
      }
      if (existing.count >= limit) return false;
      existing.count += 1;
      return true;
    },
  };
}

const sharedLimiter = createRateLimiter();

export function sharedRateLimiter(): RateLimiter {
  return sharedLimiter;
}

export function tokenRateKey(token: string): string {
  return `token:${hashToken(token)}`;
}

export function ipRateKey(ip: string): string {
  return `ip:${ip}`;
}
