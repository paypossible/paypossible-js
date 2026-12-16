import type { PayPossible } from '../client.ts';
import type { PrequalifyStep } from '../flows/errors.ts';
import {
  type PrequalificationResult,
  type PrequalifyInput,
  runPrequalification,
} from '../flows/prequalify.ts';
import type { FlowOptions } from '../flows/run.ts';

/** Multi-step flows built from the other methods, such as prequalification. */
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
   * Anything else, including field errors and an abort, throws a
   * `FlowError` with the `step` it failed at, the `lead` as last
   * read and the original error as `cause`; `fieldErrors()` lists what to fix.
   * Resume with `{ leadId: error.lead.id }` rather than creating another lead.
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
}
