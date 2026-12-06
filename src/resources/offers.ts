import type { PagePromise } from '../core/pagination.ts';
import { listPage } from '../core/pagination.ts';
import type { QueryParams, RequestOptions } from '../core/types.ts';
import type {
  Offer,
  OfferApply,
  OfferDetail,
  OfferDetailWithTask,
  SDKAuthInput,
  SDKCallbackInput,
  SendOTPInput,
  ValidateOTPInput,
} from '../generated/schemas.ts';
import { Resource } from './resource.ts';

export type ListOffersParams = QueryParams<'listOffers'>;

/** Lenders' offers on a lead or order. */
export class Offers extends Resource {
  /**
   * List offers, e.g. a lead's with `{ lead: [leadId] }`. Rows hold the
   * essentials; use `get` for documents, `apply_url` and `apply_fields`.
   * @see listOffers
   */
  list(params?: ListOffersParams, options?: RequestOptions): PagePromise<Offer> {
    return listPage(this.http, 'listOffers', { query: params, options });
  }

  /**
   * Get an offer with its documents and how to apply.
   * @see getOffer
   */
  get(id: string, options?: RequestOptions): Promise<OfferDetail> {
    return this.data('getOffer', { path: { id }, options });
  }

  /**
   * Apply for an offer. The lender is asked in the background: follow
   * `task_id` with `client.tasks.wait`, then `get` the offer.
   * @see applyOffer
   */
  apply(id: string, body: OfferApply, options?: RequestOptions): Promise<OfferDetailWithTask> {
    return this.data('applyOffer', { path: { id }, body, options });
  }

  /**
   * Report what a lender's browser SDK returned on authentication. Returns
   * nothing: for some lenders this replaces the offer with new ones, so list
   * the lead's offers afterwards.
   * @see sdkAuthOffer
   */
  async sdkAuth(id: string, body: SDKAuthInput, options?: RequestOptions): Promise<void> {
    await this.data('sdkAuthOffer', { path: { id }, body, options });
  }

  /**
   * Report a lender SDK's result. `token` must be sent; use `null` if the SDK
   * gave none (an empty string is rejected).
   * @see sdkCallbackOffer
   */
  sdkCallback(id: string, body: SDKCallbackInput, options?: RequestOptions): Promise<OfferDetail> {
    return this.data('sdkCallbackOffer', { path: { id }, body, options });
  }

  /**
   * Get the parameters to start a lender's browser SDK with (e.g. a session
   * token), or null. Each call may return a new session token.
   * @see getOfferSdkParams
   */
  getSdkParams(id: string, options?: RequestOptions): Promise<Record<string, unknown> | null> {
    return this.data('getOfferSdkParams', { path: { id }, options });
  }

  /**
   * Send the customer a one-time passcode, for lenders that verify one.
   * @see sendOfferOtp
   */
  sendOtp(id: string, body: SendOTPInput, options?: RequestOptions): Promise<OfferDetail> {
    return this.data('sendOfferOtp', { path: { id }, body, options });
  }

  /**
   * Check the passcode the customer received.
   * @see validateOfferOtp
   */
  validateOtp(id: string, body: ValidateOTPInput, options?: RequestOptions): Promise<OfferDetail> {
    return this.data('validateOfferOtp', { path: { id }, body, options });
  }
}
