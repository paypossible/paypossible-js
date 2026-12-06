import { type OperationId, operations } from '../generated/operations.ts';
import { type CredentialProvider, sendsCredentials } from './auth.ts';
import { APIError, ConnectionError, createAPIError, TimeoutError } from './errors.ts';
import { shouldRetry } from './retry.ts';
import type {
  ApiResponse,
  PathParams,
  QueryParams,
  RequestBody,
  RequestOptions,
  SuccessBody,
} from './types.ts';
import { buildPath, buildQuery, normaliseBaseUrl, type QueryInput } from './url.ts';

export type Sleep = (ms: number, signal: AbortSignal | undefined) => Promise<void>;

export interface HttpClientConfig {
  baseUrl: string;
  credentials: CredentialProvider | null;
  fetch?: typeof fetch;
  /** Per-attempt timeout in milliseconds. */
  timeout?: number;
  maxRetries?: number;
  defaultHeaders?: Record<string, string>;
  /** Injectable for tests. */
  sleep?: Sleep;
  /** Injectable for tests; used for retry jitter. */
  random?: () => number;
}

export interface RequestInput<Id extends OperationId> {
  path?: PathParams<Id> | undefined;
  query?: QueryParams<Id> | undefined;
  /**
   * An already-encoded query string (`?cursor=...&status=sent`), used to follow
   * a page link exactly as the API gave it. Mutually exclusive with `query`.
   */
  search?: string | undefined;
  body?: RequestBody<Id> | undefined;
  options?: RequestOptions | undefined;
}

export const DEFAULT_TIMEOUT_MS = 60_000;
export const DEFAULT_MAX_RETRIES = 2;

/** Resolves after `ms`, or rejects with the signal's reason if it aborts first. */
export const defaultSleep: Sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });

function checkNonNegative(name: string, value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new TypeError(`${name} must be a non-negative number, got ${value}`);
  }
  return value;
}

/**
 * Sends one operation's request and returns its parsed response, or throws a
 * typed error. Everything about an operation (method, path, auth mode, body)
 * comes from the generated operations table, so behaviour follows the spec.
 */
export class HttpClient {
  readonly #baseUrl: string;
  readonly #credentials: CredentialProvider | null;
  readonly #fetch: typeof fetch;
  readonly #timeout: number;
  readonly #maxRetries: number;
  readonly #defaultHeaders: Record<string, string>;
  readonly #sleep: Sleep;
  readonly #random: () => number;

  constructor(config: HttpClientConfig) {
    const fetchImpl = config.fetch ?? globalThis.fetch;
    if (typeof fetchImpl !== 'function') {
      throw new TypeError('No fetch implementation found: pass `fetch` in the client config');
    }
    this.#baseUrl = normaliseBaseUrl(config.baseUrl);
    this.#credentials = config.credentials;
    this.#fetch = config.fetch ?? fetchImpl.bind(globalThis);
    this.#timeout = checkNonNegative('timeout', config.timeout ?? DEFAULT_TIMEOUT_MS);
    this.#maxRetries = checkNonNegative('maxRetries', config.maxRetries ?? DEFAULT_MAX_RETRIES);
    this.#defaultHeaders = { ...config.defaultHeaders };
    this.#sleep = config.sleep ?? defaultSleep;
    this.#random = config.random ?? Math.random;
  }

  /** The API origin requests go to, e.g. `https://app.paypossible.com`. */
  get baseUrl(): string {
    return this.#baseUrl;
  }

  async request<Id extends OperationId>(
    operationId: Id,
    input: RequestInput<Id> = {},
  ): Promise<ApiResponse<SuccessBody<Id>>> {
    const meta = operations[operationId];
    const options = input.options ?? {};
    if (input.search !== undefined && input.query !== undefined) {
      throw new TypeError(`${operationId}: pass either query or search, not both`);
    }
    if (input.search !== undefined && input.search !== '' && !input.search.startsWith('?')) {
      throw new TypeError(`${operationId}: search must start with "?"`);
    }
    const url =
      this.#baseUrl +
      buildPath(operationId, meta.path, input.path as Record<string, string> | undefined) +
      (input.search ?? buildQuery(input.query as QueryInput | undefined));

    let body: string | undefined;
    if (input.body !== undefined) {
      if (meta.body === 'none') throw new TypeError(`${operationId} does not take a request body`);
      body = JSON.stringify(input.body);
    } else if (meta.body === 'required') {
      throw new TypeError(`${operationId} requires a request body`);
    }

    const headers = await this.#headers(meta.auth, body !== undefined, options.headers);
    const timeout = checkNonNegative('timeout', options.timeout ?? this.#timeout);
    const maxRetries = checkNonNegative('maxRetries', options.maxRetries ?? this.#maxRetries);

    for (let attempt = 0; ; attempt++) {
      try {
        return await this.#attempt<SuccessBody<Id>>(operationId, meta.method, url, headers, body, {
          signal: options.signal,
          timeout,
        });
      } catch (error) {
        const decision = shouldRetry({
          method: meta.method,
          error,
          attempt,
          maxRetries,
          random: this.#random,
        });
        if (!decision.retry) throw error;
        await this.#sleep(decision.delayMs, options.signal);
      }
    }
  }

  async #headers(
    mode: (typeof operations)[OperationId]['auth'],
    hasBody: boolean,
    extra: Record<string, string> | undefined,
  ): Promise<Headers> {
    const headers = new Headers({ Accept: 'application/json' });
    if (hasBody) headers.set('Content-Type', 'application/json');
    for (const [name, value] of Object.entries({ ...this.#defaultHeaders, ...extra })) {
      headers.set(name, value);
    }
    if (!sendsCredentials(mode)) {
      // Public endpoints ignore credentials and the passcode endpoints reject
      // them, so none are sent, even if set through custom headers.
      headers.delete('Authorization');
    } else if (this.#credentials !== null) {
      headers.set('Authorization', await this.#credentials.authorization());
    }
    return headers;
  }

  async #attempt<T>(
    operationId: string,
    method: string,
    url: string,
    headers: Headers,
    body: string | undefined,
    { signal, timeout }: { signal: AbortSignal | undefined; timeout: number },
  ): Promise<ApiResponse<T>> {
    const timeoutSignal = AbortSignal.timeout(timeout);
    const combined =
      signal === undefined ? timeoutSignal : AbortSignal.any([signal, timeoutSignal]);

    let response: Response;
    let text: string;
    try {
      response = await this.#fetch(url, {
        method,
        headers,
        ...(body === undefined ? {} : { body }),
        signal: combined,
      });
      text = await response.text();
    } catch (error) {
      if (signal?.aborted) throw signal.reason;
      if (timeoutSignal.aborted) throw new TimeoutError(operationId, timeout);
      throw new ConnectionError(operationId, error);
    }

    const init = { operationId, status: response.status, headers: response.headers };
    const isJson = /\bjson\b/i.test(response.headers.get('content-type') ?? '');
    let parsed: unknown;
    if (text === '') {
      parsed = undefined;
    } else if (isJson) {
      try {
        parsed = JSON.parse(text);
      } catch {
        if (response.ok) {
          throw new APIError(
            { ...init, body: text },
            `${operationId} failed: ${response.status} response was not valid JSON`,
          );
        }
        parsed = text;
      }
    } else if (response.ok) {
      throw new APIError(
        { ...init, body: text },
        `${operationId} failed: ${response.status} response was not JSON`,
      );
    } else {
      parsed = text;
    }

    if (!response.ok) throw createAPIError({ ...init, body: parsed });
    return { data: parsed as T, status: response.status, headers: response.headers };
  }
}
