import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  type AuthMode,
  buildOperationsTable,
  type Spec,
} from '../../tools/codegen/operations-meta.ts';

const spec = JSON.parse(
  readFileSync(new URL('../../spec/openapi.json', import.meta.url), 'utf8'),
) as Spec;
const table = buildOperationsTable(spec);

const IGNORED = [
  'createToken',
  'refreshToken',
  'verifyToken',
  'searchMerchant',
  'getMerchantAsLowAs',
  'listProducts',
  'getProduct',
  'listCategories',
  'getCategory',
];
const OPTIONAL = [
  'createUser',
  'validatePassword',
  'validatePhone',
  'validateEmail',
  'confirmEmail',
  'createCart',
  'createLead',
];
const ANONYMOUS_ONLY = ['createOtp', 'getOtp', 'verifyOtp'];

function op(id: string) {
  const meta = table[id];
  if (meta === undefined) throw new Error(`no operation ${id}`);
  return meta;
}

function opsWithAuth(mode: AuthMode): string[] {
  return Object.entries(table)
    .filter(([, meta]) => meta.auth === mode)
    .map(([id]) => id)
    .sort();
}

describe('buildOperationsTable on spec/openapi.json', () => {
  it('has one entry per operation in the spec', () => {
    const specIds = Object.values(spec.paths).flatMap((item) =>
      Object.values(item)
        .filter((value): value is { operationId: string } => typeof value === 'object')
        .map((value) => value.operationId),
    );
    expect(Object.keys(table).sort()).toEqual(specIds.sort());
    expect(Object.keys(table)).toHaveLength(90);
  });

  it('never sends credentials to public endpoints', () => {
    expect(opsWithAuth('ignored')).toEqual([...IGNORED].sort());
  });

  it('sends credentials, when configured, to endpoints that also allow anonymous callers', () => {
    expect(opsWithAuth('optional')).toEqual([...OPTIONAL].sort());
  });

  it('treats the one-time passcode endpoints as anonymous-only', () => {
    expect(opsWithAuth('anonymousOnly')).toEqual([...ANONYMOUS_ONLY].sort());
  });

  it('requires credentials everywhere else', () => {
    expect(opsWithAuth('required')).toHaveLength(71);
  });

  it('resolves shared error responses to their codes', () => {
    expect(op('createToken').errorCodes['403']).toEqual(['account_locked']);
    expect(op('getMerchantAsLowAs').errorCodes['404']).toContain('as_low_as_unavailable');
    expect(op('pingLead').errorCodes['403']).toContain('transition_not_allowed');
  });

  it('omits not_authenticated where anonymous callers are allowed', () => {
    for (const id of [...OPTIONAL, ...ANONYMOUS_ONLY]) {
      expect(op(id).errorCodes['401'], id).toEqual(['authentication_failed']);
    }
  });

  it('documents server_error on every operation and 405 on none', () => {
    for (const [id, meta] of Object.entries(table)) {
      expect(meta.errorCodes['500'], id).toEqual(['server_error']);
      expect(meta.errorCodes['405'], id).toBeUndefined();
    }
  });

  it('classifies the shape of 400 bodies', () => {
    expect(op('createLead').badRequest).toBe('either');
    expect(op('createLead').errorCodes['400']).toEqual(['parse_error']);
    expect(op('listLeads').badRequest).toBe('validation');
    expect(op('pingLead').badRequest).toBe('validation');
    expect(op('getLead').badRequest).toBeNull();
  });

  it('describes createLoanOrder, which can return 200 or 201', () => {
    const meta = op('createLoanOrder');
    expect(meta.success).toEqual([200, 201]);
    expect(meta.badRequest).toBe('error');
    expect(meta.errorCodes['400']).toEqual(['loan_declined', 'loan_locked']);
  });

  it('records request body requirements', () => {
    expect(op('approveOrder').body).toBe('required');
    expect(op('shipOrder').body).toBe('required');
    expect(op('pingLead').body).toBe('none');
  });

  it('records method, path and path params', () => {
    expect(op('getEmail')).toMatchObject({
      method: 'GET',
      path: '/api/v2/emails/{email}',
      pathParams: ['email'],
    });
  });
});

/**
 * A minimal valid spec. Each failure test breaks one part of it through the
 * references returned alongside it.
 */
function fixture() {
  const getThing = {
    operationId: 'getThing',
    security: [{ TokenAuth: [] }],
    responses: {
      '200': { description: 'OK' },
      '404': { $ref: '#/components/responses/NotFound' },
    } as Record<string, unknown>,
  };
  const createOtp = {
    operationId: 'createOtp',
    description: '#### Who can call\n\nAnonymous callers only.',
    security: [{ TokenAuth: [] }, {}],
    requestBody: { required: true },
    responses: { '201': { description: 'Created' } },
  };
  const thingPath: Record<string, unknown> = { get: getThing };
  const responses: Record<string, unknown> = {
    NotFound: {
      content: {
        'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
      },
      'x-error-codes': ['not_found'],
    },
  };
  const spec = {
    paths: { '/api/v2/things/{id}': thingPath, '/api/v2/otp': { post: createOtp } },
    components: { schemas: { ErrorResponse: {}, ValidationErrors: {} }, responses },
  } as Spec;
  return { spec, getThing, createOtp, thingPath, responses };
}

describe('buildOperationsTable on malformed specs', () => {
  it('accepts the fixture', () => {
    expect(Object.keys(buildOperationsTable(fixture().spec))).toEqual(['getThing', 'createOtp']);
  });

  it('rejects a dangling response $ref', () => {
    const { spec, responses } = fixture();
    delete responses.NotFound;
    expect(() => buildOperationsTable(spec)).toThrow(/getThing 404.*does not resolve/);
  });

  it('rejects a duplicate operationId', () => {
    const { spec, thingPath } = fixture();
    thingPath.delete = {
      operationId: 'getThing',
      security: [],
      responses: { '204': { description: 'Deleted' } },
    };
    expect(() => buildOperationsTable(spec)).toThrow(/duplicate operationId getThing/);
  });

  it('rejects an anonymous-only operation whose description changed', () => {
    const { spec, createOtp } = fixture();
    createOtp.description = 'Anyone.';
    expect(() => buildOperationsTable(spec)).toThrow(/createOtp.*Anonymous callers only/);
  });

  it('rejects a per-operation 405', () => {
    const { spec, getThing } = fixture();
    getThing.responses['405'] = { $ref: '#/components/responses/NotFound' };
    expect(() => buildOperationsTable(spec)).toThrow(/getThing 405/);
  });
});
