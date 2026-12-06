import { describe, expect, it, vi } from 'vitest';
import { createCredentials } from '../../src/core/auth.ts';
import {
  ConnectionError,
  createAPIError,
  JwtRefreshError,
  PayPossibleError,
} from '../../src/core/errors.ts';
import { decodeJwtExpiry, JwtRefresher } from '../../src/core/jwt.ts';
import { fakeClock, jwt } from '../helpers/clock.ts';

const HOUR = 3600;

function refreshError(code: string) {
  return createAPIError({
    operationId: 'refreshToken',
    status: 400,
    headers: new Headers(),
    body: { token: [{ code, message: 'Token problem.' }] },
  });
}

/** A refresher whose token expires `expiresIn` seconds from the clock's now. */
function setup(expiresIn: number, refresh: (token: string) => Promise<string>) {
  const clock = fakeClock();
  const nowSeconds = () => Math.floor(clock.now() / 1000);
  const token = jwt({ exp: nowSeconds() + expiresIn, user_id: 1 });
  const onTokenRefreshed = vi.fn();
  const refresher = new JwtRefresher({
    token,
    leewaySeconds: 300,
    refresh: vi.fn(refresh),
    onTokenRefreshed,
    now: clock.now,
  });
  const fresh = () => jwt({ exp: nowSeconds() + HOUR, user_id: 1 });
  return { clock, token, refresher, onTokenRefreshed, fresh };
}

describe('decodeJwtExpiry', () => {
  it('reads exp from the payload', () => {
    expect(decodeJwtExpiry(jwt({ exp: 1_800_000_000 }))).toBe(1_800_000_000);
  });

  it('decodes base64url payloads that need padding and use - and _', () => {
    // Claims chosen so the encoded payload contains "-" or "_" and isn't a multiple of 4.
    const token = jwt({ exp: 1_800_000_000, name: '>>>???~~~' });
    expect(token.split('.')[1]).toMatch(/[-_]/);
    expect(decodeJwtExpiry(token)).toBe(1_800_000_000);
  });

  it.each([
    ['no payload', 'abc'],
    ['empty payload', 'a..c'],
    ['payload not base64', 'a.!!!.c'],
    ['payload not JSON', `a.${btoa('not json')}.c`],
    ['payload not an object', `a.${btoa('42')}.c`],
    ['no exp', jwt({ user_id: 1 })],
    ['exp not a number', jwt({ exp: '1800000000' })],
  ])('returns undefined for %s', (_case, token) => {
    expect(decodeJwtExpiry(token)).toBeUndefined();
  });
});

