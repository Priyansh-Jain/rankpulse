interface RetryOptions {
  maxRetries?: number;
  baseDelayMs?: number;
  retryableStatuses?: number[];
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxRetries: 3,
  baseDelayMs: 1000,
  retryableStatuses: [408, 429, 500, 502, 503, 504],
};

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function fetchWithRetry(
  input: RequestInfo | URL,
  init?: RequestInit,
  options?: RetryOptions,
): Promise<Response> {
  const { maxRetries, baseDelayMs, retryableStatuses } = { ...DEFAULT_OPTIONS, ...options };

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(input, init);

      if (response.ok || !retryableStatuses.includes(response.status)) {
        return response;
      }

      // Respect Retry-After header if present
      const retryAfter = response.headers.get('Retry-After');
      if (retryAfter && attempt < maxRetries) {
        const delaySeconds = parseInt(retryAfter, 10);
        if (!isNaN(delaySeconds)) {
          await sleep(delaySeconds * 1000);
          continue;
        }
      }

      if (attempt < maxRetries) {
        // Exponential backoff with jitter, capped at 30 seconds
        const delay = Math.min(baseDelayMs * Math.pow(2, attempt) + Math.random() * 500, 30000);
        await sleep(delay);
        continue;
      }

      return response;
    } catch (err) {
      if (init?.signal?.aborted) throw err;

      lastError = err instanceof Error ? err : new Error(String(err));

      if (attempt < maxRetries) {
        // Exponential backoff with jitter, capped at 30 seconds
        const delay = Math.min(baseDelayMs * Math.pow(2, attempt) + Math.random() * 500, 30000);
        await sleep(delay);
        continue;
      }
    }
  }

  throw lastError ?? new Error('Request failed after retries');
}
