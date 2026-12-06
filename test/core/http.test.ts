import { describe, expect, it } from 'vitest';
import { credentialsFromAuth } from '../../src/core/auth.ts';
import {
  APIError,
  BadRequestError,
  ConnectionError,
  InternalServerError,
  NotFoundError,
  RateLimitError,
  TimeoutError,
  ValidationError,
} from '../../src/core/errors.ts';
import { HttpClient, type HttpClientConfig } from '../../src/core/http.ts';
import { empty, json, mockFetch, recordingSleep } from '../helpers/mock-fetch.ts';

const BASE = 'https://api.test';
const TOKEN = 'tok_secret123';
const LEAD_ID = '0f1e2d3c-4b5a-4968-8776-655443322110';

function setup(config: Partial<HttpClientConfig> = {}) {
  const mock = mockFetch();
  const { sleep, delays } = recordingSleep();
  const client = new HttpClient({
    baseUrl: BASE,
    credentials: credentialsFromAuth({ type: 'token', token: TOKEN }),
    fetch: mock.fetch,
    sleep,
    random: () => 1,
    ...config,
  });
  return { client, mock, delays };
}

function onlyRequest(mock: ReturnType<typeof mockFetch>) {
  const [request, ...rest] = mock.requests;
  if (request === undefined || rest.length > 0) {
    throw new Error(`expected exactly one request, got ${mock.requests.length}`);
  }
  return request;
}

describe('URL building', () => {
  it('builds the path, encodes ids and repeats array query keys', async () => {
    const { client, mock } = setup();
    mock.enqueue(json(200, { results: [] }));
    await client.request('listLeads', { query: { status: ['pending', 'approved'], count: true } });
    expect(onlyRequest(mock).url).toBe(
      `${BASE}/api/v2/leads?status=pending&status=approved&count=true`,
    );

    mock.enqueue(json(200, {}));
    await client.request('getEmail', { path: { email: 'ann+1@example.com' } });
    expect(mock.requests[1]?.url).toBe(`${BASE}/api/v2/emails/ann%2B1%40example.com`);
  });
});

describe('credentials by auth mode', () => {
  it('sends them to operations that require them', async () => {
    const { client, mock } = setup();
    mock.enqueue(json(200, {}));
    await client.request('getLead', { path: { id: LEAD_ID } });
    expect(onlyRequest(mock).headers.get('authorization')).toBe(`Token ${TOKEN}`);
  });

  it('sends them, when configured, to operations that also allow anonymous callers', async () => {
    const { client, mock } = setup();
    mock.enqueue(json(201, {}));
    await client.request('createCart', { body: { items: [] } as never });
    expect(onlyRequest(mock).headers.get('authorization')).toBe(`Token ${TOKEN}`);
  });

  it('sends nothing when no credentials are configured', async () => {
    const { client, mock } = setup({ credentials: null });
    mock.enqueue(json(201, {}));
    await client.request('createCart', { body: { items: [] } as never });
    expect(onlyRequest(mock).headers.has('authorization')).toBe(false);
  });

  it.each([
    ['ignored', 'createToken', { username: 'ann', password: 'pw' }],
    ['anonymousOnly', 'createOtp', { email: 'ann@example.com' }],
  ] as const)(
    'never sends them to %s operations, even from custom headers',
    async (_mode, op, body) => {
      const { client, mock } = setup({ defaultHeaders: { Authorization: 'Token leaked' } });
      mock.enqueue(json(201, {}));
      await client.request(op, {
        body: body as never,
        options: { headers: { authorization: 'JWT leaked' } },
      });
      expect(onlyRequest(mock).headers.has('authorization')).toBe(false);
    },
  );
});

