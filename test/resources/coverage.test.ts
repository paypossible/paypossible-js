/**
 * Every operation in openapi.json has exactly one SDK method, and each method
 * sends the right request and handles the spec's own response examples.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PayPossible } from '../../src/client.ts';
import {
  APIError,
  AuthenticationError,
  BadRequestError,
  InternalServerError,
  NotFoundError,
  PermissionDeniedError,
  RateLimitError,
  UnsupportedMediaTypeError,
  ValidationError,
} from '../../src/core/errors.ts';
import { type OperationId, operations } from '../../src/generated/operations.ts';
import { empty, json, mockFetch } from '../helpers/mock-fetch.ts';

const BASE = 'https://api.test';
const ID = '0f1e2d3c-4b5a-4968-8776-655443322110';
const EMAIL = 'ann+1@example.com';
const CODE = 'acme-store';
/** Request bodies aren't exemplified in the spec; the mock server doesn't read them. */
const body = <T>(value: object = {}): T => value as T;

type Invoke = (client: PayPossible) => Promise<unknown>;

/** One call per operation. Iterating a list fetches its first page only. */
const firstPage = async (list: AsyncIterable<unknown> & PromiseLike<unknown>) => await list;

const INVOKERS: Record<OperationId, Invoke> = {
  createToken: (c) => c.tokens.create({ username: 'ann', password: 'pw' }),
  refreshToken: (c) => c.tokens.refresh({ token: 'a.b.c' }),
  verifyToken: (c) => c.tokens.verify({ token: 'a.b.c' }),
  createOtp: (c) => c.otp.create({ email: 'ann@example.com' }),
  getOtp: (c) => c.otp.get(ID),
  verifyOtp: (c) => c.otp.verify(ID, { code: '123456' }),
  createUser: (c) =>
    c.users.create({ email: 'ann@example.com', first_name: 'Ann', last_name: 'S' }),
  getCurrentUser: (c) => c.users.getMe(),
  replaceCurrentUser: (c) => c.users.replaceMe(body()),
  updateCurrentUser: (c) => c.users.updateMe({ first_name: 'Ann' }),
  getUserSettings: (c) => c.users.getSettings(),
  replaceUserSettings: (c) => c.users.replaceSettings(body()),
  updateUserSettings: (c) => c.users.updateSettings({}),
  listTimezones: (c) => c.users.listTimezones(),
  validatePassword: (c) => c.users.validatePassword(body({ password: 'correct horse' })),
  listAddresses: (c) => firstPage(c.addresses.list({ primary: true })),
  createAddress: (c) => c.addresses.create(body()),
  getAddress: (c) => c.addresses.get(ID),
  makeAddressPrimary: (c) => c.addresses.makePrimary(ID),
  listPhones: (c) => firstPage(c.phones.list()),
  createPhone: (c) => c.phones.create(body()),
  validatePhone: (c) => c.phones.validate(body()),
  getPhone: (c) => c.phones.get(ID),
  makePhonePrimary: (c) => c.phones.makePrimary(ID),
  listEmails: (c) => firstPage(c.emails.list()),
  createEmail: (c) => c.emails.create(body()),
  validateEmail: (c) => c.emails.validate(body()),
  confirmEmail: (c) => c.emails.confirm(body()),
  getEmail: (c) => c.emails.get(EMAIL),
  makeEmailPrimary: (c) => c.emails.makePrimary(EMAIL),
  sendEmailConfirmation: (c) => c.emails.sendConfirmation(EMAIL),
  listBusinesses: (c) => firstPage(c.businesses.list()),
  getBusiness: (c) => c.businesses.get(ID),
  listBusinessUsers: (c) => firstPage(c.businesses.listUsers(ID)),
  listMerchants: (c) => firstPage(c.merchants.list()),
  searchMerchant: (c) => c.merchants.search(CODE),
  getMerchantAsLowAs: (c) => c.merchants.asLowAs(CODE, { amount: '1500.00' }),
  getMerchant: (c) => c.merchants.get(ID),
  listClassifications: (c) => firstPage(c.classifications.list()),
  getClassification: (c) => c.classifications.get(ID),
  listSources: (c) => firstPage(c.sources.list()),
  getSource: (c) => c.sources.get(ID),
  listTransfers: (c) => firstPage(c.transfers.list()),
  getTransfer: (c) => c.transfers.get(ID),
  listProducts: (c) => firstPage(c.products.list()),
  getProduct: (c) => c.products.get(ID),
  listCategories: (c) => firstPage(c.categories.list()),
  getCategory: (c) => c.categories.get(ID),
  createCart: (c) => c.carts.create(body()),
  getCart: (c) => c.carts.get(ID),
  replaceCart: (c) => c.carts.replace(ID, body()),
  updateCart: (c) => c.carts.update(ID, {}),
  createLead: (c) => c.leads.create(body()),
  listLeads: (c) => firstPage(c.leads.list({ status: ['pending'] })),
  getLead: (c) => c.leads.get(ID),
  replaceLead: (c) => c.leads.replace(ID, body()),
  updateLead: (c) => c.leads.update(ID, { agree: true }),
  copyLead: (c) => c.leads.copy(ID),
  pingLead: (c) => c.leads.ping(ID),
  reapplyLead: (c) => c.leads.reapply(ID, {}),
  validateLead: (c) => c.leads.validate(ID),
  listOffers: (c) => firstPage(c.offers.list({ lead: [ID] })),
  getOffer: (c) => c.offers.get(ID),
  applyOffer: (c) => c.offers.apply(ID, body()),
  sdkAuthOffer: (c) => c.offers.sdkAuth(ID, { data: null, status: 'ok' }),
  sdkCallbackOffer: (c) => c.offers.sdkCallback(ID, { data: null, status: null, token: null }),
  getOfferSdkParams: (c) => c.offers.getSdkParams(ID),
  sendOfferOtp: (c) => c.offers.sendOtp(ID, body()),
  validateOfferOtp: (c) => c.offers.validateOtp(ID, body()),
  listLoans: (c) => firstPage(c.loans.list()),
  getLoan: (c) => c.loans.get(ID),
  createLoanOrder: (c) => c.loans.createOrder(ID),
  sdkCallbackLoan: (c) => c.loans.sdkCallback(ID, { data: null, status: null, token: null }),
  getLoanSdkParams: (c) => c.loans.getSdkParams(ID),
  refreshLoan: (c) => c.loans.refresh(ID),
  listOrders: (c) => firstPage(c.orders.list()),
  createOrder: (c) => c.orders.create(body({ items: [] })),
  getOrder: (c) => c.orders.get(ID),
  replaceOrder: (c) => c.orders.replace(ID, body()),
  updateOrder: (c) => c.orders.update(ID, {}),
  deleteOrder: (c) => c.orders.delete(ID),
  approveOrder: (c) => c.orders.approve(ID),
  cancelOrder: (c) => c.orders.cancel(ID),
  payOrder: (c) => c.orders.pay(ID),
  refundOrder: (c) => c.orders.refund(ID),
  sendOrder: (c) => c.orders.send(ID),
  shipOrder: (c) => c.orders.ship(ID),
  sdkCallbackOrder: (c) => c.orders.sdkCallback(ID, { data: null, status: null, token: null }),
  getOrderSdkParams: (c) => c.orders.getSdkParams(ID),
  getTask: (c) => c.tasks.get(ID),
};

