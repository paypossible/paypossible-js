/**
 * Per-operation request and response types, derived from the generated
 * `operations` interface so they can't drift from openapi.json.
 */
import type { operations as OperationTypes } from '../generated/openapi.ts';
import type { OperationId } from '../generated/operations.ts';

type Op<Id extends OperationId> = OperationTypes[Id];

type JsonContent<T> = T extends { content: { 'application/json': infer Body } } ? Body : undefined;

/** Path parameters, e.g. `{ id: string }`; `never` for operations without any. */
export type PathParams<Id extends OperationId> = Op<Id>['parameters'] extends {
  path: infer Path;
}
  ? Path
  : never;

/** Date-range filters (`<field>__gte` / `<field>__lt`) also accept a `Date`. */
type WithDateFilters<Query> = {
  [Key in keyof Query]: Key extends `${string}__${'gte' | 'lt'}` ? Query[Key] | Date : Query[Key];
};

/** Query parameters; `never` for operations without any. */
export type QueryParams<Id extends OperationId> = Op<Id>['parameters'] extends {
  query?: infer Query;
}
  ? [Query] extends [never]
    ? never
    : WithDateFilters<NonNullable<Query>>
  : never;

/** The JSON request body; `never` for operations without one. */
export type RequestBody<Id extends OperationId> = [NonNullable<Op<Id>['requestBody']>] extends [
  never,
]
  ? never
  : NonNullable<Op<Id>['requestBody']> extends { content: { 'application/json': infer Body } }
    ? Body
    : never;

type SuccessStatus = 200 | 201 | 202 | 204;

/** The JSON body of any documented 2xx response; `undefined` when it has none. */
export type SuccessBody<Id extends OperationId> = {
  [Status in keyof Op<Id>['responses'] & SuccessStatus]: JsonContent<Op<Id>['responses'][Status]>;
}[keyof Op<Id>['responses'] & SuccessStatus];

/** Options accepted by every SDK method as its last argument. */
export interface RequestOptions {
  /** Cancels the request (and any pending retry). Rejects with the signal's reason. */
  signal?: AbortSignal;
  /** Per-attempt timeout in milliseconds. */
  timeout?: number;
  /** Extra headers for this request. */
  headers?: Record<string, string>;
  /** Overrides the client's `maxRetries` for this request. */
  maxRetries?: number;
}

/** A successful response: the parsed body plus its status and headers. */
export interface ApiResponse<T> {
  data: T;
  status: number;
  headers: Headers;
}
