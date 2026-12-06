import { describe, expect, it } from 'vitest';
import { ConnectionError, createAPIError, TimeoutError } from '../../src/core/errors.ts';
import { backoffDelay, shouldRetry } from '../../src/core/retry.ts';
import type { HttpMethod } from '../../src/generated/operations.ts';

const midRandom = () => 0.5;

function apiError(status: number, headers: Record<string, string> = {}) {
  return createAPIError({
    operationId: 'testOp',
    status,
    headers: new Headers(headers),
    body: { code: 'x', detail: 'x' },
  });
}

function decide(method: HttpMethod, error: unknown, attempt = 0, maxRetries = 2) {
  return shouldRetry({ method, error, attempt, maxRetries, random: midRandom });
}

describe('shouldRetry', () => {
  it('retries a 429 on any method, after Retry-After seconds', () => {
    for (const method of ['GET', 'POST', 'PATCH'] as const) {
      expect(decide(method, apiError(429, { 'Retry-After': '5' }))).toEqual({
        retry: true,
        delayMs: 5000,
      });
    }
    expect(decide('POST', apiError(429, { 'Retry-After': '0' }))).toEqual({
      retry: true,
      delayMs: 0,
    });
  });

  it('backs off on a 429 without Retry-After', () => {
    expect(decide('POST', apiError(429))).toEqual({
      retry: true,
      delayMs: backoffDelay(0, midRandom),
    });
  });

  it('gives up at once when Retry-After is over a minute', () => {
    expect(decide('GET', apiError(429, { 'Retry-After': '61' }))).toEqual({ retry: false });
  });

  it.each([500, 502, 503, 504])('retries %i on GET, PUT and DELETE only', (status) => {
    for (const method of ['GET', 'PUT', 'DELETE'] as const) {
      expect(decide(method, apiError(status)).retry).toBe(true);
    }
    for (const method of ['POST', 'PATCH'] as const) {
      expect(decide(method, apiError(status)).retry).toBe(false);
    }
  });

  it('retries connection errors on idempotent methods only', () => {
    const error = new ConnectionError('testOp', new Error('ECONNRESET'));
    expect(decide('GET', error).retry).toBe(true);
    expect(decide('POST', error).retry).toBe(false);
  });

  it('never retries other failures', () => {
    expect(decide('GET', apiError(501)).retry).toBe(false);
    expect(decide('GET', apiError(400)).retry).toBe(false);
    expect(decide('GET', apiError(404)).retry).toBe(false);
    expect(decide('GET', new TimeoutError('testOp', 1000)).retry).toBe(false);
    expect(decide('GET', new DOMException('Aborted', 'AbortError')).retry).toBe(false);
  });

  it('stops after maxRetries', () => {
    expect(decide('GET', apiError(503), 1, 2).retry).toBe(true);
    expect(decide('GET', apiError(503), 2, 2).retry).toBe(false);
    expect(decide('GET', apiError(503), 0, 0).retry).toBe(false);
  });
});

describe('backoffDelay', () => {
  it('doubles from 500 ms, with up to 25% jitter, capped at 8 s', () => {
    expect(backoffDelay(0, () => 1)).toBe(500);
    expect(backoffDelay(0, () => 0)).toBe(375);
    expect(backoffDelay(1, () => 1)).toBe(1000);
    expect(backoffDelay(3, () => 1)).toBe(4000);
    expect(backoffDelay(10, () => 1)).toBe(8000);
    expect(backoffDelay(10, () => 0)).toBe(6000);
  });
});
