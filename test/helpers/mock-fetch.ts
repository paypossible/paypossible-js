/** A scripted `fetch` for tests: replays queued outcomes and records requests. */

export interface RecordedRequest {
  url: string;
  method: string;
  headers: Headers;
  body: string | undefined;
}

type Outcome = Response | Error | 'hang';

export interface MockFetch {
  fetch: typeof fetch;
  requests: RecordedRequest[];
  /** Queues the outcome of the next call. `'hang'` waits until the request is aborted. */
  enqueue(...outcomes: Outcome[]): MockFetch;
}

export function json(
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

export function empty(status: number, headers: Record<string, string> = {}): Response {
  return new Response(null, { status, headers });
}

export function mockFetch(): MockFetch {
  const queue: Outcome[] = [];
  const requests: RecordedRequest[] = [];

  const fetchImpl = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    requests.push({
      url: String(input),
      method: init?.method ?? 'GET',
      headers: new Headers(init?.headers),
      body: typeof init?.body === 'string' ? init.body : undefined,
    });
    const outcome = queue.shift();
    if (outcome === undefined)
      throw new Error(`mockFetch: no response queued for ${String(input)}`);
    if (init?.signal?.aborted) throw init.signal.reason;
    if (outcome === 'hang') {
      return new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
      });
    }
    if (outcome instanceof Error) throw outcome;
    return outcome;
  };

  const mock: MockFetch = {
    fetch: fetchImpl as typeof fetch,
    requests,
    enqueue(...outcomes) {
      queue.push(...outcomes);
      return mock;
    },
  };
  return mock;
}

/** A sleep that records delays and resolves at once, unless the signal has aborted. */
export function recordingSleep(): {
  delays: number[];
  sleep: (ms: number, signal: AbortSignal | undefined) => Promise<void>;
} {
  const delays: number[] = [];
  return {
    delays,
    sleep: async (ms, signal) => {
      delays.push(ms);
      if (signal?.aborted) throw signal.reason;
    },
  };
}
