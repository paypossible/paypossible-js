import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { credentialsFromAuth } from '../src/core/auth.ts';
import { InvalidWebhookError } from '../src/core/errors.ts';
import { HttpClient } from '../src/core/http.ts';
import { parseStatusWebhook, retrieveWebhookSubject } from '../src/webhooks.ts';
import { json, mockFetch } from './helpers/mock-fetch.ts';

interface Spec {
  webhooks: {
    statusChanged: {
      post: {
        requestBody: {
          content: { 'application/json': { examples: Record<string, { value: unknown }> } };
        };
      };
    };
  };
}

const spec = JSON.parse(
  readFileSync(new URL('../spec/openapi.json', import.meta.url), 'utf8'),
) as Spec;
const examples = spec.webhooks.statusChanged.post.requestBody.content['application/json'].examples;

describe('parseStatusWebhook', () => {
  it.each(Object.entries(examples))('parses the spec example "%s"', (_name, { value }) => {
    expect(parseStatusWebhook(value)).toEqual(value);
    expect(parseStatusWebhook(JSON.stringify(value))).toEqual(parseStatusWebhook(value));
  });

  it('accepts raw bytes', () => {
    const body = new TextEncoder().encode('{"type":"loan","id":"l1","status":"funded"}');
    expect(parseStatusWebhook(body)).toEqual({ type: 'loan', id: 'l1', status: 'funded' });
    expect(parseStatusWebhook(body.buffer)).toEqual({ type: 'loan', id: 'l1', status: 'funded' });
  });

  it('fills a missing order reference_id with null and drops unknown fields', () => {
    expect(
      parseStatusWebhook({ type: 'order', id: 'o1', status: 'approved', extra: 'ignored' }),
    ).toEqual({ type: 'order', id: 'o1', status: 'approved', reference_id: null });
    expect(
      parseStatusWebhook({ type: 'lead', id: 'x', status: 'approved', reference_id: 'r' }),
    ).toEqual({
      type: 'lead',
      id: 'x',
      status: 'approved',
    });
  });

  it('passes unknown statuses through', () => {
    expect(parseStatusWebhook({ type: 'lead', id: 'x', status: 'brand_new' }).status).toBe(
      'brand_new',
    );
  });

  it.each([
    ['an unknown type', { type: 'cart', id: 'x', status: 'approved' }, '"type"'],
    ['a missing id', { type: 'lead', status: 'approved' }, '"id"'],
    ['a non-string status', { type: 'lead', id: 'x', status: 3 }, '"status"'],
    [
      'a non-string reference_id',
      { type: 'order', id: 'x', status: 'paid', reference_id: 5 },
      'reference_id',
    ],
    ['an array', [], 'JSON object'],
    ['null', null, 'JSON object'],
    ['invalid JSON', '{"type":', 'not valid JSON'],
  ])('rejects %s', (_case, body, problem) => {
    expect(() => parseStatusWebhook(body)).toThrow(InvalidWebhookError);
    expect(() => parseStatusWebhook(body)).toThrow(problem);
  });

  it('never echoes the body in its errors', () => {
    const attempt = () =>
      parseStatusWebhook({ type: 'nope<script>', id: 'secret-id', status: 'x' });
    expect(attempt).toThrow(InvalidWebhookError);
    expect(attempt).not.toThrow(/script|secret-id/);
  });
});

describe('retrieveWebhookSubject', () => {
  it.each([
    ['lead', 'leads'],
    ['loan', 'loans'],
    ['order', 'orders'],
  ] as const)('fetches the %s it names', async (type, collection) => {
    const mock = mockFetch().enqueue(json(200, { id: 'abc' }));
    const http = new HttpClient({
      baseUrl: 'https://api.test',
      credentials: credentialsFromAuth({ type: 'token', token: 'tok' }),
      fetch: mock.fetch,
    });
    const event =
      type === 'order'
        ? parseStatusWebhook({ type, id: 'abc', status: 'approved', reference_id: null })
        : parseStatusWebhook({ type, id: 'abc', status: 'approved' });
    const subject = await retrieveWebhookSubject(http, event);
    expect(subject).toEqual({ type, [type]: { id: 'abc' } });
    expect(mock.requests[0]?.url).toBe(`https://api.test/api/v2/${collection}/abc`);
    expect(mock.requests[0]?.headers.get('authorization')).toBe('Token tok');
  });
});
