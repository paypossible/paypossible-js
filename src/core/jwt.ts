import type { CredentialProvider } from './auth.ts';
import { JwtRefreshError, ValidationError } from './errors.ts';

/** Refresh this long before expiry by default. JWTs last one hour. */
export const DEFAULT_LEEWAY_SECONDS = 300;

/** Field error codes on `token` that mean refreshing this token will never work. */
const PERMANENT_CODES: readonly string[] = ['refresh_expired', 'token_expired', 'token_invalid'];

function base64UrlDecode(segment: string): string {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Reads a JWT's `exp` claim (seconds since the epoch) without verifying the
 * signature, which is the server's job. Returns undefined for anything that
 * isn't a JWT with a numeric `exp`, which simply turns refreshing off.
 */
export function decodeJwtExpiry(token: string): number | undefined {
  const payload = token.split('.')[1];
  if (payload === undefined || payload === '') return undefined;
  try {
    const claims: unknown = JSON.parse(base64UrlDecode(payload));
    if (typeof claims !== 'object' || claims === null) return undefined;
    const exp = (claims as { exp?: unknown }).exp;
    return typeof exp === 'number' && Number.isFinite(exp) ? exp : undefined;
  } catch {
    return undefined;
  }
}

function isPermanentFailure(error: unknown): boolean {
  return (
    error instanceof ValidationError &&
    error.fieldErrors().some((fieldError) => PERMANENT_CODES.includes(fieldError.code))
  );
}

export interface JwtRefresherConfig {
  token: string;
  /** Refresh when the token expires within this many seconds. */
  leewaySeconds: number;
  /** Exchanges a token for a fresh one (`POST /api/v2/token/refresh`). */
  refresh: (token: string) => Promise<string>;
  /** Called with each new token, e.g. to persist it. Awaited before the request continues. */
  onTokenRefreshed?: ((token: string) => void | Promise<void>) | undefined;
  /** Milliseconds since the epoch. Injectable for tests. */
  now?: () => number;
}

/**
 * Supplies `Authorization: JWT <token>`, refreshing the token shortly before it
 * expires. Concurrent requests share one refresh.
 *
 * If refreshing fails, a token that hasn't expired yet is still used. Once it
 * has expired, requests fail with `JwtRefreshError` instead of being sent to
 * get a 401. A permanent failure (such as `refresh_expired`, after the 7-day
 * window) stops further refresh attempts; transient ones are retried on the
 * next request.
 */
export class JwtRefresher implements CredentialProvider {
  #token: string;
  #expiresAt: number | undefined;
  #inFlight: Promise<void> | undefined;
  #stopped = false;
  #lastError: unknown;
  readonly #leewayMs: number;
  readonly #refresh: (token: string) => Promise<string>;
  readonly #onTokenRefreshed: ((token: string) => void | Promise<void>) | undefined;
  readonly #now: () => number;

  constructor(config: JwtRefresherConfig) {
    this.#token = config.token;
    this.#expiresAt = decodeJwtExpiry(config.token);
    this.#leewayMs = config.leewaySeconds * 1000;
    this.#refresh = config.refresh;
    this.#onTokenRefreshed = config.onTokenRefreshed;
    this.#now = config.now ?? Date.now;
  }

  /** The current token, which changes after each refresh. */
  get token(): string {
    return this.#token;
  }

  async authorization(): Promise<string> {
    if (this.#shouldRefresh()) {
      this.#inFlight ??= this.#runRefresh().finally(() => {
        this.#inFlight = undefined;
      });
      await this.#inFlight;
    }
    if (this.#lastError !== undefined && this.#hasExpired()) {
      throw new JwtRefreshError(this.#lastError);
    }
    return `JWT ${this.#token}`;
  }

  #shouldRefresh(): boolean {
    return (
      !this.#stopped &&
      this.#expiresAt !== undefined &&
      this.#expiresAt * 1000 - this.#now() <= this.#leewayMs
    );
  }

  #hasExpired(): boolean {
    return this.#expiresAt !== undefined && this.#expiresAt * 1000 <= this.#now();
  }

  async #runRefresh(): Promise<void> {
    let fresh: string;
    try {
      // Attempted even past `exp`, so a skewed local clock doesn't stop a
      // refresh the server would accept.
      fresh = await this.#refresh(this.#token);
    } catch (error) {
      this.#lastError = error;
      if (isPermanentFailure(error)) this.#stopped = true;
      return;
    }
    this.#token = fresh;
    this.#expiresAt = decodeJwtExpiry(fresh);
    this.#lastError = undefined;
    // Persisting the new token is the caller's concern: if it fails, the error
    // propagates, but the client keeps using the new token.
    await this.#onTokenRefreshed?.(fresh);
  }
}
