/**
 * Read-only smoke tests against PayPossible staging. Run with `npm run test:live`.
 *
 * Credentials come from the environment or a gitignored `.env.staging`:
 *   PAYPOSSIBLE_STAGING_TOKEN     an API token (token group)
 *   PAYPOSSIBLE_STAGING_USERNAME  a login for the JWT group
 *   PAYPOSSIBLE_STAGING_PASSWORD
 * Groups without their credentials are skipped. Nothing is created on staging,
 * and no token value is ever logged or put in an assertion message.
 */

import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeJwtExpiry, JwtRefresher } from '../../src/core/jwt.ts';
import { NotFoundError, PayPossible } from '../../src/index.ts';

const envFile = new URL('../../.env.staging', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

const token = process.env.PAYPOSSIBLE_STAGING_TOKEN;
const username = process.env.PAYPOSSIBLE_STAGING_USERNAME;
const password = process.env.PAYPOSSIBLE_STAGING_PASSWORD;
const baseUrl = PayPossible.STAGING_URL;

/**
 * Runs `create` once, on first use. Vitest runs a skipped describe's callback
 * to collect its tests, so nothing may touch the network or need credentials
 * at that point.
 */
function lazy<T>(create: () => T): () => T {
  let value: { current: T } | undefined;
  return () => {
    value ??= { current: create() };
    return value.current;
  };
}

/** The claim names (never values) of a JWT, for the report. */
function claimNames(jwt: string): string[] {
  const payload = jwt.split('.')[1] ?? '';
  const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
  return Object.keys(JSON.parse(json) as object).sort();
}

describe.skipIf(token === undefined)('staging with an API token', () => {
  const client = lazy(
    () => new PayPossible({ baseUrl, auth: { type: 'token', token: token ?? '' } }),
  );

  it('reads the current user', async () => {
    const me = await client().users.getMe();
    expect(typeof me.username).toBe('string');
  });

  it('reads the public catalog without sending credentials', async () => {
    const page = await client().products.list({ page_size: 2 });
    expect(Array.isArray(page.results)).toBe(true);
  });

  it('counts leads on the first page and follows next', async () => {
    const first = await client().leads.list({ count: true, page_size: 2 });
    expect(typeof first.count).toBe('number');
    expect(typeof first.countCapped).toBe('boolean');
    if (!first.hasNextPage()) return; // Too few leads to page through.

    const seen: number[] = [];
    for await (const page of client().leads.list({ page_size: 2 }).pages()) {
      seen.push(page.results.length);
      if (seen.length === 2) break;
    }
    expect(seen).toHaveLength(2);
  });

  it('reports a lead it cannot see as not_found', async () => {
    const error = await client()
      .leads.get(randomUUID())
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(NotFoundError);
    expect((error as NotFoundError).code).toBe('not_found');
  });
});

describe.skipIf(username === undefined || password === undefined)('staging with a JWT', () => {
  const anonymous = new PayPossible({ baseUrl });
  // One login for the whole group, to stay clear of the 5-failure lockout.
  const login = lazy(() =>
    anonymous.tokens.create({ username: username ?? '', password: password ?? '' }),
  );

  it('issues a JWT whose exp is about an hour away', async () => {
    const { token: jwt } = await login();
    const exp = decodeJwtExpiry(jwt);
    expect(exp, 'the JWT has a numeric exp claim').toBeTypeOf('number');
    const minutes = ((exp ?? 0) * 1000 - Date.now()) / 60_000;
    expect(minutes).toBeGreaterThan(50);
    expect(minutes).toBeLessThan(70);
    console.info(`JWT claim names: ${claimNames(jwt).join(', ')}`);
  });

  it('verifies and refreshes the JWT', async () => {
    const { token: jwt } = await login();
    expect((await anonymous.tokens.verify({ token: jwt })).token).toBeTypeOf('string');
    const refreshed = (await anonymous.tokens.refresh({ token: jwt })).token;
    expect(decodeJwtExpiry(refreshed) ?? 0).toBeGreaterThanOrEqual(decodeJwtExpiry(jwt) ?? 0);
  });

  it('auto-refreshes a JWT near expiry and keeps working', async () => {
    const { token: jwt } = await login();
    let refreshedTo: string | undefined;
    // A fresh JWT has about an hour left, more than any allowed leeway, so the
    // client wouldn't refresh it yet. The refresher's clock is set 58 minutes
    // ahead instead, putting the token inside the default 5-minute leeway.
    // The refresh itself is real: it calls refreshToken on staging.
    const refresher = new JwtRefresher({
      token: jwt,
      leewaySeconds: 300,
      now: () => Date.now() + 58 * 60_000,
      refresh: async (token) => (await anonymous.tokens.refresh({ token })).token,
      onTokenRefreshed: (fresh) => {
        refreshedTo = fresh;
      },
    });

    const header = await refresher.authorization();
    expect(refreshedTo, 'onTokenRefreshed was called').toBeTypeOf('string');
    // Compared as a boolean so a failure never prints a token.
    expect(header === `JWT ${refreshedTo}`, 'the new token is sent').toBe(true);
    expect(decodeJwtExpiry(refreshedTo ?? '') ?? 0).toBeGreaterThanOrEqual(
      decodeJwtExpiry(jwt) ?? 0,
    );

    const client = anonymous.withAuth({ type: 'jwt', token: refreshedTo ?? '' });
    expect(typeof (await client.users.getMe()).username).toBe('string');
  });
});
