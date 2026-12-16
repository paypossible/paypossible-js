/**
 * @paypossible/sdk: a TypeScript client for the PayPossible v2 API.
 */
export { type ClientOptions, PayPossible } from './client.ts';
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
  AcceptOfferInput,
  ActionRequiredReason,
  DeclinedOffer,
  OfferAcceptanceResult,
  OfferActionRequired,
  SubmittedOffer,
} from './flows/accept-offer.ts';
export {
  type AcceptOfferStep,
  FlowError,
  type FlowName,
  type FlowRecords,
  type FlowStep,
  type PrequalifyCartStep,
  type PrequalifyStep,
} from './flows/errors.ts';
export type {
  ApprovedPrequalification,
  DeclinedPrequalification,
  PrequalificationResult,
  PrequalifyInput,
} from './flows/prequalify.ts';
export type {
  CartPrequalificationResult,
  CartPrequalifyInput,
} from './flows/prequalify-cart.ts';
export type { FlowOptions } from './flows/run.ts';
export type {
  components,
  operations as OperationTypes,
  paths,
  webhooks,
} from './generated/openapi.ts';
export type { AuthMode, ErrorCodesOf, OperationId, OperationMeta } from './generated/operations.ts';
export type * from './generated/schemas.ts';
export type {
  Businesses,
  Classifications,
  ListBusinessesParams,
  ListBusinessUsersParams,
  ListClassificationsParams,
  ListMerchantsParams,
  Merchants,
} from './resources/business.ts';
export type {
  Carts,
  Categories,
  ListCategoriesParams,
  ListProductsParams,
  Products,
} from './resources/catalog.ts';
export type {
  Addresses,
  Emails,
  ListAddressesParams,
  ListEmailsParams,
  ListPhonesParams,
  Phones,
} from './resources/contacts.ts';
export type { Flows } from './resources/flows.ts';
export type {
  ListSourcesParams,
  ListTransfersParams,
  Sources,
  Transfers,
} from './resources/funds.ts';
export type { Leads, ListLeadsParams } from './resources/leads.ts';
export type { ListLoansParams, LoanOrder, Loans } from './resources/loans.ts';
export type { ListOffersParams, Offers } from './resources/offers.ts';
export type { ListOrdersParams, Orders } from './resources/orders.ts';
export type { Otp } from './resources/otp.ts';
export type { Tasks } from './resources/tasks.ts';
export type { Tokens } from './resources/tokens.ts';
export type { Users } from './resources/users.ts';
export type { Webhooks } from './resources/webhooks.ts';
export { VERSION } from './version.ts';
export {
  type LeadStatusWebhook,
  type LoanStatusWebhook,
  type OrderStatusWebhook,
  parseStatusWebhook,
  type StatusWebhook,
  type WebhookSubject,
} from './webhooks.ts';
