import type { HttpMethod } from '../generated/operations.ts';
import { ConnectionError, InternalServerError, RateLimitError } from './errors.ts';

/** Never sleep longer than this for a 429; past it, surface the RateLimitError. */
export const MAX_RETRY_AFTER_SECONDS = 60;

const BASE_DELAY_MS = 500;
const MAX_DELAY_MS = 8000;
const RETRYABLE_STATUSES: ReadonlySet<number> = new Set([500, 502, 503, 504]);
// Methods safe to repeat after a failure whose effect is unknown. Never POST or
// PATCH: creating a lead or order twice is worse than reporting the error.
const IDEMPOTENT_METHODS: ReadonlySet<HttpMethod> = new Set<HttpMethod>(['GET', 'PUT', 'DELETE']);

export type RetryDecision = { retry: false } | { retry: true; delayMs: number };

export interface RetryInput {
  method: HttpMethod;
  error: unknown;
  /** Retries already made (0 after the first attempt). */
  attempt: number;
  maxRetries: number;
  random: () => number;
}

/** Exponential backoff with jitter: 500 ms, 1 s, 2 s, ... capped at 8 s, minus up to 25%. */
export function backoffDelay(attempt: number, random: () => number): number {
  const base = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** attempt);
  return Math.round(base * (0.75 + 0.25 * random()));
}

/** Decides whether a failed attempt is retried, and after how long. */
export function shouldRetry({
  method,
  error,
  attempt,
  maxRetries,
  random,
}: RetryInput): RetryDecision {
  if (attempt >= maxRetries) return { retry: false };

  // A 429 means the request wasn't processed, so any method may be retried.
  if (error instanceof RateLimitError) {
    const seconds = error.retryAfter;
    if (seconds === undefined) return { retry: true, delayMs: backoffDelay(attempt, random) };
    if (seconds > MAX_RETRY_AFTER_SECONDS) return { retry: false };
    return { retry: true, delayMs: seconds * 1000 };
  }

  const transient =
    error instanceof ConnectionError ||
    (error instanceof InternalServerError && RETRYABLE_STATUSES.has(error.status));
  if (transient && IDEMPOTENT_METHODS.has(method)) {
    return { retry: true, delayMs: backoffDelay(attempt, random) };
  }
  return { retry: false };
}
