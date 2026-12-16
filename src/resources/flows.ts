import type { PayPossible } from '../client.ts';
import {
  type AcceptOfferInput,
  type OfferAcceptanceResult,
  runOfferAcceptance,
} from '../flows/accept-offer.ts';
import type { AcceptOfferStep, PrequalifyCartStep, PrequalifyStep } from '../flows/errors.ts';
import {
  type PrequalificationResult,
  type PrequalifyInput,
  runPrequalification,
} from '../flows/prequalify.ts';
import {
  type CartPrequalificationResult,
  type CartPrequalifyInput,
  runCartPrequalification,
} from '../flows/prequalify-cart.ts';
import type { FlowOptions } from '../flows/run.ts';

/**
 * Multi-step flows built from the other methods: prequalification, cart
 * prequalification and accepting an offer.
 *
 * Each returns the outcomes you branch on and throws a `FlowError` for
 * anything else, naming the `step` it failed at and carrying the records read
 * so far (`lead`, `cart`, `offer`, `loan`, `order`), so you can resume instead
 * of starting again.
 */
export class Flows {
  readonly #client: PayPossible;
  readonly #anonymous: boolean;

  /** @internal Created by `PayPossible`; use `client.flows`. */
  constructor(client: PayPossible, anonymous: boolean) {
    this.#client = client;
    this.#anonymous = anonymous;
  }

  /**
   * Prequalify an applicant: create the lead (or load one by `leadId`),
   * validate it, ask the merchant's lenders for offers, wait for the outcome,
   * and list the offers when approved.
   *
   * Returns `{ status: 'approved', lead, offers }` or `{ status: 'declined', lead }`.
   * Anything else, including field errors and an abort, throws a `FlowError`
   * with the `step` it failed at, the `lead` as last read and the original
   * error as `cause`; `fieldErrors()` lists what to fix. Resume with
   * `{ leadId: error.lead.id }` rather than creating another lead.
   *
   * On a client without credentials (an application form), the steps after
   * creating the lead use the applicant's JWT from the createLead response,
   * returned as `token` so you can keep using it.
   *
   * ```ts
   * try {
   *   const result = await client.flows.prequalify({ lead: application });
   *   if (result.status === 'approved') showOffers(result.offers);
   *   else showDecline(result.lead);
   * } catch (error) {
   *   if (error instanceof FlowError && error.validationError) {
   *     showFieldErrors(error.fieldErrors()); // then resume with { leadId: error.lead?.id }
   *   } else throw error;
   * }
   * ```
   */
  prequalify(
    input: PrequalifyInput,
    options?: FlowOptions<PrequalifyStep>,
  ): Promise<PrequalificationResult> {
    return runPrequalification(this.#client, { anonymous: this.#anonymous }, input, options);
  }

  /**
   * Prequalify a cart for an applicant prequalified before: create the cart
   * (or use `cartId`), copy their earlier lead (approved or declined, not
   * pending), attach the cart, then validate, ping and wait as `prequalify`
   * does. Returns the same outcomes, with `cartId`.
   *
   * Needs credentials: an anonymous app uses the `token` its `prequalify`
   * returned, with `client.withAuth({ type: 'jwt', token })`. A lead that is
   * still pending can't be copied (403 `transition_not_allowed` at `copy`):
   * attach the cart to it with `leads.update` and `prequalify({ leadId })`.
   * After a failure, run it again with `{ leadId, cartId: error.cart.id }`:
   * copying returns the same pending copy.
   *
   * ```ts
   * const result = await client.flows.prequalifyCart({ leadId, cart: { items } });
   * if (result.status === 'approved') showOffers(result.offers);
   * ```
   */
  prequalifyCart(
    input: CartPrequalifyInput,
    options?: FlowOptions<PrequalifyCartStep>,
  ): Promise<CartPrequalificationResult> {
    return runCartPrequalification(this.#client, input, options);
  }

  /**
   * Accept an offer: apply for it (with `apply`, the details the lender
   * needs), wait for the lender, find the loan it became and its order (the
   * lead's cart becomes one), fill the order in with `order` when there's no
   * cart, send it, approve it, and wait for the lender to receive it.
   *
   * Returns `{ status: 'submitted', order, approvalUrl }` (send the customer
   * to `approvalUrl`), `{ status: 'declined' }`, or
   * `{ status: 'action_required', reason, url }` when the customer must act
   * first (a lender passcode or SDK, an offsite application, or documents).
   * Anything else throws a `FlowError` with the `offer`, `loan` and `order`.
   *
   * Every step skips what is already done, so run it again with the same
   * input to resume. Sending needs the merchant's business; approving needs
   * the customer, or a business admin when the merchant doesn't contact
   * customers. Otherwise approving fails with 403 `permission_denied`: send
   * the customer to `error.order.order_url`.
   *
   * ```ts
   * const result = await client.flows.acceptOffer({ offerId, order: { items, tax } });
   * if (result.status === 'submitted') redirect(result.approvalUrl ?? result.order.order_url);
   * ```
   */
  acceptOffer(
    input: AcceptOfferInput,
    options?: FlowOptions<AcceptOfferStep>,
  ): Promise<OfferAcceptanceResult> {
    return runOfferAcceptance(this.#client, input, options);
  }
}
