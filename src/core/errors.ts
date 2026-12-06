import type { ErrorCode, FieldErrorCode, ValidationErrors } from '../generated/schemas.ts';
import { type FlatFieldError, flattenFieldErrors } from './field-errors.ts';

/** Shared across copies of the SDK (ESM and CJS builds), unlike the class itself. */
const BRAND = Symbol.for('@paypossible/sdk/error');

/** Error codes the API documents, or one added since this SDK was built. */
export type ApiErrorCode = ErrorCode | (string & {});

/**
 * Base class of every error this SDK throws.
 *
 * Use `PayPossibleError.is(err)` rather than `instanceof` when your app may load
 * two copies of the SDK (for example its ESM and CJS builds).
 */
export class PayPossibleError extends Error {
  override name = 'PayPossibleError';

  constructor(message?: string, options?: ErrorOptions) {
    super(message, options);
    Object.defineProperty(this, BRAND, { value: true });
  }

  static is(value: unknown): value is PayPossibleError {
    return typeof value === 'object' && value !== null && BRAND in value;
  }
}

export interface APIErrorInit {
  operationId: string;
  status: number;
  headers: Headers;
  body: unknown;
}

function errorResponseFields(body: unknown): { code: string; detail: string } | undefined {
  if (typeof body !== 'object' || body === null) return undefined;
  const { code, detail } = body as Record<string, unknown>;
  return typeof code === 'string' && typeof detail === 'string' ? { code, detail } : undefined;
}

/**
 * The API answered with an error status.
 *
 * `code` is stable and machine-readable; branch on it, never on `detail` or
 * `message`. The message names the operation, status, code and detail only. It
 * never includes the URL, headers or request body, which may hold personal data.
 */
export class APIError extends PayPossibleError {
  override name = 'APIError';
  readonly operationId: string;
  readonly status: number;
  readonly code: ApiErrorCode | undefined;
  readonly detail: string | undefined;
  readonly headers: Headers;
  /** The parsed JSON body, or the raw text when it wasn't JSON. */
  readonly body: unknown;

  constructor(init: APIErrorInit, message?: string) {
    const fields = errorResponseFields(init.body);
    super(
      message ??
        `${init.operationId} failed: ${init.status}${
          fields === undefined ? '' : ` ${fields.code}: ${fields.detail}`
        }`,
    );
    this.operationId = init.operationId;
    this.status = init.status;
    this.code = fields?.code;
    this.detail = fields?.detail;
    this.headers = init.headers;
    this.body = init.body;
  }
}

/** 400 with a `{detail, code}` body: `parse_error`, `loan_declined` or `loan_locked`. */
export class BadRequestError extends APIError {
  override name = 'BadRequestError';
}

const SUMMARY_LIMIT = 5;

function summarise(fieldErrors: FlatFieldError[]): string {
  if (fieldErrors.length === 0) return 'invalid input';
  const shown = fieldErrors.slice(0, SUMMARY_LIMIT).map((e) => `${e.path}: ${e.code}`);
  const more = fieldErrors.length - shown.length;
  return `invalid input (${shown.join(', ')}${more > 0 ? `, and ${more} more` : ''})`;
}

/**
 * 400 with field errors, for a request body or a list's query parameters.
 * The message lists paths and codes, never the values sent.
 */
export class ValidationError extends APIError {
  override name = 'ValidationError';
  readonly errors: ValidationErrors;
  readonly #flat: FlatFieldError[];

  constructor(init: APIErrorInit & { body: ValidationErrors }) {
    const flat = flattenFieldErrors(init.body);
    super(init, `${init.operationId} failed: 400 ${summarise(flat)}`);
    this.errors = init.body;
    this.#flat = flat;
  }

  /** Every field error, flattened, with dotted paths such as `personal.ssn`. */
  fieldErrors(): FlatFieldError[] {
    return [...this.#flat];
  }

  /** The errors for one path, e.g. `forField('personal.ssn')`. */
  forField(path: string): FlatFieldError[] {
    return this.#flat.filter((error) => error.path === path);
  }

  /** Whether any error (or any error at `path`) has this code. */
  hasCode(code: FieldErrorCode | (string & {}), path?: string): boolean {
    return this.#flat.some(
      (error) => error.code === code && (path === undefined || error.path === path),
    );
  }
}

/** 401: credentials missing (`not_authenticated`) or rejected (`authentication_failed`). */
export class AuthenticationError extends APIError {
  override name = 'AuthenticationError';
  /** The schemes the API accepts, from `WWW-Authenticate`. */
  readonly wwwAuthenticate: string | undefined = this.headers.get('www-authenticate') ?? undefined;
}

/**
 * 403. Check `code`: `transition_not_allowed` (an action in the wrong state),
 * `permission_denied`, `account_locked`, `token_blacklisted`.
 */
export class PermissionDeniedError extends APIError {
  override name = 'PermissionDeniedError';
}

