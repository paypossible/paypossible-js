/**
 * @paypossible/sdk: a TypeScript client for the PayPossible v2 API.
 */
export type { Auth, JwtAuth, TokenAuth, TokenSource } from './core/auth.ts';
export {
  APIError,
  type ApiErrorCode,
  AuthenticationError,
  BadRequestError,
  ConnectionError,
  InternalServerError,
  InvalidWebhookError,
  isAPIError,
  JwtRefreshError,
  MethodNotAllowedError,
  NotFoundError,
  PayPossibleError,
  PermissionDeniedError,
  RateLimitError,
  TaskTimeoutError,
  TimeoutError,
  UnsupportedMediaTypeError,
  ValidationError,
} from './core/errors.ts';
export { type FlatFieldError, flattenFieldErrors } from './core/field-errors.ts';
export { isMoney, money } from './core/money.ts';
export { type ItemOf, type ListOperationId, Page, PagePromise } from './core/pagination.ts';
export type { WaitForTaskOptions } from './core/tasks.ts';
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
export {
  type LeadStatusWebhook,
  type LoanStatusWebhook,
  type OrderStatusWebhook,
  parseStatusWebhook,
  type StatusWebhook,
  type WebhookSubject,
} from './webhooks.ts';
