import { type Auth, createCredentials } from './core/auth.ts';
import { HttpClient } from './core/http.ts';
import { Businesses, Classifications, Merchants } from './resources/business.ts';
import { Carts, Categories, Products } from './resources/catalog.ts';
import { Addresses, Emails, Phones } from './resources/contacts.ts';
import { Flows } from './resources/flows.ts';
import { Sources, Transfers } from './resources/funds.ts';
import { Leads } from './resources/leads.ts';
import { Loans } from './resources/loans.ts';
import { Offers } from './resources/offers.ts';
import { Orders } from './resources/orders.ts';
import { Otp } from './resources/otp.ts';
import { Tasks } from './resources/tasks.ts';
import { Tokens } from './resources/tokens.ts';
import { Users } from './resources/users.ts';
import { Webhooks } from './resources/webhooks.ts';

export interface ClientOptions {
  /**
   * Credentials: `{ type: 'token', token }` or `{ type: 'jwt', token }`.
   * Leave out for anonymous calls (application forms, the public catalog,
   * one-time passcode login).
   */
  auth?: Auth | null;
  /** The API origin. Default `PayPossible.PRODUCTION_URL`. */
  baseUrl?: string;
  /** Per-attempt timeout in milliseconds. Default 60000. */
  timeout?: number;
  /** Retries for rate limits and, on GET/PUT/DELETE, server and network errors. Default 2. */
  maxRetries?: number;
  /** A `fetch` implementation. Default: the global `fetch`. */
  fetch?: typeof fetch;
  /** Headers sent with every request. */
  defaultHeaders?: Record<string, string>;
}

/**
 * The PayPossible v2 API client.
 *
 * ```ts
 * const client = new PayPossible({ auth: { type: 'token', token: process.env.PAYPOSSIBLE_TOKEN } });
 * const lead = await client.leads.get(id);
 * for await (const order of client.orders.list({ status: ['approved'] })) { ... }
 * ```
 */
export class PayPossible {
  static readonly PRODUCTION_URL: string = 'https://app.paypossible.com';
  static readonly STAGING_URL: string = 'https://app-staging.paypossible.com';

  /** JWT login, refresh and verification. */
  readonly tokens: Tokens;
  /** One-time passcode login for consumers. */
  readonly otp: Otp;
  /** Sign-up, your account and its settings. */
  readonly users: Users;
  readonly addresses: Addresses;
  readonly phones: Phones;
  readonly emails: Emails;
  readonly businesses: Businesses;
  readonly merchants: Merchants;
  readonly classifications: Classifications;
  readonly sources: Sources;
  readonly transfers: Transfers;
  readonly products: Products;
  readonly categories: Categories;
  readonly carts: Carts;
  /** Applications for financing. */
  readonly leads: Leads;
  /** Lenders' offers. */
  readonly offers: Offers;
  readonly loans: Loans;
  readonly orders: Orders;
  /** Background tasks started by actions; `wait` polls one to completion. */
  readonly tasks: Tasks;
  /** Fetch the object a `statusChanged` webhook names. */
  readonly webhooks: Webhooks;
  /** Multi-step flows, such as `prequalify`, built from the methods above. */
  readonly flows: Flows;

  readonly #options: ClientOptions;

  constructor(options: ClientOptions = {}) {
    this.#options = { ...options };
    const { auth, baseUrl = PayPossible.PRODUCTION_URL, ...rest } = options;

    // The refresh callback needs the client it belongs to. refreshToken never
    // sends credentials, so refreshing can't recurse into itself.
    let http: HttpClient | undefined;
    const refresh = async (token: string): Promise<string> => {
      if (http === undefined) throw new Error('PayPossible client is not initialised');
      return (await http.request('refreshToken', { body: { token } })).data.token;
    };
    http = new HttpClient({
      ...rest,
      baseUrl,
      credentials: auth === undefined || auth === null ? null : createCredentials(auth, refresh),
    });

    this.tokens = new Tokens(http);
    this.otp = new Otp(http);
    this.users = new Users(http);
    this.addresses = new Addresses(http);
    this.phones = new Phones(http);
    this.emails = new Emails(http);
    this.businesses = new Businesses(http);
    this.merchants = new Merchants(http);
    this.classifications = new Classifications(http);
    this.sources = new Sources(http);
    this.transfers = new Transfers(http);
    this.products = new Products(http);
    this.categories = new Categories(http);
    this.carts = new Carts(http);
    this.leads = new Leads(http);
    this.offers = new Offers(http);
    this.loans = new Loans(http);
    this.orders = new Orders(http);
    this.tasks = new Tasks(http);
    this.webhooks = new Webhooks(http);
    this.flows = new Flows(this, auth === undefined || auth === null);
  }

  /**
   * A new client with the same options but different credentials, e.g. after a
   * one-time passcode login: `client.withAuth({ type: 'jwt', token })`.
   * Pass `null` for an anonymous client.
   */
  withAuth(auth: Auth | null): PayPossible {
    return new PayPossible({ ...this.#options, auth });
  }
}
