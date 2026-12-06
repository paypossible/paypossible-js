import { describe, expect, it } from 'vitest';
import {
  APIError,
  AuthenticationError,
  BadRequestError,
  createAPIError,
  InternalServerError,
  isAPIError,
  MethodNotAllowedError,
  NotFoundError,
  PayPossibleError,
  PermissionDeniedError,
  parseRetryAfter,
  RateLimitError,
  UnsupportedMediaTypeError,
  ValidationError,
} from '../../src/core/errors.ts';

function errorFor(status: number, body: unknown, headers: Record<string, string> = {}) {
  return createAPIError({ operationId: 'testOp', status, headers: new Headers(headers), body });
}

const errorResponse = (code: string, detail = 'Something.') => ({ code, detail });

describe('createAPIError', () => {
  it('maps a 400 ErrorResponse to BadRequestError', () => {
    const error = errorFor(400, errorResponse('loan_declined', 'The loan was declined.'));
    expect(error).toBeInstanceOf(BadRequestError);
    expect(error.code).toBe('loan_declined');
    expect(error.detail).toBe('The loan was declined.');
    expect(error.message).toBe('testOp failed: 400 loan_declined: The loan was declined.');
  });

  it('maps 400 field errors to ValidationError', () => {
    const error = errorFor(400, {
      personal: { ssn: [{ code: 'required', message: 'Required.' }] },
    });
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.code).toBeUndefined();
    const validation = error as ValidationError;
    expect(validation.fieldErrors()).toEqual([
      { path: 'personal.ssn', code: 'required', message: 'Required.' },
    ]);
    expect(validation.hasCode('required')).toBe(true);
    expect(validation.hasCode('required', 'personal.ssn')).toBe(true);
    expect(validation.hasCode('required', 'personal.dob')).toBe(false);
    expect(validation.forField('personal.ssn')).toHaveLength(1);
  });

  it('maps an unparseable 400 to BadRequestError without a code', () => {
    const error = errorFor(400, '<html>Bad Request</html>');
    expect(error).toBeInstanceOf(BadRequestError);
    expect(error.code).toBeUndefined();
    expect(error.body).toBe('<html>Bad Request</html>');
    expect(error.message).toBe('testOp failed: 400');
  });

  it.each([
    [401, AuthenticationError, 'authentication_failed'],
    [403, PermissionDeniedError, 'transition_not_allowed'],
    [404, NotFoundError, 'as_low_as_unavailable'],
    [405, MethodNotAllowedError, 'method_not_allowed'],
    [415, UnsupportedMediaTypeError, 'unsupported_media_type'],
    [429, RateLimitError, 'throttled'],
    [500, InternalServerError, 'server_error'],
    [502, InternalServerError, 'server_error'],
  ] as const)('maps %i to %o', (status, ErrorClass, code) => {
    const error = errorFor(status, errorResponse(code));
    expect(error).toBeInstanceOf(ErrorClass);
    expect(error.status).toBe(status);
    expect(error.code).toBe(code);
  });

  it('maps other statuses to a plain APIError', () => {
    const error = errorFor(418, errorResponse('teapot'));
    expect(error.constructor).toBe(APIError);
  });

  it('keeps codes this SDK does not know', () => {
    expect(errorFor(403, errorResponse('brand_new_code')).code).toBe('brand_new_code');
  });

  it('reads WWW-Authenticate, Allow and Retry-After', () => {
    const auth = errorFor(401, errorResponse('not_authenticated'), {
      'WWW-Authenticate': 'JWT realm="api"',
    }) as AuthenticationError;
    expect(auth.wwwAuthenticate).toBe('JWT realm="api"');

    const method = errorFor(405, errorResponse('method_not_allowed'), {
      Allow: 'GET, PATCH',
    }) as MethodNotAllowedError;
    expect(method.allow).toEqual(['GET', 'PATCH']);

    const limited = errorFor(429, errorResponse('throttled'), {
      'Retry-After': '12',
    }) as RateLimitError;
    expect(limited.retryAfter).toBe(12);
  });
});

describe('ValidationError message', () => {
  it('lists paths and codes but never the values sent', () => {
    const error = errorFor(400, {
      personal: { ssn: [{ code: 'invalid_ssn', message: 'Invalid SSN.' }] },
      a: [{ code: 'x1', message: 'm' }],
      b: [{ code: 'x2', message: 'm' }],
      c: [{ code: 'x3', message: 'm' }],
      d: [{ code: 'x4', message: 'm' }],
      e: [{ code: 'x5', message: 'm' }],
    });
    expect(error.message).toBe(
      'testOp failed: 400 invalid input (personal.ssn: invalid_ssn, a: x1, b: x2, c: x3, d: x4, and 1 more)',
    );
  });
});

describe('PayPossibleError.is', () => {
  it('recognises errors from this copy of the SDK', () => {
    expect(PayPossibleError.is(errorFor(404, errorResponse('not_found')))).toBe(true);
    expect(PayPossibleError.is(new Error('nope'))).toBe(false);
    expect(PayPossibleError.is(null)).toBe(false);
  });

  it('recognises errors from another copy through the shared brand', () => {
    const foreign = Object.defineProperty(
      new Error('other copy'),
      Symbol.for('@paypossible/sdk/error'),
      {
        value: true,
      },
    );
    expect(PayPossibleError.is(foreign)).toBe(true);
  });
});

describe('isAPIError', () => {
  it('narrows by code', () => {
    const error: unknown = errorFor(403, errorResponse('transition_not_allowed'));
    expect(isAPIError(error)).toBe(true);
    expect(isAPIError(error, 'transition_not_allowed')).toBe(true);
    expect(isAPIError(error, 'permission_denied')).toBe(false);
    expect(isAPIError(new Error('plain'))).toBe(false);
  });
});

describe('parseRetryAfter', () => {
  it('reads delay seconds', () => {
    expect(parseRetryAfter('0')).toBe(0);
    expect(parseRetryAfter(' 30 ')).toBe(30);
  });

  it('reads an HTTP date relative to now', () => {
    const now = Date.parse('2026-12-06T12:00:00Z');
    expect(parseRetryAfter('Sun, 06 Dec 2026 12:00:10 GMT', now)).toBe(10);
    expect(parseRetryAfter('Sun, 06 Dec 2026 11:00:00 GMT', now)).toBe(0);
  });

  it('ignores missing or malformed values', () => {
    expect(parseRetryAfter(null)).toBeUndefined();
    expect(parseRetryAfter('soon')).toBeUndefined();
    expect(parseRetryAfter('-5')).toBeUndefined();
  });
});
