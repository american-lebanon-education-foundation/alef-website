export const SANITY_FETCH_MAX_RETRIES = 3;

const TRANSIENT_PATTERN = /UND_ERR_SOCKET|ECONNRESET|ETIMEDOUT|fetch failed/i;

export type SanityFetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export function isTransientSanityError(error: unknown): boolean {
  if (!error) return false;
  if (typeof error === "string") return TRANSIENT_PATTERN.test(error);
  if (error instanceof Error) {
    if (TRANSIENT_PATTERN.test(error.message) || TRANSIENT_PATTERN.test(error.name)) return true;
    const code = (error as Error & { code?: unknown; cause?: unknown }).code;
    if (typeof code === "string" && TRANSIENT_PATTERN.test(code)) return true;
    const cause = (error as Error & { cause?: unknown }).cause;
    if (cause && cause !== error) return isTransientSanityError(cause);
  }
  if (typeof error === "object") {
    const code = (error as { code?: unknown }).code;
    if (typeof code === "string" && TRANSIENT_PATTERN.test(code)) return true;
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && TRANSIENT_PATTERN.test(message)) return true;
  }
  return false;
}

export function sanityRetryDelayMs(attemptIndex: number): number {
  return 150 * 2 ** attemptIndex;
}

export async function retrySanityOperation<T>(
  operation: () => Promise<T>,
  options?: {
    maxRetries?: number;
    sleep?: (ms: number) => Promise<void>;
  },
): Promise<T> {
  const maxRetries = options?.maxRetries ?? SANITY_FETCH_MAX_RETRIES;
  const sleep = options?.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));

  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (!isTransientSanityError(error) || attempt === maxRetries) {
        throw error;
      }
      await sleep(sanityRetryDelayMs(attempt));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Sanity fetch failed");
}

export async function sanityFetchWithRetry(
  input: RequestInfo | URL,
  init?: RequestInit,
  options?: {
    fetchImpl?: SanityFetchLike;
    maxRetries?: number;
    sleep?: (ms: number) => Promise<void>;
  },
): Promise<Response> {
  const fetchImpl = options?.fetchImpl ?? fetch;
  return retrySanityOperation(() => fetchImpl(input, init), options);
}