/** 404: `not_found` (or outside your access), or `as_low_as_unavailable`. */
export class NotFoundError extends APIError {
  override name = 'NotFoundError';
}

/** 405: the path doesn't support this method. */
export class MethodNotAllowedError extends APIError {
  override name = 'MethodNotAllowedError';
  /** The methods the path does support, from `Allow`. */
  readonly allow: string[] = (this.headers.get('allow') ?? '')
    .split(',')
    .map((method) => method.trim())
    .filter((method) => method !== '');
}

/** 415: the request body wasn't declared as JSON. */
export class UnsupportedMediaTypeError extends APIError {
  override name = 'UnsupportedMediaTypeError';
}

/** 429: rate limited. */
export class RateLimitError extends APIError {
  override name = 'RateLimitError';
  /** Seconds to wait before retrying, from `Retry-After`. */
  readonly retryAfter: number | undefined = parseRetryAfter(this.headers.get('retry-after'));
}

/** 5xx: an unexpected failure on PayPossible's side. */
export class InternalServerError extends APIError {
  override name = 'InternalServerError';
}

/** The request never got a response: DNS, TLS, connection reset, and so on. */
export class ConnectionError extends PayPossibleError {
  override name = 'ConnectionError';

  constructor(operationId: string, cause: unknown) {
    super(`${operationId} failed: could not reach the API`, { cause });
  }
}

/** No response within the timeout. */
export class TimeoutError extends PayPossibleError {
  override name = 'TimeoutError';
  /** The timeout that expired, in milliseconds. */
  readonly timeout: number;

  constructor(operationId: string, timeout: number) {
    super(`${operationId} failed: no response within ${timeout} ms`);
    this.timeout = timeout;
  }
}

/**
 * The JWT expired and couldn't be refreshed. Log in again (`tokens.create` or a
 * one-time passcode) and give the client the new token. `cause` holds the
 * refresh failure, e.g. a `ValidationError` with `refresh_expired` once the
 * 7-day refresh window has passed.
 */
export class JwtRefreshError extends PayPossibleError {
  override name = 'JwtRefreshError';

  constructor(cause: unknown) {
    super('The JWT has expired and could not be refreshed; log in again for a new token', {
      cause,
    });
  }
}

/**
 * `tasks.wait` gave up before the task finished. Unknown or expired task ids
 * report `queued` forever, so a task that never leaves `queued` may not exist.
 */
export class TaskTimeoutError<Task = unknown> extends PayPossibleError {
  override name = 'TaskTimeoutError';
  readonly taskId: string;
  /** The timeout that expired, in milliseconds. */
  readonly timeout: number;
  /** The task as last reported. */
  readonly lastTask: Task;

  constructor(taskId: string, timeout: number, lastTask: Task) {
    super(
      `Task ${taskId} did not finish within ${timeout} ms (last state: ${
        (lastTask as { state?: unknown }).state ?? 'unknown'
      }). Unknown or expired task ids report "queued" forever.`,
    );
    this.taskId = taskId;
    this.timeout = timeout;
    this.lastTask = lastTask;
  }
}

/** A webhook body that isn't a valid `statusChanged` payload. Answer it with 400. */
export class InvalidWebhookError extends PayPossibleError {
  override name = 'InvalidWebhookError';
}

/** Parses `Retry-After`: delay seconds (as the API sends) or an HTTP date. */
export function parseRetryAfter(
  value: string | null,
  now: number = Date.now(),
): number | undefined {
  if (value === null) return undefined;
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  // An HTTP date always has a weekday and month name; this also stops
  // Date.parse from reading values such as "-5" as a year.
  if (!/[a-z]/i.test(trimmed)) return undefined;
  const date = Date.parse(trimmed);
  if (Number.isNaN(date)) return undefined;
  return Math.max(0, Math.ceil((date - now) / 1000));
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Builds the error class matching a response's status and body. */
export function createAPIError(init: APIErrorInit): APIError {
  const { status, body } = init;
  if (status === 400) {
    if (errorResponseFields(body) === undefined && isPlainObject(body)) {
      return new ValidationError({ ...init, body: body as ValidationErrors });
    }
    return new BadRequestError(init);
  }
  if (status === 401) return new AuthenticationError(init);
  if (status === 403) return new PermissionDeniedError(init);
  if (status === 404) return new NotFoundError(init);
  if (status === 405) return new MethodNotAllowedError(init);
  if (status === 415) return new UnsupportedMediaTypeError(init);
  if (status === 429) return new RateLimitError(init);
  if (status >= 500) return new InternalServerError(init);
  return new APIError(init);
}

/**
 * Narrows an unknown error to an `APIError`, optionally with a given code:
 * `if (isAPIError(err, 'transition_not_allowed')) { ... }`.
 */
export function isAPIError<Code extends ApiErrorCode>(
  value: unknown,
  code?: Code,
): value is APIError & { code: Code } {
  return (
    PayPossibleError.is(value) &&
    'status' in value &&
    (code === undefined || (value as APIError).code === code)
  );
}
