/**
 * Pure functions that turn the OpenAPI document into the SDK's operations
 * table and schema aliases. No I/O, so they can be unit tested directly.
 */

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type AuthMode = 'required' | 'optional' | 'ignored' | 'anonymousOnly';
export type BodyMode = 'none' | 'optional' | 'required';
export type BadRequestShape = 'validation' | 'error' | 'either' | null;

export interface OperationMeta {
  method: HttpMethod;
  path: string;
  pathParams: string[];
  auth: AuthMode;
  body: BodyMode;
  success: number[];
  badRequest: BadRequestShape;
  errorCodes: Record<string, string[]>;
}

export type OperationsTable = Record<string, OperationMeta>;

/** Minimal shape of the parts of the spec we read. */
interface Ref {
  $ref: string;
}
interface Schema {
  $ref?: string;
  anyOf?: Schema[];
}
interface Response {
  $ref?: string;
  content?: Record<string, { schema?: Schema }>;
  'x-error-codes'?: string[];
}
interface Operation {
  operationId?: string;
  description?: string;
  security?: Record<string, string[]>[];
  requestBody?: { required?: boolean } | Ref;
  responses?: Record<string, Response>;
}
export interface Spec {
  paths: Record<string, Record<string, unknown>>;
  components?: {
    schemas?: Record<string, unknown>;
    responses?: Record<string, Response>;
  };
}

/**
 * Operations the spec marks optional-auth but whose description says any
 * credentials get 403 `permission_denied`. The SDK never sends credentials to them.
 */
export const ANONYMOUS_ONLY: readonly string[] = ['createOtp', 'getOtp', 'verifyOtp'];
const ANONYMOUS_ONLY_MARKER = 'Anonymous callers only';

const METHODS: readonly string[] = ['get', 'post', 'put', 'patch', 'delete'];
const SCHEMA_PREFIX = '#/components/schemas/';
const RESPONSE_PREFIX = '#/components/responses/';

class SpecError extends Error {
  constructor(where: string, problem: string) {
    super(`spec/openapi.json: ${where}: ${problem}`);
    this.name = 'SpecError';
  }
}

function resolveResponse(spec: Spec, response: Response, where: string): Response {
  if (response.$ref === undefined) return response;
  if (!response.$ref.startsWith(RESPONSE_PREFIX)) {
    throw new SpecError(where, `unsupported response $ref ${response.$ref}`);
  }
  const name = response.$ref.slice(RESPONSE_PREFIX.length);
  const resolved = spec.components?.responses?.[name];
  if (resolved === undefined) {
    throw new SpecError(where, `response $ref ${response.$ref} does not resolve`);
  }
  return resolveResponse(spec, resolved, `${where} -> ${name}`);
}

function schemaName(schema: Schema | undefined): string | undefined {
  return schema?.$ref?.startsWith(SCHEMA_PREFIX)
    ? schema.$ref.slice(SCHEMA_PREFIX.length)
    : undefined;
}

/** The set of schema names a response's JSON body may be (anyOf flattened). */
function bodySchemaNames(response: Response, where: string): string[] {
  const schema = response.content?.['application/json']?.schema;
  if (schema === undefined) throw new SpecError(where, 'error response has no JSON schema');
  const options = schema.anyOf ?? [schema];
  return options.map((option) => {
    const name = schemaName(option);
    if (name === undefined) throw new SpecError(where, 'error response schema is not a $ref');
    return name;
  });
}

function badRequestShape(names: string[], where: string): Exclude<BadRequestShape, null> {
  const key = [...names].sort().join('|');
  if (key === 'ValidationErrors') return 'validation';
  if (key === 'ErrorResponse') return 'error';
  if (key === 'ErrorResponse|ValidationErrors') return 'either';
  throw new SpecError(where, `unexpected 400 schema(s): ${names.join(', ')}`);
}

function authMode(op: Operation, operationId: string): AuthMode {
  const security = op.security;
  if (security === undefined) {
    throw new SpecError(operationId, 'missing security (the spec sets it on every operation)');
  }
  const base: AuthMode =
    security.length === 0
      ? 'ignored'
      : security.some((req) => Object.keys(req).length === 0)
        ? 'optional'
        : 'required';

  if (!ANONYMOUS_ONLY.includes(operationId)) return base;
  if (base !== 'optional') {
    throw new SpecError(operationId, `listed as anonymous-only but its security is ${base}`);
  }
  if (!(op.description ?? '').includes(ANONYMOUS_ONLY_MARKER)) {
    throw new SpecError(
      operationId,
      `listed as anonymous-only but its description no longer says "${ANONYMOUS_ONLY_MARKER}"`,
    );
  }
  return 'anonymousOnly';
}

