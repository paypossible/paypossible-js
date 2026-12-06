/** Businesses, their merchants and business classifications. */
import type { PagePromise } from '../core/pagination.ts';
import { listPage } from '../core/pagination.ts';
import type { QueryParams, RequestOptions } from '../core/types.ts';
import type {
  AsLowAsInput,
  AsLowAsOutput,
  Business,
  BusinessUser,
  Classification,
  Merchant,
  MerchantSearchResult,
} from '../generated/schemas.ts';
import { Resource } from './resource.ts';

export type ListBusinessesParams = QueryParams<'listBusinesses'>;
export type ListBusinessUsersParams = QueryParams<'listBusinessUsers'>;
export type ListMerchantsParams = QueryParams<'listMerchants'>;
export type ListClassificationsParams = QueryParams<'listClassifications'>;

/** The businesses you're a member or channel partner of. */
export class Businesses extends Resource {
  /**
   * List businesses. Await for the first page, or `for await` over every business.
   * @see listBusinesses
   */
  list(params?: ListBusinessesParams, options?: RequestOptions): PagePromise<Business> {
    return listPage(this.http, 'listBusinesses', { query: params, options });
  }

  /**
   * Get a business.
   * @see getBusiness
   */
  get(id: string, options?: RequestOptions): Promise<Business> {
    return this.data('getBusiness', { path: { id }, options });
  }

  /**
   * List a business's user accounts.
   * @see listBusinessUsers
   */
  listUsers(
    id: string,
    params?: ListBusinessUsersParams,
    options?: RequestOptions,
  ): PagePromise<BusinessUser> {
    return listPage(this.http, 'listBusinessUsers', { path: { id }, query: params, options });
  }
}

/** Merchants (a business's storefronts), and the public merchant lookup. */
export class Merchants extends Resource {
  /**
   * List merchants. Await for the first page, or `for await` over every merchant.
   * @see listMerchants
   */
  list(params?: ListMerchantsParams, options?: RequestOptions): PagePromise<Merchant> {
    return listPage(this.http, 'listMerchants', { query: params, options });
  }

  /**
   * Get a merchant by id.
   * @see getMerchant
   */
  get(id: string, options?: RequestOptions): Promise<Merchant> {
    return this.data('getMerchant', { path: { id }, options });
  }

  /**
   * Look up a merchant by its public code. Public: credentials aren't sent.
   * @see searchMerchant
   */
  search(code: string, options?: RequestOptions): Promise<MerchantSearchResult> {
    return this.data('searchMerchant', { path: { code }, options });
  }

  /**
   * Estimate the lowest monthly payment for an amount at a merchant. Public:
   * credentials aren't sent. A 404 with code `as_low_as_unavailable` means no
   * estimate is available for the amount, not that the merchant is unknown.
   * @see getMerchantAsLowAs
   */
  asLowAs(code: string, body: AsLowAsInput, options?: RequestOptions): Promise<AsLowAsOutput> {
    return this.data('getMerchantAsLowAs', { path: { code }, body, options });
  }
}

/** Business classifications (industries). */
export class Classifications extends Resource {
  /**
   * List classifications. Await for the first page, or `for await` over all of them.
   * @see listClassifications
   */
  list(params?: ListClassificationsParams, options?: RequestOptions): PagePromise<Classification> {
    return listPage(this.http, 'listClassifications', { query: params, options });
  }

  /**
   * Get a classification.
   * @see getClassification
   */
  get(id: string, options?: RequestOptions): Promise<Classification> {
    return this.data('getClassification', { path: { id }, options });
  }
}
