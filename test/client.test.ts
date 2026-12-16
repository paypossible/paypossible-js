import { inspect } from 'node:util';
import { describe, expect, it } from 'vitest';
import { PayPossible } from '../src/client.ts';
import { jwt } from './helpers/clock.ts';
import { json, mockFetch } from './helpers/mock-fetch.ts';

const ID = '0f1e2d3c-4b5a-4968-8776-655443322110';
const TOKEN = 'tok_secret123';
const emptyPage = { results: [], next: null, previous: null, count: null, count_capped: null };

function setup(options: ConstructorParameters<typeof PayPossible>[0] = {}) {
  const mock = mockFetch();
  const client = new PayPossible({ fetch: mock.fetch, ...options });
  return { client, mock };
}

describe('PayPossible', () => {
  it('talks to production by default', async () => {
    const { client, mock } = setup();
    mock.enqueue(json(200, {}));
    await client.products.get(ID);
    expect(mock.requests[0]?.url).toBe(`https://app.paypossible.com/api/v2/products/${ID}`);
  });

  it('can talk to staging', async () => {
    const { client, mock } = setup({ baseUrl: PayPossible.STAGING_URL });
    mock.enqueue(json(200, {}));
    await client.products.get(ID);
    expect(mock.requests[0]?.url).toBe(`https://app-staging.paypossible.com/api/v2/products/${ID}`);
  });

  it('sends no credentials without auth', async () => {
    const { client, mock } = setup();
    mock.enqueue(json(201, {}));
    await client.leads.create({ personal: { first_name: 'Ann', last_name: 'S', email: 'a@b.c' } });
    expect(mock.requests[0]?.headers.has('authorization')).toBe(false);
  });

  it('sends a token to private endpoints but not to the public catalog', async () => {
    const { client, mock } = setup({ auth: { type: 'token', token: TOKEN } });
    mock.enqueue(json(200, {}), json(200, emptyPage));
    await client.leads.get(ID);
    await client.products.list();
    expect(mock.requests.map((r) => r.headers.get('authorization'))).toEqual([
      `Token ${TOKEN}`,
      null,
    ]);
  });

  it('withAuth returns a new client and leaves the original alone', async () => {
    const { client, mock } = setup({
      auth: { type: 'token', token: TOKEN },
      defaultHeaders: { 'X-App': 'test' },
    });
    const consumer = client.withAuth({ type: 'jwt', token: 'a.b.c' });
    const anonymous = client.withAuth(null);
    expect(consumer).toBeInstanceOf(PayPossible);
    expect(consumer).not.toBe(client);

    mock.enqueue(json(200, {}), json(200, {}), json(200, {}));
    await consumer.leads.get(ID);
    await anonymous.leads.get(ID);
    await client.leads.get(ID);
    expect(mock.requests.map((r) => r.headers.get('authorization'))).toEqual([
      'JWT a.b.c',
      null,
      `Token ${TOKEN}`,
    ]);
    expect(mock.requests.map((r) => r.headers.get('x-app'))).toEqual(['test', 'test', 'test']);
  });

  it('refreshes a JWT once for concurrent requests', async () => {
    const now = Math.floor(Date.now() / 1000);
    const fresh = jwt({ exp: now + 3600 });
    const { client, mock } = setup({
      auth: { type: 'jwt', token: jwt({ exp: now + 30 }), autoRefresh: true },
    });
    mock.enqueue(json(201, { token: fresh }), json(200, {}), json(200, {}));
    await Promise.all([client.leads.get(ID), client.orders.get(ID)]);
    expect(mock.requests.map((r) => new URL(r.url).pathname)).toEqual([
      '/api/v2/token/refresh',
      `/api/v2/leads/${ID}`,
      `/api/v2/orders/${ID}`,
    ]);
    expect(mock.requests[1]?.headers.get('authorization')).toBe(`JWT ${fresh}`);
  });

  it('encodes email addresses used as ids', async () => {
    const { client, mock } = setup({ auth: { type: 'token', token: TOKEN } });
    mock.enqueue(json(200, {}));
    await client.emails.get('ann+1@example.com');
    expect(mock.requests[0]?.url).toBe(
      'https://app.paypossible.com/api/v2/emails/ann%2B1%40example.com',
    );
  });

  it('sends {} when approve or ship is called without a body', async () => {
    const { client, mock } = setup({ auth: { type: 'token', token: TOKEN } });
    mock.enqueue(json(202, {}), json(202, {}));
    await client.orders.approve(ID);
    await client.orders.ship(ID);
    expect(mock.requests.map((r) => r.body)).toEqual(['{}', '{}']);
  });

  it('waits for tasks and retrieves webhook subjects through the client', async () => {
    const { client, mock } = setup({ auth: { type: 'token', token: TOKEN } });
    mock.enqueue(
      json(200, { id: 't1', state: 'succeeded', progress: null }),
      json(200, { id: ID }),
    );
    expect(await client.tasks.wait('t1')).toMatchObject({ state: 'succeeded' });
    expect(await client.tasks.wait(null)).toBeNull();
    const subject = await client.webhooks.retrieveSubject({
      type: 'loan',
      id: ID,
      status: 'funded',
    });
    expect(subject).toEqual({ type: 'loan', loan: { id: ID } });
  });

  it("prequalifies through the client, switching an anonymous client to the applicant's JWT", async () => {
    const { client, mock } = setup();
    const applicant = jwt({ exp: 2_000_000_000 });
    mock.enqueue(
      json(201, { id: ID, status: 'pending', token: applicant }),
      json(200, { id: ID, status: 'pending', token: null }),
      // No task queued, so the flow reads the lead's outcome directly.
      json(202, { id: ID, status: 'pending', token: null, task_id: null }),
      json(200, { id: ID, status: 'approved', token: null }),
      json(200, emptyPage),
    );
    const result = await client.flows.prequalify({
      lead: { personal: { first_name: 'Ann', last_name: 'Example', email: 'ann@example.com' } },
    });
    expect(result).toMatchObject({ status: 'approved', offers: [], token: applicant });
    expect(mock.requests.map((r) => r.headers.get('authorization'))).toEqual([
      null,
      ...Array(4).fill(`JWT ${applicant}`),
    ]);
  });

  it('accepts an offer through the client', async () => {
    const { client, mock } = setup({ auth: { type: 'token', token: TOKEN } });
    mock.enqueue(
      json(200, { id: 'offer', lead_id: ID, loan_id: 'loan', status: 'applied' }),
      json(200, { id: 'loan', status: 'approved', contract_url: null }),
      json(200, { ...emptyPage, results: [{ id: 'order', status: 'approved' }] }),
      json(200, { id: 'order', status: 'approved', approval_url: null }),
    );
    const result = await client.flows.acceptOffer({ offerId: 'offer' });
    expect(result).toMatchObject({ status: 'submitted', order: { id: 'order' } });
    expect(mock.requests.every((r) => r.headers.get('authorization') === `Token ${TOKEN}`)).toBe(
      true,
    );
  });

  it('never exposes credentials when logged or serialised', () => {
    const { client } = setup({ auth: { type: 'token', token: TOKEN } });
    expect(JSON.stringify(client)).not.toContain(TOKEN);
    expect(inspect(client, { depth: 10, showHidden: true })).not.toContain(TOKEN);
  });

  it('rejects bad configuration at construction', () => {
    expect(() => new PayPossible({ baseUrl: 'https://app.paypossible.com/api/v2' })).toThrow(
      'origin',
    );
    expect(() => new PayPossible({ auth: { type: 'token', token: '' } })).toThrow('Invalid token');
    expect(
      () => new PayPossible({ auth: { type: 'jwt', token: () => 'x', autoRefresh: true } }),
    ).toThrow('autoRefresh');
  });
});
