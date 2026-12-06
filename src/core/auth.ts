import type { AuthMode } from '../generated/operations.ts';

/** A token, or a function that returns the current one (e.g. from your session store). */
export type TokenSource = string | (() => string | Promise<string>);

/**
 * Credentials for the API.
 *
 * - `token`: a long-lived API token, sent as `Authorization: Token <token>`.
 *   Keep it server-side; never ship it to a browser.
 * - `jwt`: a JSON Web Token from `tokens.create` or a one-time passcode login,
 *   sent as `Authorization: JWT <token>`. JWTs last one hour.
 */
export type Auth = { type: 'token'; token: string } | { type: 'jwt'; token: TokenSource };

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

/**
 * Whether credentials go with a request. Public endpoints ignore them and the
 * one-time passcode endpoints reject them, so neither gets them.
 */
export function sendsCredentials(mode: AuthMode): boolean {
  return mode === 'required' || mode === 'optional';
}
