/**
 * @paypossible/sdk: a TypeScript client for the PayPossible v2 API.
 *
 * Stage 1 exports the generated types; the client runtime follows.
 */
export type {
  components,
  operations as OperationTypes,
  paths,
  webhooks,
} from './generated/openapi.ts';
export type { AuthMode, ErrorCodesOf, OperationId, OperationMeta } from './generated/operations.ts';
export type * from './generated/schemas.ts';
export { VERSION } from './version.ts';