/** Operations whose method returns something other than the response body. */
const VOID_RESULT = new Set<OperationId>([
  'validatePassword',
  'confirmEmail',
  'sendEmailConfirmation',
  'deleteOrder',
  'sdkAuthOffer',
]);

// ---- Reading the spec ------------------------------------------------------

interface MediaType {
  example?: unknown;
  examples?: Record<string, { value: unknown }>;
}
interface SpecResponse {
  $ref?: string;
  content?: Record<string, MediaType>;
}
interface Spec {
  paths: Record<
    string,
    Record<string, { operationId?: string; responses: Record<string, SpecResponse> }>
  >;
  components: { responses: Record<string, SpecResponse> };
}

const spec = JSON.parse(
  readFileSync(new URL('../../spec/openapi.json', import.meta.url), 'utf8'),
) as Spec;

const specOperations = new Map<string, Record<string, SpecResponse>>();
for (const item of Object.values(spec.paths)) {
  for (const op of Object.values(item)) {
    if (op.operationId !== undefined) specOperations.set(op.operationId, op.responses);
  }
}

function resolve(response: SpecResponse): SpecResponse {
  if (response.$ref === undefined) return response;
  const name = response.$ref.split('/').pop() ?? '';
  const target = spec.components.responses[name];
  if (target === undefined) throw new Error(`unresolved ${response.$ref}`);
  return resolve(target);
}

function examplesOf(response: SpecResponse): unknown[] {
  const media = resolve(response).content?.['application/json'];
  if (media === undefined) return [];
  if (media.example !== undefined) return [media.example];
  return Object.values(media.examples ?? {}).map((example) => example.value);
}

