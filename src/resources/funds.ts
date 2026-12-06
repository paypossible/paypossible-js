/** Funding sources and money transfers. */
import type { PagePromise } from '../core/pagination.ts';
import { listPage } from '../core/pagination.ts';
import type { QueryParams, RequestOptions } from '../core/types.ts';
import type { Source, Transfer } from '../generated/schemas.ts';
import { Resource } from './resource.ts';

export type ListSourcesParams = QueryParams<'listSources'>;
export type ListTransfersParams = QueryParams<'listTransfers'>;

/** Funding sources: bank accounts and balances money moves between. */
export class Sources extends Resource {
  /**
   * List funding sources. Await for the first page, or `for await` over all of them.
   * @see listSources
   */
  list(params?: ListSourcesParams, options?: RequestOptions): PagePromise<Source> {
    return listPage(this.http, 'listSources', { query: params, options });
  }

  /**
   * Get a funding source.
   * @see getSource
   */
  get(id: string, options?: RequestOptions): Promise<Source> {
    return this.data('getSource', { path: { id }, options });
  }
}

/** Money transfers between funding sources. */
export class Transfers extends Resource {
  /**
   * List transfers. Await for the first page, or `for await` over every transfer.
   * @see listTransfers
   */
  list(params?: ListTransfersParams, options?: RequestOptions): PagePromise<Transfer> {
    return listPage(this.http, 'listTransfers', { query: params, options });
  }

  /**
   * Get a transfer.
   * @see getTransfer
   */
  get(id: string, options?: RequestOptions): Promise<Transfer> {
    return this.data('getTransfer', { path: { id }, options });
  }
}
