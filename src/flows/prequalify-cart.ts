/**
 * The cart prequalification flow: prequalify a cart for an applicant who has
 * been prequalified before, by copying their lead and attaching the cart.
 */
import type { PayPossible } from '../client.ts';
import type { CartCreate } from '../generated/schemas.ts';
import type { PrequalifyCartStep } from './errors.ts';
import {
  type ApprovedPrequalification,
  type DeclinedPrequalification,
  settleLead,
} from './prequalify.ts';
import { type FlowDeps, type FlowOptions, FlowRun, Stop } from './run.ts';

/**
 * The applicant's earlier lead (approved or declined, not pending), and the
 * cart: a new one (`cart`) or one created before (`cartId`).
 */
export type CartPrequalifyInput = { leadId: string } & ({ cart: CartCreate } | { cartId: string });

/** The outcome, as for `prequalify`, with the cart the new lead is for. */
export type CartPrequalificationResult = (ApprovedPrequalification | DeclinedPrequalification) & {
  cartId: string;
};

function nonEmptyString(value: unknown): boolean {
  return typeof value === 'string' && value !== '';
}

function checkInput(input: unknown): void {
  const ok =
    typeof input === 'object' &&
    input !== null &&
    'leadId' in input &&
    nonEmptyString(input.leadId) &&
    (('cart' in input && typeof input.cart === 'object' && input.cart !== null) ||
      ('cartId' in input && nonEmptyString(input.cartId)));
  if (!ok) {
    throw new TypeError('prequalifyCart needs { leadId } and either { cart } or { cartId }');
  }
}

/**
 * Runs the cart prequalification flow. See `Flows.prequalifyCart`.
 *
 * Every failure is thrown as a `FlowError` with the step it happened at, the
 * cart and the new lead as last read.
 */
export async function runCartPrequalification(
  client: PayPossible,
  input: CartPrequalifyInput,
  options: FlowOptions<PrequalifyCartStep> = {},
  deps: FlowDeps = {},
): Promise<CartPrequalificationResult> {
  checkInput(input);
  const run = new FlowRun<PrequalifyCartStep>(
    'prequalifyCart',
    'cart' in input ? 'cart' : 'copy',
    options,
    deps,
  );
  return run.guard(async () => {
    let cartId: string;
    if ('cart' in input) {
      run.enter('cart');
      cartId = run.keep('cart', await client.carts.create(input.cart, run.request)).id;
    } else {
      cartId = input.cartId;
    }

    // The earlier lead has its outcome and can't change; the copy is a new,
    // pending application with the same details. Copying is safe to repeat:
    // while a copy is pending, the API returns it again.
    run.enter('copy');
    const copy = run.keep('lead', await client.leads.copy(input.leadId, run.request));

    // The lead's amount becomes the cart's total.
    run.enter('attach');
    const lead = run.keep(
      'lead',
      await client.leads.update(copy.id, { cart_id: cartId }, run.request),
    );
    if (lead.status !== 'pending') {
      throw new Stop(`the copied lead is ${lead.status}, not pending`);
    }

    return { ...(await settleLead(run, client, lead)), cartId };
  });
}