/** The operations whose method and path template match a request. */
function operationsMatching(method: string, url: string): string[] {
  const { pathname } = new URL(url);
  return Object.entries(operations)
    .filter(([, meta]) => {
      const pattern = new RegExp(`^${meta.path.replace(/\{[^}]+\}/g, '[^/]+')}$`);
      return meta.method === method && pattern.test(pathname);
    })
    .map(([id]) => id);
}

function setup(maxRetries = 2) {
  const mock = mockFetch();
  const client = new PayPossible({
    baseUrl: BASE,
    auth: { type: 'token', token: 'tok' },
    fetch: mock.fetch,
    maxRetries,
  });
  return { client, mock };
}

// ---- Tests -------------------------------------------------------------------

describe('coverage', () => {
  it('has one invoker per operation in the spec', () => {
    expect(Object.keys(INVOKERS).sort()).toEqual([...specOperations.keys()].sort());
    expect(Object.keys(INVOKERS)).toHaveLength(90);
  });

  it('has no public resource methods beyond the 90 operations and 5 helpers', () => {
    const client = new PayPossible({ fetch: mockFetch().fetch });
    const methods = Object.entries(client).flatMap(([namespace, resource]) =>
      Object.getOwnPropertyNames(Object.getPrototypeOf(resource))
        .filter((name) => name !== 'constructor')
        .map((name) => `${namespace}.${name}`),
    );
    expect(methods).toHaveLength(95);
    expect(methods).toContain('tasks.wait');
    expect(methods).toContain('webhooks.retrieveSubject');
    expect(methods).toContain('flows.prequalify');
    expect(methods).toContain('flows.prequalifyCart');
    expect(methods).toContain('flows.acceptOffer');
  });
});

describe.each(Object.entries(INVOKERS))('%s', (operationId, invoke) => {
  const meta = operations[operationId as OperationId];
  const responses = specOperations.get(operationId) ?? {};
  const successStatus = Math.min(...meta.success);
  const successExample = examplesOf(responses[String(successStatus)] ?? {})[0];

  it('sends the documented request and returns the documented response', async () => {
    const { client, mock } = setup();
    mock.enqueue(
      successExample === undefined ? empty(successStatus) : json(successStatus, successExample),
    );

    const result = await invoke(client);

    expect(mock.requests).toHaveLength(1);
    const [request] = mock.requests;
    expect(operationsMatching(request?.method ?? '', request?.url ?? '')).toEqual([operationId]);
    expect(request?.body !== undefined).toBe(meta.body !== 'none');

    if (VOID_RESULT.has(operationId as OperationId)) {
      expect(result).toBeUndefined();
    } else if (operationId === 'createLoanOrder') {
      expect(result).toEqual({ order: successExample, created: false });
    } else if (
      meta.method === 'GET' &&
      operationId.startsWith('list') &&
      operationId !== 'listTimezones'
    ) {
      expect((result as { results: unknown }).results).toEqual(
        (successExample as { results: unknown }).results,
      );
    } else {
      expect(result).toEqual(successExample);
    }
  });

  const errorCases = Object.entries(responses)
    .filter(([status]) => /^[45]/.test(status))
    .flatMap(([status, response]) =>
      examplesOf(response).map((example) => ({ status: Number(status), example })),
    );

  it.each(errorCases)(
    'throws the right error for its documented $status example',
    async ({ status, example }) => {
      const { client, mock } = setup(0);
      mock.enqueue(json(status, example));
      const error = await invoke(client).catch((e: unknown) => e);

      expect(error).toBeInstanceOf(APIError);
      expect((error as APIError).status).toBe(status);
      expect((error as APIError).operationId).toBe(operationId);
      const code = (example as { code?: unknown }).code;
      if (
        typeof code === 'string' &&
        typeof (example as { detail?: unknown }).detail === 'string'
      ) {
        expect((error as APIError).code).toBe(code);
      }
      const expected = {
        400: typeof code === 'string' ? BadRequestError : ValidationError,
        401: AuthenticationError,
        403: PermissionDeniedError,
        404: NotFoundError,
        415: UnsupportedMediaTypeError,
        429: RateLimitError,
        500: InternalServerError,
      }[status];
      expect(error).toBeInstanceOf(expected ?? APIError);
    },
  );
});

describe('createLoanOrder', () => {
  it('reports whether the order was created', async () => {
    const { client, mock } = setup();
    mock.enqueue(json(201, { id: 'new' }), json(200, { id: 'existing' }));
    expect(await client.loans.createOrder(ID)).toEqual({ order: { id: 'new' }, created: true });
    expect(await client.loans.createOrder(ID)).toEqual({
      order: { id: 'existing' },
      created: false,
    });
  });
});
