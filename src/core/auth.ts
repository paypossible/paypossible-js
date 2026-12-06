import type { AuthMode } from '../generated/operations.ts';
import { DEFAULT_LEEWAY_SECONDS, JwtRefresher } from './jwt.ts';

/** A token, or a function that returns the current one (e.g. from your session store). */
export type TokenSource = string | (() => string | Promise<string>);

/**
 * Credentials for the API.
 *
 * - `token`: a long-lived API token, sent as `Authorization: Token <token>`.
 *   Keep it server-side; never ship it to a browser.
 * - `jwt`: a JSON Web Token from `tokens.create` or a one-time passcode login,
 *   sent as `Authorization: JWT <token>`. JWTs last one hour and can be
 *   refreshed for seven days after login; set `autoRefresh` to have the client
 *   do that shortly before each one expires.
 */
export type Auth = TokenAuth | JwtAuth;

export interface TokenAuth {
  type: 'token';
  token: string;
}

export interface JwtAuth {
  type: 'jwt';
  token: TokenSource;
  /**
   * Refresh the JWT before it expires: `true`, or `{ leewaySeconds }` to choose
   * how early (default 300). Only for a token string; when you pass a function,
   * refreshing is up to you.
   */
  autoRefresh?: boolean | { leewaySeconds?: number };
  /** Called with each refreshed token, e.g. to save it. Awaited before the request continues. */
  onTokenRefreshed?: (token: string) => void | Promise<void>;
}

/** Produces the `Authorization` header value for a request. */
export interface CredentialProvider {
  authorization(): Promise<string>;
}

// Visible ASCII only: no spaces, control characters or line breaks.
const TOKEN_PATTERN = /^[\x21-\x7e]+$/;

function checkToken(type: Auth['type'], token: unknown): string {
  if (typeof token !== 'string' || !TOKEN_PATTERN.test(token)) {
    // Never echo the token itself: it is a secret.
    throw new TypeError(
      `Invalid ${type} credential: expected a non-empty string without whitespace or control characters`,
    );
  }
  return token;
}

const SCHEMES = { token: 'Token', jwt: 'JWT' } as const;

/** Builds the credential provider for an `Auth` config. Static tokens are checked up front. */
export function credentialsFromAuth(auth: Auth): CredentialProvider {
  const scheme = SCHEMES[auth.type];
  if (scheme === undefined) {
    throw new TypeError(`Unsupported auth type "${String((auth as { type: unknown }).type)}"`);
  }
  const source = auth.token;
  if (typeof source === 'function') {
    return {
      async authorization() {
        return `${scheme} ${checkToken(auth.type, await source())}`;
      },
    };
  }
  const header = `${scheme} ${checkToken(auth.type, source)}`;
  return {
    authorization: () => Promise.resolve(header),
  };
}

function leewayOf(autoRefresh: JwtAuth['autoRefresh']): number | undefined {
  if (autoRefresh === undefined || autoRefresh === false) return undefined;
  const leeway =
    autoRefresh === true
      ? DEFAULT_LEEWAY_SECONDS
      : (autoRefresh.leewaySeconds ?? DEFAULT_LEEWAY_SECONDS);
  if (!Number.isFinite(leeway) || leeway < 1 || leeway >= 3600) {
    throw new TypeError(
      `autoRefresh.leewaySeconds must be between 1 and 3599 (JWTs last an hour), got ${leeway}`,
    );
  }
  return leeway;
}

/**
 * Builds the credential provider for an `Auth` config: a static header, or a
 * `JwtRefresher` when `autoRefresh` is on. `refresh` exchanges a JWT for a new
 * one; the client wires it to `POST /api/v2/token/refresh`.
 */
export function createCredentials(
  auth: Auth,
  refresh: (token: string) => Promise<string>,
): CredentialProvider {
  if (auth.type !== 'jwt') return credentialsFromAuth(auth);
  const leewaySeconds = leewayOf(auth.autoRefresh);
  if (leewaySeconds === undefined) return credentialsFromAuth(auth);
  if (typeof auth.token === 'function') {
    throw new TypeError(
      'autoRefresh needs a token string: when you pass a token function, refresh the token yourself',
    );
  }
  return new JwtRefresher({
    token: checkToken('jwt', auth.token),
    leewaySeconds,
    refresh: async (token) => checkToken('jwt', await refresh(token)),
    onTokenRefreshed: auth.onTokenRefreshed,
  });
}

/**
 * Whether credentials go with a request. Public endpoints ignore them and the
 * one-time passcode endpoints reject them, so neither gets them.
 */
export function sendsCredentials(mode: AuthMode): boolean {
  return mode === 'required' || mode === 'optional';
}
