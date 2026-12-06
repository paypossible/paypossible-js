import type { OperationId } from '../generated/operations.ts';
import type { HttpClient } from './http.ts';
import type { PathParams, QueryParams, RequestOptions, SuccessBody } from './types.ts';

interface PageBody {
  results: unknown[];
  next: string | null;
  previous: string | null;
  count: number | null;
  count_capped: boolean | null;
}

/** The cursor-paginated list operations (`listLeads`, `listOrders`, ...). */
export type ListOperationId = {
  [Id in OperationId]: SuccessBody<Id> extends PageBody ? Id : never;
}[OperationId];

/** The item type of a list operation, e.g. `Lead` for `listLeads`. */
export type ItemOf<Id extends ListOperationId> =
  SuccessBody<Id> extends { results: (infer Item)[] } ? Item : never;

interface PageRequest {
  http: HttpClient;
  operationId: ListOperationId;
  path: Record<string, string> | undefined;
  options: RequestOptions | undefined;
}

/**
 * Takes only the query string of a page link. The link's host and path are
 * never used, so credentials can't be sent anywhere but the configured API;
 * the query (cursor and filters) is kept exactly as the API gave it.
 */
function searchOf(link: string, baseUrl: string): string {
  return new URL(link, baseUrl).search;
}

async function fetchPage<Item>(request: PageRequest, init: { query?: unknown; search?: string }) {
  const response = await request.http.request(request.operationId, {
    ...(request.path === undefined ? {} : { path: request.path as never }),
    ...(init.query === undefined ? {} : { query: init.query as never }),
    ...(init.search === undefined ? {} : { search: init.search }),
    ...(request.options === undefined ? {} : { options: request.options }),
  });
  return new Page<Item>(request, response.data as PageBody);
}

/**
 * One page of a list. Iterate it with `for await` to get every item from this
 * page onwards; the following pages are fetched as needed.
 */
export class Page<Item> implements AsyncIterable<Item> {
  /** This page's items, in order. */
  readonly results: Item[];
  /** Link to the next page, or null on the last page. */
  readonly next: string | null;
  /** Link to the previous page, or null on the first page. */
  readonly previous: string | null;
  /**
   * Matching results, when `count: true` was asked on the first page; null
   * otherwise. Counted up to 10,000: see `countCapped`.
   */
  readonly count: number | null;
  /** Whether there are more results than `count`; null without `count`. */
  readonly countCapped: boolean | null;
  readonly #request: PageRequest;

  constructor(request: PageRequest, body: PageBody) {
    this.#request = request;
    this.results = body.results as Item[];
    this.next = body.next;
    this.previous = body.previous;
    this.count = body.count;
    this.countCapped = body.count_capped;
  }

  hasNextPage(): boolean {
    return this.next !== null;
  }

  hasPreviousPage(): boolean {
    return this.previous !== null;
  }

  /** Fetches the next page. Throws if this is the last page: check `hasNextPage()`. */
  nextPage(): Promise<Page<Item>> {
    return this.#follow(this.next, 'next');
  }

  /** Fetches the previous page. Throws if this is the first page: check `hasPreviousPage()`. */
  previousPage(): Promise<Page<Item>> {
    return this.#follow(this.previous, 'previous');
  }

  async *[Symbol.asyncIterator](): AsyncIterator<Item> {
    for await (const page of iteratePages<Item>(this)) yield* page.results;
  }

  #follow(link: string | null, which: 'next' | 'previous'): Promise<Page<Item>> {
    if (link === null) {
      return Promise.reject(new Error(`${this.#request.operationId}: there is no ${which} page`));
    }
    return fetchPage<Item>(this.#request, { search: searchOf(link, this.#request.http.baseUrl) });
  }
}

async function* iteratePages<Item>(first: Page<Item>): AsyncGenerator<Page<Item>> {
  let page: Page<Item> | undefined = first;
  while (page !== undefined) {
    yield page;
    page = page.hasNextPage() ? await page.nextPage() : undefined;
  }
}

/**
 * The result of a `list()` call. Await it for the first page, or iterate it
 * with `for await` to get every item across all pages:
 *
 * ```ts
 * const page = await client.leads.list({ count: true });
 * for await (const lead of client.leads.list({ status: ['approved'] })) { ... }
 * for await (const page of client.leads.list().pages()) { ... }
 * ```
 */
export class PagePromise<Item> extends Promise<Page<Item>> implements AsyncIterable<Item> {
  // `then`, `catch` and `finally` return plain Promises, not PagePromises.
  static override get [Symbol.species](): PromiseConstructor {
    return Promise;
  }

  /** Every item across all pages, fetching pages as needed. */
  async *[Symbol.asyncIterator](): AsyncIterator<Item> {
    yield* await this;
  }

  /** Every page in turn, starting with the first. */
  async *pages(): AsyncGenerator<Page<Item>> {
    yield* iteratePages(await this);
  }
}

export interface ListInput<Id extends ListOperationId> {
  path?: PathParams<Id> | undefined;
  query?: QueryParams<Id> | undefined;
  options?: RequestOptions | undefined;
}

/** Starts a list request and returns its `PagePromise`. */
export function listPage<Id extends ListOperationId>(
  http: HttpClient,
  operationId: Id,
  input: ListInput<Id> = {},
): PagePromise<ItemOf<Id>> {
  const request: PageRequest = {
    http,
    operationId,
    path: input.path as Record<string, string> | undefined,
    options: input.options,
  };
  return new PagePromise<ItemOf<Id>>((resolve, reject) => {
    fetchPage<ItemOf<Id>>(request, { query: input.query }).then(resolve, reject);
  });
}
