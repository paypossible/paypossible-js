/** JWT auto-refresh wired to a real HttpClient, as the client will wire it in Stage 4. */
import { describe, expect, it } from 'vitest';
import { createCredentials } from '../../src/core/auth.ts';
import { HttpClient } from '../../src/core/http.ts';
import { jwt } from '../helpers/clock.ts';
import { json, mockFetch, recordingSleep } from '../helpers/mock-fetch.ts';

const BASE = 'https://api.test';
const LEAD_ID = '0f1e2d3c-4b5a-4968-8776-655443322110';

function setup(expiresIn: number) {
  const now = Math.floor(Date.now() / 1000);
  const oldToken = jwt({ exp: now + expiresIn });
  const newToken = jwt({ exp: now + 3600, refreshed: true });
  const mock = mockFetch();
  let http: HttpClient | undefined;
  const credentials = createCredentials(
    { type: 'jwt', token: oldToken, autoRefresh: true },
    async (token) => {
      if (http === undefined) throw new Error('client not ready');
      return (await http.request('refreshToken', { body: { token } })).data.token;
    },
  );
  http = new HttpClient({
    baseUrl: BASE,
    credentials,
    fetch: mock.fetch,
    sleep: recordingSleep().sleep,
  });
  return { http, mock, oldToken, newToken };
}

describe('JWT auto-refresh through HttpClient', () => {
  it('refreshes once for concurrent requests, then sends the new token', async () => {
    const { http, mock, oldToken, newToken } = setup(60);
    mock.enqueue(json(201, { token: newToken }), json(200, {}), json(200, {}), json(200, {}));

    await Promise.all([1, 2, 3].map(() => http.request('getLead', { path: { id: LEAD_ID } })));

    const [refresh, ...leads] = mock.requests;
    expect(refresh?.url).toBe(`${BASE}/api/v2/token/refresh`);
    expect(refresh?.method).toBe('POST');
    expect(refresh?.headers.has('authorization')).toBe(false);
    expect(JSON.parse(refresh?.body ?? '{}')).toEqual({ token: oldToken });
    expect(leads).toHaveLength(3);
    for (const lead of leads) expect(lead.headers.get('authorization')).toBe(`JWT ${newToken}`);
  });

  it('does not refresh for operations that never send credentials', async () => {
    const { http, mock } = setup(60);
    mock.enqueue(
      json(200, { results: [], next: null, previous: null, count: null, count_capped: null }),
      json(201, {}),
    );
    await http.request('listProducts');
    await http.request('createOtp', { body: { email: 'ann@example.com' } });
    expect(mock.requests.map((r) => r.url)).toEqual([
      `${BASE}/api/v2/products`,
      `${BASE}/api/v2/otp`,
    ]);
  });

  it('does not refresh a token with plenty of time left', async () => {
    const { http, mock, oldToken } = setup(3000);
    mock.enqueue(json(200, {}));
    await http.request('getLead', { path: { id: LEAD_ID } });
    expect(mock.requests).toHaveLength(1);
    expect(mock.requests[0]?.headers.get('authorization')).toBe(`JWT ${oldToken}`);
  });
});