describe('JwtRefresher', () => {
  it('does not refresh a token outside the leeway', async () => {
    const { refresher, token } = setup(HOUR, async () => 'unused');
    expect(await refresher.authorization()).toBe(`JWT ${token}`);
  });

  it('refreshes a token inside the leeway and uses the new one', async () => {
    let next = '';
    const { refresher, onTokenRefreshed, fresh } = setup(200, async () => next);
    next = fresh();
    expect(await refresher.authorization()).toBe(`JWT ${next}`);
    expect(refresher.token).toBe(next);
    expect(onTokenRefreshed).toHaveBeenCalledExactlyOnceWith(next);
    // The new token lasts an hour, so no further refresh.
    expect(await refresher.authorization()).toBe(`JWT ${next}`);
    expect(onTokenRefreshed).toHaveBeenCalledOnce();
  });

  it('shares one refresh between concurrent requests', async () => {
    let calls = 0;
    let release: (token: string) => void = () => {};
    const { refresher, fresh } = setup(100, () => {
      calls++;
      return new Promise((resolve) => {
        release = resolve;
      });
    });
    const pending = Array.from({ length: 10 }, () => refresher.authorization());
    const next = fresh();
    release(next);
    expect(new Set(await Promise.all(pending))).toEqual(new Set([`JWT ${next}`]));
    expect(calls).toBe(1);
  });

  it('keeps the new token when onTokenRefreshed throws, and reports the error', async () => {
    let next = '';
    const clock = fakeClock();
    const refresher = new JwtRefresher({
      token: jwt({ exp: Math.floor(clock.now() / 1000) + 10 }),
      leewaySeconds: 300,
      refresh: async () => next,
      onTokenRefreshed: () => {
        throw new Error('could not save');
      },
      now: clock.now,
    });
    next = jwt({ exp: Math.floor(clock.now() / 1000) + HOUR });
    await expect(refresher.authorization()).rejects.toThrow('could not save');
    expect(refresher.token).toBe(next);
    expect(await refresher.authorization()).toBe(`JWT ${next}`);
  });

  it('never refreshes a token without exp', async () => {
    const refresh = vi.fn(async () => 'unused');
    const token = jwt({ user_id: 1 });
    const refresher = new JwtRefresher({ token, leewaySeconds: 300, refresh });
    expect(await refresher.authorization()).toBe(`JWT ${token}`);
    expect(refresh).not.toHaveBeenCalled();
  });

  it('after a permanent failure, uses the token until it expires, then throws', async () => {
    const failure = refreshError('refresh_expired');
    const refresh = vi.fn(async () => {
      throw failure;
    });
    const clock = fakeClock();
    const token = jwt({ exp: Math.floor(clock.now() / 1000) + 200 });
    const refresher = new JwtRefresher({ token, leewaySeconds: 300, refresh, now: clock.now });

    expect(await refresher.authorization()).toBe(`JWT ${token}`);
    expect(await refresher.authorization()).toBe(`JWT ${token}`);
    expect(refresh).toHaveBeenCalledOnce();

    clock.advance(201_000);
    const error = await refresher.authorization().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(JwtRefreshError);
    expect(PayPossibleError.is(error)).toBe(true);
    expect((error as JwtRefreshError).cause).toBe(failure);
    expect(refresh).toHaveBeenCalledOnce();
  });

  it.each(['token_expired', 'token_invalid'])('treats %s as permanent', async (code) => {
    const refresh = vi.fn(async () => {
      throw refreshError(code);
    });
    const { refresher } = setup(100, refresh);
    await refresher.authorization();
    await refresher.authorization();
    expect(refresh).toHaveBeenCalledOnce();
  });

  it('retries a transient failure on the next request', async () => {
    let next = '';
    const refresh = vi
      .fn<(token: string) => Promise<string>>()
      .mockRejectedValueOnce(new ConnectionError('refreshToken', new Error('reset')))
      .mockImplementation(async () => next);
    const { refresher, token, fresh } = setup(100, refresh);
    expect(await refresher.authorization()).toBe(`JWT ${token}`);
    next = fresh();
    expect(await refresher.authorization()).toBe(`JWT ${next}`);
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('throws JwtRefreshError for an expired token whose refresh fails transiently', async () => {
    const failure = new ConnectionError('refreshToken', new Error('reset'));
    const { refresher } = setup(-10, async () => {
      throw failure;
    });
    const error = await refresher.authorization().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(JwtRefreshError);
    expect((error as JwtRefreshError).cause).toBe(failure);
  });

  it('still tries to refresh a token that looks expired, in case the clock is off', async () => {
    let next = '';
    const { refresher, fresh } = setup(-30, async () => next);
    next = fresh();
    expect(await refresher.authorization()).toBe(`JWT ${next}`);
  });
});

describe('createCredentials', () => {
  const refresh = async () => 'unused';

  it('returns static credentials without autoRefresh', async () => {
    const provider = createCredentials({ type: 'jwt', token: 'a.b.c' }, refresh);
    expect(provider).not.toBeInstanceOf(JwtRefresher);
    expect(await provider.authorization()).toBe('JWT a.b.c');
  });

  it('returns a JwtRefresher with autoRefresh', () => {
    expect(
      createCredentials({ type: 'jwt', token: 'a.b.c', autoRefresh: true }, refresh),
    ).toBeInstanceOf(JwtRefresher);
  });

  it('rejects autoRefresh with a token function', () => {
    expect(() =>
      createCredentials({ type: 'jwt', token: () => 'a.b.c', autoRefresh: true }, refresh),
    ).toThrow('autoRefresh needs a token string');
  });

  it.each([0, 3600, Number.NaN])('rejects leewaySeconds %s', (leewaySeconds) => {
    expect(() =>
      createCredentials({ type: 'jwt', token: 'a.b.c', autoRefresh: { leewaySeconds } }, refresh),
    ).toThrow('leewaySeconds');
  });

  it('rejects a malformed token returned by a refresh', async () => {
    const clock = Math.floor(Date.now() / 1000);
    const provider = createCredentials(
      { type: 'jwt', token: jwt({ exp: clock - 10 }), autoRefresh: true },
      async () => 'not a token',
    );
    await expect(provider.authorization()).rejects.toBeInstanceOf(JwtRefreshError);
  });
});
