/**
 * @paypossible/sdk: a TypeScript client for the PayPossible v2 API.
 */
export type { Auth, TokenSource } from './core/auth.ts';
export {
  APIError,
  type ApiErrorCode,
  AuthenticationError,
  BadRequestError,
  ConnectionError,
  InternalServerError,
  isAPIError,
  MethodNotAllowedError,
  NotFoundError,
  PayPossibleError,
  PermissionDeniedError,
  RateLimitError,
  TimeoutError,
  UnsupportedMediaTypeError,
  ValidationError,
} from './core/errors.ts';
export { type FlatFieldError, flattenFieldErrors } from './core/field-errors.ts';
export { isMoney, money } from './core/money.ts';
export type {
  ApiResponse,
  PathParams,
  QueryParams,
  RequestBody,
  RequestOptions,
  SuccessBody,
} from './core/types.ts';
export type {
  components,
  operations as OperationTypes,
  paths,
  webhooks,
} from './generated/openapi.ts';
export type { AuthMode, ErrorCodesOf, OperationId, OperationMeta } from './generated/operations.ts';
export type * from './generated/schemas.ts';
export { VERSION } from './version.ts';