describe('request bodies', () => {
  it('sends JSON with Content-Type, keeping null and dropping undefined', async () => {
    const { client, mock } = setup();
    mock.enqueue(json(200, {}));
    await client.request('updateLead', {
      path: { id: LEAD_ID },
      // Callers without exactOptionalPropertyTypes can pass undefined; it must not be sent.
      body: { callback_url: null, purpose: undefined, agree: true } as never,
    });
    const request = onlyRequest(mock);
    expect(request.method).toBe('PATCH');
    expect(request.headers.get('content-type')).toBe('application/json');
    expect(request.headers.get('accept')).toBe('application/json');
    expect(request.body).toBe('{"callback_url":null,"agree":true}');
  });

  it('sends no body or Content-Type for body-less actions', async () => {
    const { client, mock } = setup();
    mock.enqueue(json(202, { task_id: null }));
    await client.request('pingLead', { path: { id: LEAD_ID } });
    const request = onlyRequest(mock);
    expect(request.body).toBeUndefined();
    expect(request.headers.has('content-type')).toBe(false);
  });

  it('rejects a body for an operation that takes none', async () => {
    const { client, mock } = setup();
    await expect(
      client.request('pingLead', { path: { id: LEAD_ID }, body: {} as never }),
    ).rejects.toThrow('pingLead does not take a request body');
    expect(mock.requests).toHaveLength(0);
  });

  it('rejects a missing body for an operation that requires one', async () => {
    const { client } = setup();
    await expect(client.request('approveOrder', { path: { id: LEAD_ID } })).rejects.toThrow(
      'approveOrder requires a request body',
    );
  });
});

describe('responses', () => {
  it('returns the parsed body with its status and headers', async () => {
    const { client, mock } = setup();
    mock.enqueue(json(201, { id: 'order-1' }, { 'X-Test': 'yes' }));
    const response = await client.request('createLoanOrder', { path: { id: LEAD_ID } });
    expect(response.status).toBe(201);
    expect(response.data).toEqual({ id: 'order-1' });
    expect(response.headers.get('x-test')).toBe('yes');
  });

  it('returns undefined for 204', async () => {
    const { client, mock } = setup();
    mock.enqueue(empty(204));
    const response = await client.request('deleteOrder', { path: { id: LEAD_ID } });
    expect(response.data).toBeUndefined();
  });

  it('throws on a 2xx that is not valid JSON', async () => {
    const { client, mock } = setup();
    mock.enqueue(
      new Response('{oops', { status: 200, headers: { 'Content-Type': 'application/json' } }),
    );
    await expect(client.request('getLead', { path: { id: LEAD_ID } })).rejects.toThrow(
      'getLead failed: 200 response was not valid JSON',
    );
    mock.enqueue(
      new Response('<html></html>', { status: 200, headers: { 'Content-Type': 'text/html' } }),
    );
    await expect(client.request('getLead', { path: { id: LEAD_ID } })).rejects.toBeInstanceOf(
      APIError,
    );
  });

  it('keeps a non-JSON error body as text', async () => {
    const { client, mock } = setup({ maxRetries: 0 });
    mock.enqueue(new Response('<html>Bad Gateway</html>', { status: 502 }));
    const error = await client
      .request('getLead', { path: { id: LEAD_ID } })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(InternalServerError);
    expect((error as InternalServerError).body).toBe('<html>Bad Gateway</html>');
  });

  it('throws typed errors for both 400 shapes', async () => {
    const { client, mock } = setup();
    mock.enqueue(json(400, { personal: { email: [{ code: 'email_taken', message: 'Taken.' }] } }));
    const validation = await client
      .request('createLead', { body: { personal: {} } as never })
      .catch((e: unknown) => e);
    expect(validation).toBeInstanceOf(ValidationError);
    expect((validation as ValidationError).hasCode('email_taken', 'personal.email')).toBe(true);

    mock.enqueue(json(400, { detail: 'The loan is locked.', code: 'loan_locked' }));
    const badRequest = await client
      .request('createLoanOrder', { path: { id: LEAD_ID } })
      .catch((e: unknown) => e);
    expect(badRequest).toBeInstanceOf(BadRequestError);
    expect((badRequest as BadRequestError).code).toBe('loan_locked');
  });

  it('keeps secrets and personal data out of error messages', async () => {
    const { client, mock } = setup();
    mock.enqueue(json(404, { detail: 'Not found.', code: 'not_found' }));
    const error = await client
      .request('getEmail', { path: { email: 'ann@example.com' } })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(NotFoundError);
    const message = (error as Error).message;
    expect(message).toBe('getEmail failed: 404 not_found: Not found.');
    expect(message).not.toContain(TOKEN);
    expect(message).not.toContain('ann');
  });
});

