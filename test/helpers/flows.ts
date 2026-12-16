/** Shared fixtures for the `client.flows` tests: a mocked client, ids and a fake clock. */
import { expect } from 'vitest';
import { type ClientOptions, PayPossible } from '../../src/client.ts';
import { FlowError } from '../../src/flows/errors.ts';
import type { FlowDeps } from '../../src/flows/run.ts';
import { type FakeClock, fakeClock } from './clock.ts';
import { json, type MockFetch, mockFetch } from './mock-fetch.ts';

export const BASE = 'https://api.test';
export const API_TOKEN = 'api-token';
export const TASK_ID = 'c0ffee00-task';
export const LEAD_ID = '0f1e2d3c-4b5a-4968-8776-655443322110';
export const COPY_ID = '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d';
export const CART_ID = '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e';
export const OFFER_ID = '5e4d3c2b-1a0f-4e9d-8c7b-6a5f4e3d2c1b';
export const LOAN_ID = '8a7b6c5d-4e3f-4a2b-9c1d-0e9f8a7b6c5d';
export const ORDER_ID = '3c2b1a0f-9e8d-4c7b-a6f5-e4d3c2b1a0f9';

const NAMES: [string, string][] = [
  [LEAD_ID, ':lead'],
  [COPY_ID, ':copy'],
  [CART_ID, ':cart'],
  [OFFER_ID, ':offer'],
  [LOAN_ID, ':loan'],
  [ORDER_ID, ':order'],
];

export function task(state: string): Response {
  return json(200, { id: TASK_ID, state, progress: null });
}

/** A one-page (or linked) list response. */
export function page(results: object[], next: string | null = null): Response {
  return json(200, { next, previous: null, count: null, count_capped: null, results });
}

export interface FlowSetup {
  client: PayPossible;
  mock: MockFetch;
  deps: FlowDeps;
  /** Every sleep, in ms. */
  delays: number[];
  clock: FakeClock;
  calls: () => string[];
  body: (index: number) => unknown;
}

/** A client with mocked `fetch`, a fake clock and sleep, for running a flow. */
export function flowSetup(
  auth: ClientOptions['auth'] = { type: 'token', token: API_TOKEN },
): FlowSetup {
  const mock = mockFetch();
  const clock = fakeClock();
  const delays: number[] = [];
  const client = new PayPossible({ auth: auth ?? null, baseUrl: BASE, fetch: mock.fetch });
  const deps: FlowDeps = {
    now: clock.now,
    sleep: async (ms, signal) => {
      delays.push(ms);
      clock.advance(ms);
      if (signal?.aborted) throw signal.reason;
    },
  };
  /** "METHOD /path" of each request, without the query, with ids named (`:lead`, `:order`, ...). */
  const calls = (): string[] =>
    mock.requests.map((r) => {
      let path = new URL(r.url).pathname;
      for (const [id, name] of NAMES) path = path.replace(id, name);
      return `${r.method} ${path}`;
    });
  /** The JSON body of the nth request. */
  const body = (index: number): unknown => JSON.parse(mock.requests[index]?.body ?? 'null');
  return { client, mock, deps, delays, clock, calls, body };
}

/** Awaits a flow that should fail, and returns its `FlowError`. */
export async function failure(promise: Promise<unknown>): Promise<FlowError> {
  const error = await promise.then(
    () => {
      throw new Error('expected the flow to fail');
    },
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(FlowError);
  return error as FlowError;
}
