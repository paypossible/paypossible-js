import { describe, expect, it } from 'vitest';
import { credentialsFromAuth } from '../../src/core/auth.ts';
import { ValidationError } from '../../src/core/errors.ts';
import { HttpClient } from '../../src/core/http.ts';
import { listPage, Page, PagePromise } from '../../src/core/pagination.ts';
import { json, mockFetch, recordingSleep } from '../helpers/mock-fetch.ts';

const BASE = 'https://api.test';

function setup() {
  const mock = mockFetch();
  const http = new HttpClient({
    baseUrl: BASE,
    credentials: credentialsFromAuth({ type: 'token', token: 'tok' }),
    fetch: mock.fetch,
    sleep: recordingSleep().sleep,
  });
  return { http, mock };
}

function page(
  results: unknown[],
  links: { next?: string | null; previous?: string | null } = {},
  count: { count?: number | null; count_capped?: boolean | null } = {},
) {
  return json(200, {
    results,
    next: links.next ?? null,
    previous: links.previous ?? null,
    count: count.count ?? null,
    count_capped: count.count_capped ?? null,
  });
}

const leadsUrl = (query: string) => `${BASE}/api/v2/leads?${query}`;

describe('listPage', () => {
  it('resolves to the first page, with its count', async () => {
    const { http, mock } = setup();
    mock.enqueue(
      page([{ id: 'a' }], { next: leadsUrl('cursor=p2') }, { count: 12345, count_capped: true }),
    );
    const first = await listPage(http, 'listLeads', { query: { count: true } });
    expect(first).toBeInstanceOf(Page);
    expect(first.results).toEqual([{ id: 'a' }]);
    expect(first.count).toBe(12345);
    expect(first.countCapped).toBe(true);
    expect(first.hasNextPage()).toBe(true);
    expect(first.hasPreviousPage()).toBe(false);
    expect(mock.requests[0]?.url).toBe(leadsUrl('count=true'));
  });

  it('moves between pages with nextPage() and previousPage()', async () => {
    const { http, mock } = setup();
    mock.enqueue(
      page([{ id: 'a' }], { next: leadsUrl('cursor=p2&status=pending') }),
      page([{ id: 'b' }], { previous: leadsUrl('cursor=p1&status=pending') }),
      page([{ id: 'a' }], { next: leadsUrl('cursor=p2&status=pending') }),
    );
    const first = await listPage(http, 'listLeads', { query: { status: ['pending'] } });
    const second = await first.nextPage();
    expect(second.results).toEqual([{ id: 'b' }]);
    const back = await second.previousPage();
    expect(back.results).toEqual([{ id: 'a' }]);
    expect(mock.requests.map((r) => r.url)).toEqual([
      leadsUrl('status=pending'),
      leadsUrl('cursor=p2&status=pending'),
      leadsUrl('cursor=p1&status=pending'),
    ]);
  });

  it('iterates every item across pages with for await', async () => {
    const { http, mock } = setup();
    mock.enqueue(
      page([{ id: 'a' }, { id: 'b' }], { next: leadsUrl('cursor=2') }),
      page([{ id: 'c' }], { next: leadsUrl('cursor=3') }),
      page([{ id: 'd' }]),
    );
    const ids: string[] = [];
    for await (const lead of listPage(http, 'listLeads')) ids.push(lead.id);
    expect(ids).toEqual(['a', 'b', 'c', 'd']);
    expect(mock.requests).toHaveLength(3);
  });

  it('iterates pages with pages()', async () => {
    const { http, mock } = setup();
    mock.enqueue(page([{ id: 'a' }], { next: leadsUrl('cursor=2') }), page([{ id: 'b' }]));
    const sizes: number[] = [];
    for await (const p of listPage(http, 'listLeads').pages()) sizes.push(p.results.length);
    expect(sizes).toEqual([1, 1]);
  });

  it('iterates a page it has already awaited from that page onwards', async () => {
    const { http, mock } = setup();
    mock.enqueue(page([{ id: 'a' }], { next: leadsUrl('cursor=2') }), page([{ id: 'b' }]));
    const first = await listPage(http, 'listLeads');
    const ids: string[] = [];
    for await (const lead of first) ids.push(lead.id);
    expect(ids).toEqual(['a', 'b']);
  });

  it('never sends credentials to the host in a page link', async () => {
    const { http, mock } = setup();
    mock.enqueue(
      page([{ id: 'a' }], { next: 'https://evil.test/elsewhere?cursor=abc&status=pending' }),
      page([]),
    );
    const first = await listPage(http, 'listLeads');
    await first.nextPage();
    expect(mock.requests[1]?.url).toBe(leadsUrl('cursor=abc&status=pending'));
    expect(mock.requests.every((r) => r.url.startsWith(`${BASE}/`))).toBe(true);
  });

  it('keeps path params and request options on later pages', async () => {
    const { http, mock } = setup();
    const usersUrl = `${BASE}/api/v2/businesses/biz-1/users`;
    mock.enqueue(page([{ id: 'u1' }], { next: `${usersUrl}?cursor=2` }), page([{ id: 'u2' }]));
    const all = [];
    for await (const user of listPage(http, 'listBusinessUsers', {
      path: { id: 'biz-1' },
      options: { headers: { 'X-Trace': 't1' } },
    })) {
      all.push(user);
    }
    expect(all).toHaveLength(2);
    expect(mock.requests.map((r) => r.url)).toEqual([usersUrl, `${usersUrl}?cursor=2`]);
    expect(mock.requests.map((r) => r.headers.get('x-trace'))).toEqual(['t1', 't1']);
  });

  it('refuses to go past the last or first page', async () => {
    const { http, mock } = setup();
    mock.enqueue(page([]));
    const only = await listPage(http, 'listLeads');
    await expect(only.nextPage()).rejects.toThrow('listLeads: there is no next page');
    await expect(only.previousPage()).rejects.toThrow('listLeads: there is no previous page');
  });

  it('surfaces a bad cursor as a ValidationError', async () => {
    const { http, mock } = setup();
    mock.enqueue(
      page([], { next: leadsUrl('cursor=stale') }),
      json(400, { cursor: [{ code: 'invalid_cursor', message: 'Invalid cursor' }] }),
    );
    const first = await listPage(http, 'listLeads');
    const error = await first.nextPage().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).hasCode('invalid_cursor', 'cursor')).toBe(true);
  });

  it('rejects both await and for await when the first page fails', async () => {
    const { http, mock } = setup();
    mock.enqueue(json(404, { detail: 'Not found.', code: 'not_found' }));
    await expect(listPage(http, 'listLeads')).rejects.toThrow('404');

    mock.enqueue(json(404, { detail: 'Not found.', code: 'not_found' }));
    const iterate = async () => {
      for await (const _ of listPage(http, 'listLeads')) {
        // unreachable
      }
    };
    await expect(iterate()).rejects.toThrow('404');
  });

  it('returns plain promises from then()', async () => {
    const { http, mock } = setup();
    mock.enqueue(page([]));
    const pending = listPage(http, 'listLeads');
    expect(pending).toBeInstanceOf(PagePromise);
    const chained = pending.then((p) => p.results.length);
    expect(chained).not.toBeInstanceOf(PagePromise);
    expect(await chained).toBe(0);
  });
});
