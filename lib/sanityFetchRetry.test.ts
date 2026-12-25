import assert from "node:assert/strict";
import test from "node:test";
import {
  isTransientSanityError,
  retrySanityOperation,
  sanityFetchWithRetry,
  sanityRetryDelayMs,
} from "./sanityFetchRetry";

test("detects transient Sanity socket and fetch failures", () => {
  assert.equal(isTransientSanityError(new Error("fetch failed")), true);
  assert.equal(isTransientSanityError(Object.assign(new Error("socket"), { code: "UND_ERR_SOCKET" })), true);
  assert.equal(isTransientSanityError(Object.assign(new Error("reset"), { code: "ECONNRESET" })), true);
  assert.equal(isTransientSanityError(Object.assign(new Error("timeout"), { code: "ETIMEDOUT" })), true);
  assert.equal(isTransientSanityError(new Error("GROQ parse error")), false);
});

test("retries transient Sanity fetch errors with bounded backoff", async () => {
  const delays: number[] = [];
  let attempts = 0;
  const response = await sanityFetchWithRetry("https://cdn.sanity.io/query", undefined, {
    maxRetries: 3,
    sleep: async (ms) => {
      delays.push(ms);
    },
    fetchImpl: async () => {
      attempts += 1;
      if (attempts < 3) {
        const error = new Error("fetch failed");
        (error as Error & { code?: string }).code = "ECONNRESET";
        throw error;
      }
      return new Response("{}", { status: 200 });
    },
  });

  assert.equal(response.status, 200);
  assert.equal(attempts, 3);
  assert.deepEqual(delays, [sanityRetryDelayMs(0), sanityRetryDelayMs(1)]);
});

test("retries a wrapped Sanity client operation after a socket error", async () => {
  let attempts = 0;
  const result = await retrySanityOperation(
    async () => {
      attempts += 1;
      if (attempts === 1) {
        const error = new Error("fetch failed");
        (error as Error & { code?: string }).code = "UND_ERR_SOCKET";
        throw error;
      }
      return { ok: true };
    },
    { sleep: async () => undefined },
  );
  assert.deepEqual(result, { ok: true });
  assert.equal(attempts, 2);
});

test("does not retry non transient Sanity errors", async () => {
  let attempts = 0;
  await assert.rejects(
    () =>
      sanityFetchWithRetry("https://cdn.sanity.io/query", undefined, {
        fetchImpl: async () => {
          attempts += 1;
          throw new Error("invalid query");
        },
      }),
    /invalid query/,
  );
  assert.equal(attempts, 1);
});
