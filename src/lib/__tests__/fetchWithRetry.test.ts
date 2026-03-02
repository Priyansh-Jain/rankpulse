import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchWithRetry } from '../fetchWithRetry';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function mockResponse(status: number, body = '{}', headers: Record<string, string> = {}): Response {
  return new Response(body, {
    status,
    headers: new Headers(headers),
  });
}

// Use fake timers so exponential backoff doesn't slow tests down.
// We advance timers manually where needed.
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', vi.fn());
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// Utility: run the promise that fetchWithRetry returns while also advancing
// fake timers so that internal `sleep()` calls resolve.
async function drainTimers<T>(promise: Promise<T>): Promise<T> {
  // Keep advancing timers until the promise settles (resolves or rejects).
  let settled = false;
  let result: T;
  let error: unknown;

  promise.then(
    (r) => { settled = true; result = r; },
    (e) => { settled = true; error = e; },
  );

  while (!settled) {
    await vi.advanceTimersByTimeAsync(10_000);
  }

  if (error !== undefined) throw error;
  return result!;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('fetchWithRetry', () => {
  it('succeeds on the first try', async () => {
    const mockedFetch = vi.mocked(fetch);
    mockedFetch.mockResolvedValueOnce(mockResponse(200, '{"ok":true}'));

    const response = await drainTimers(fetchWithRetry('https://api.example.com/data'));
    expect(response.status).toBe(200);
    expect(mockedFetch).toHaveBeenCalledTimes(1);
  });

  it('retries on 500 and eventually succeeds', async () => {
    const mockedFetch = vi.mocked(fetch);
    mockedFetch
      .mockResolvedValueOnce(mockResponse(500))
      .mockResolvedValueOnce(mockResponse(500))
      .mockResolvedValueOnce(mockResponse(200, '{"ok":true}'));

    const response = await drainTimers(
      fetchWithRetry('https://api.example.com/data', undefined, {
        maxRetries: 3,
        baseDelayMs: 100,
      }),
    );

    expect(response.status).toBe(200);
    expect(mockedFetch).toHaveBeenCalledTimes(3);
  });

  it('retries on 429 (rate limit) and succeeds', async () => {
    const mockedFetch = vi.mocked(fetch);
    mockedFetch
      .mockResolvedValueOnce(mockResponse(429))
      .mockResolvedValueOnce(mockResponse(200, '{"ok":true}'));

    const response = await drainTimers(
      fetchWithRetry('https://api.example.com/data', undefined, {
        maxRetries: 2,
        baseDelayMs: 50,
      }),
    );

    expect(response.status).toBe(200);
    expect(mockedFetch).toHaveBeenCalledTimes(2);
  });

  it('respects maxRetries and returns last response when exhausted', async () => {
    const mockedFetch = vi.mocked(fetch);
    // Always return 500 so it exhausts retries
    mockedFetch.mockResolvedValue(mockResponse(500));

    const response = await drainTimers(
      fetchWithRetry('https://api.example.com/data', undefined, {
        maxRetries: 2,
        baseDelayMs: 50,
      }),
    );

    // 1 initial + 2 retries = 3 total calls
    expect(mockedFetch).toHaveBeenCalledTimes(3);
    expect(response.status).toBe(500);
  });

  it('does not retry non-retryable status codes', async () => {
    const mockedFetch = vi.mocked(fetch);
    // 404 is not in the default retryable list
    mockedFetch.mockResolvedValueOnce(mockResponse(404));

    const response = await drainTimers(
      fetchWithRetry('https://api.example.com/data', undefined, {
        maxRetries: 3,
        baseDelayMs: 50,
      }),
    );

    expect(response.status).toBe(404);
    expect(mockedFetch).toHaveBeenCalledTimes(1);
  });

  it('handles network errors and retries', async () => {
    const mockedFetch = vi.mocked(fetch);
    mockedFetch
      .mockRejectedValueOnce(new Error('Network failure'))
      .mockRejectedValueOnce(new Error('Network failure'))
      .mockResolvedValueOnce(mockResponse(200, '{"ok":true}'));

    const response = await drainTimers(
      fetchWithRetry('https://api.example.com/data', undefined, {
        maxRetries: 3,
        baseDelayMs: 50,
      }),
    );

    expect(response.status).toBe(200);
    expect(mockedFetch).toHaveBeenCalledTimes(3);
  });

  it('throws after exhausting retries on network errors', async () => {
    const mockedFetch = vi.mocked(fetch);
    mockedFetch.mockRejectedValue(new Error('Network failure'));

    await expect(
      drainTimers(
        fetchWithRetry('https://api.example.com/data', undefined, {
          maxRetries: 2,
          baseDelayMs: 50,
        }),
      ),
    ).rejects.toThrow('Network failure');

    // 1 initial + 2 retries = 3 total calls
    expect(mockedFetch).toHaveBeenCalledTimes(3);
  });

  it('respects abort signal and throws immediately', async () => {
    const mockedFetch = vi.mocked(fetch);
    const controller = new AbortController();
    const abortError = new DOMException('The operation was aborted.', 'AbortError');

    mockedFetch.mockRejectedValue(abortError);
    controller.abort();

    await expect(
      drainTimers(
        fetchWithRetry(
          'https://api.example.com/data',
          { signal: controller.signal },
          { maxRetries: 3, baseDelayMs: 50 },
        ),
      ),
    ).rejects.toThrow();

    // Should NOT retry when aborted - just 1 call
    expect(mockedFetch).toHaveBeenCalledTimes(1);
  });

  it('respects Retry-After header', async () => {
    const mockedFetch = vi.mocked(fetch);
    mockedFetch
      .mockResolvedValueOnce(mockResponse(429, '{}', { 'Retry-After': '2' }))
      .mockResolvedValueOnce(mockResponse(200, '{"ok":true}'));

    const response = await drainTimers(
      fetchWithRetry('https://api.example.com/data', undefined, {
        maxRetries: 2,
        baseDelayMs: 50,
      }),
    );

    expect(response.status).toBe(200);
    expect(mockedFetch).toHaveBeenCalledTimes(2);
  });

  it('uses custom retryableStatuses', async () => {
    const mockedFetch = vi.mocked(fetch);
    // Use a custom retryable status that is not in the defaults
    mockedFetch
      .mockResolvedValueOnce(mockResponse(418)) // "I'm a teapot" - not normally retried
      .mockResolvedValueOnce(mockResponse(200));

    const response = await drainTimers(
      fetchWithRetry('https://api.example.com/data', undefined, {
        maxRetries: 2,
        baseDelayMs: 50,
        retryableStatuses: [418],
      }),
    );

    expect(response.status).toBe(200);
    expect(mockedFetch).toHaveBeenCalledTimes(2);
  });
});