function bodyMode(op: Operation, operationId: string): BodyMode {
  const body = op.requestBody;
  if (body === undefined) return 'none';
  if ('$ref' in body) throw new SpecError(operationId, 'requestBody $ref is not supported');
  return body.required === true ? 'required' : 'optional';
}

function pathParams(path: string): string[] {
  return [...path.matchAll(/\{([^}]+)\}/g)].map((match) => match[1] as string);
}

export function buildOperationsTable(spec: Spec): OperationsTable {
  const table: OperationsTable = {};

  for (const [path, item] of Object.entries(spec.paths)) {
    for (const [key, value] of Object.entries(item)) {
      if (!METHODS.includes(key)) continue;
      const op = value as Operation;
      const method = key.toUpperCase() as HttpMethod;
      const where = `${method} ${path}`;

      const operationId = op.operationId;
      if (operationId === undefined || operationId === '') {
        throw new SpecError(where, 'missing operationId');
      }
      if (operationId in table) {
        throw new SpecError(where, `duplicate operationId ${operationId}`);
      }

      const success: number[] = [];
      const errorCodes: Record<string, string[]> = {};
      let badRequest: BadRequestShape = null;

      for (const [status, raw] of Object.entries(op.responses ?? {})) {
        const at = `${operationId} ${status}`;
        if (/^2\d\d$/.test(status)) {
          success.push(Number(status));
          continue;
        }
        if (!/^[45]\d\d$/.test(status)) throw new SpecError(at, 'unexpected response status');
        if (status === '405') {
          throw new SpecError(at, '405 is documented globally, not per operation');
        }

        const response = resolveResponse(spec, raw, at);
        const names = bodySchemaNames(response, at);
        if (status === '400') {
          badRequest = badRequestShape(names, at);
        } else if (names.length !== 1 || names[0] !== 'ErrorResponse') {
          throw new SpecError(at, `expected ErrorResponse, got ${names.join(', ')}`);
        }
        errorCodes[status] = [...(response['x-error-codes'] ?? [])];
      }

      if (success.length === 0) throw new SpecError(operationId, 'no 2xx response');

      table[operationId] = {
        method,
        path,
        pathParams: pathParams(path),
        auth: authMode(op, operationId),
        body: bodyMode(op, operationId),
        success: success.sort((a, b) => a - b),
        badRequest,
        errorCodes,
      };
    }
  }

  return table;
}

const HEADER = '// Generated from spec/openapi.json by tools/codegen/generate.ts. Do not edit.\n';

export function renderOperationsModule(table: OperationsTable): string {
  return `${HEADER}
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * How an operation treats credentials:
 * - \`required\`: sent; the server answers 401 without them.
 * - \`optional\`: sent when configured; anonymous calls are allowed, invalid credentials still get 401.
 * - \`ignored\`: never sent; the server ignores credentials on these public endpoints.
 * - \`anonymousOnly\`: never sent; the server answers 403 if any are present.
 */
export type AuthMode = 'required' | 'optional' | 'ignored' | 'anonymousOnly';

export interface OperationMeta {
  readonly method: HttpMethod;
  readonly path: string;
  readonly pathParams: readonly string[];
  readonly auth: AuthMode;
  readonly body: 'none' | 'optional' | 'required';
  readonly success: readonly number[];
  /** Shape of a 400 body: field errors, an ErrorResponse, either, or no 400 documented. */
  readonly badRequest: 'validation' | 'error' | 'either' | null;
  /** Documented error codes per status. 405 is possible on any path and is not listed. */
  readonly errorCodes: { readonly [status: string]: readonly string[] };
}

export const operations = ${JSON.stringify(table, null, 2)} as const;

// Compile-time check that the table conforms to OperationMeta. (\`as const satisfies\`
// would read better but defeats declaration inference under isolatedDeclarations.)
type Conforms<T extends Record<string, OperationMeta>> = T;
export type OperationsTable = Conforms<typeof operations>;

export type OperationId = keyof typeof operations;

type CodesOf<T> = T extends { readonly [status: string]: readonly (infer C)[] } ? C : never;

/** The error codes an operation can return, including the generic \`method_not_allowed\`. */
export type ErrorCodesOf<Op extends OperationId> =
  | CodesOf<(typeof operations)[Op]['errorCodes']>
  | 'method_not_allowed';
`;
}

export function renderSchemasModule(spec: Spec): string {
  const names = Object.keys(spec.components?.schemas ?? {}).sort();
  const aliases = names.map((name) => `export type ${name} = components['schemas']['${name}'];`);
  return `${HEADER}
import type { components } from './openapi.ts';

${aliases.join('\n')}
`;
}