describe('retries', () => {
  it('retries a rate-limited POST after Retry-After', async () => {
    const { client, mock, delays } = setup();
    mock.enqueue(
      json(429, { detail: 'Request was throttled.', code: 'throttled' }, { 'Retry-After': '3' }),
      json(201, { token: 'jwt' }),
    );
    const response = await client.request('createToken', {
      body: { username: 'ann', password: 'pw' },
    });
    expect(response.data).toEqual({ token: 'jwt' });
    expect(delays).toEqual([3000]);
    expect(mock.requests[1]?.body).toBe(mock.requests[0]?.body);
  });

  it('retries a 503 on GET with backoff', async () => {
    const { client, mock, delays } = setup();
    mock.enqueue(json(503, { detail: 'x', code: 'server_error' }), json(200, { id: LEAD_ID }));
    await client.request('getLead', { path: { id: LEAD_ID } });
    expect(delays).toEqual([500]);
  });

  it('does not retry a 503 on POST', async () => {
    const { client, mock, delays } = setup();
    mock.enqueue(json(503, { detail: 'x', code: 'server_error' }));
    await expect(
      client.request('createLead', { body: { personal: {} } as never }),
    ).rejects.toBeInstanceOf(InternalServerError);
    expect(mock.requests).toHaveLength(1);
    expect(delays).toEqual([]);
  });

  it('retries connection errors on GET, then gives up after maxRetries', async () => {
    const { client, mock, delays } = setup({ maxRetries: 2 });
    mock.enqueue(
      new TypeError('fetch failed'),
      new TypeError('fetch failed'),
      new TypeError('fetch failed'),
    );
    const error = await client
      .request('getLead', { path: { id: LEAD_ID } })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ConnectionError);
    expect((error as ConnectionError).cause).toBeInstanceOf(TypeError);
    expect(mock.requests).toHaveLength(3);
    expect(delays).toEqual([500, 1000]);
  });

  it('honours a per-request maxRetries', async () => {
    const { client, mock } = setup();
    mock.enqueue(json(429, { detail: 'x', code: 'throttled' }, { 'Retry-After': '1' }));
    await expect(
      client.request('getLead', { path: { id: LEAD_ID }, options: { maxRetries: 0 } }),
    ).rejects.toBeInstanceOf(RateLimitError);
    expect(mock.requests).toHaveLength(1);
  });
});

describe('timeouts and cancellation', () => {
  it('throws TimeoutError when no response arrives in time', async () => {
    const { client, mock } = setup();
    mock.enqueue('hang');
    const error = await client
      .request('getLead', { path: { id: LEAD_ID }, options: { timeout: 20 } })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(TimeoutError);
    expect((error as TimeoutError).timeout).toBe(20);
    expect(mock.requests).toHaveLength(1);
  });

  it('rejects with the caller’s abort reason', async () => {
    const { client, mock } = setup();
    mock.enqueue('hang');
    const controller = new AbortController();
    const pending = client.request('getLead', {
      path: { id: LEAD_ID },
      options: { signal: controller.signal },
    });
    const reason = new Error('user cancelled');
    controller.abort(reason);
    await expect(pending).rejects.toBe(reason);
  });

  it('stops a pending retry when the caller aborts', async () => {
    const controller = new AbortController();
    const { client, mock } = setup({
      sleep: async (_ms, signal) => {
        controller.abort(new Error('stop'));
        if (signal?.aborted) throw signal.reason;
      },
    });
    mock.enqueue(json(503, { detail: 'x', code: 'server_error' }));
    await expect(
      client.request('getLead', { path: { id: LEAD_ID }, options: { signal: controller.signal } }),
    ).rejects.toThrow('stop');
    expect(mock.requests).toHaveLength(1);
  });
});

describe('configuration', () => {
  it('rejects a base URL with a path', () => {
    expect(() => setup({ baseUrl: 'https://api.test/api/v2' })).toThrow('origin');
  });

  it('rejects negative timeouts and retries', () => {
    expect(() => setup({ timeout: -1 })).toThrow('timeout');
    expect(() => setup({ maxRetries: Number.NaN })).toThrow('maxRetries');
  });
});
