/**
 * The offer acceptance flow: apply for an offer, then take the loan it becomes
 * to an order the lender asks the customer to approve.
 */
import type { PayPossible } from '../client.ts';
import type { RequestOptions } from '../core/types.ts';
import type {
  ApproveInput,
  LoanDetail,
  OfferApply,
  OfferDetail,
  OrderDetail,
  OrderStatus,
  OrderUpdate,
} from '../generated/schemas.ts';
import type { AcceptOfferStep } from './errors.ts';
import { type FlowDeps, type FlowOptions, FlowRun, Stop } from './run.ts';

export interface AcceptOfferInput {
  /** The offer to accept, from the lead's offers. */
  offerId: string;
  /** The applicant's details the lender needs (`apply_fields` in `offers.get`), and a debit card when asked. */
  apply?: OfferApply;
  /**
   * The order's details (items, tax, shipping, discount, purchase order, ...),
   * for an order with no cart behind it. `items` is the complete list.
   */
  order?: OrderUpdate;
  /** Sent to `orders.approve`, e.g. `offer_id` for lenders that verify a passcode. */
  approve?: ApproveInput;
}

/** The order was submitted: send the customer to `approvalUrl`, where the lender asks them to approve. */
export interface SubmittedOffer {
  status: 'submitted';
  order: OrderDetail;
  offer: OfferDetail;
  loan: LoanDetail;
  /** Where the lender asks the customer to approve; null when the lender needs nothing more. */
  approvalUrl: string | null;
}

/** The lender declined the application, or didn't fund the loan. */
export interface DeclinedOffer {
  status: 'declined';
  offer: OfferDetail;
  /** The loan, when the lender declined after creating it. */
  loan: LoanDetail | null;
}

/**
 * Why the customer must act before the flow can go on:
 *
 * - `otp`: the lender sends the customer a passcode (`offers.sendOtp` / `offers.validateOtp`).
 * - `lender_sdk`: the lender's browser SDK runs first (`offers.getSdkParams`).
 * - `apply_offsite`: the customer applies on the lender's site, at `url`.
 * - `loan_pending`: the lender needs documents or a signature, at `url` when given.
 */
export type ActionRequiredReason = 'otp' | 'lender_sdk' | 'apply_offsite' | 'loan_pending';

/** The customer must act; run the flow again once they have. */
export interface OfferActionRequired {
  status: 'action_required';
  reason: ActionRequiredReason;
  /** Where to send the customer, when there is a page for it. */
  url: string | null;
  offer: OfferDetail;
  loan: LoanDetail | null;
}

export type OfferAcceptanceResult = SubmittedOffer | DeclinedOffer | OfferActionRequired;

/** Orders still in progress; others (cancelled, refunded) don't count as the loan's order. */
const OPEN_ORDER_STATUSES: OrderStatus[] = ['pending', 'sent', 'approving', 'approved'];

/** Order statuses that mean it was submitted to the lender, or went further. */
const SUBMITTED_ORDER_STATUSES: string[] = [
  'approving',
  'approved',
  'shipped',
  'processing',
  'paid',
  'paid_merchant',
];

function checkInput(input: unknown): void {
  if (
    typeof input !== 'object' ||
    input === null ||
    !('offerId' in input) ||
    typeof input.offerId !== 'string' ||
    input.offerId === ''
  ) {
    throw new TypeError('acceptOffer needs { offerId }');
  }
}

type OfferNext =
  | { next: 'apply' | 'wait' | 'loan' }
  | { result: DeclinedOffer | OfferActionRequired };

function actionRequired(
  reason: ActionRequiredReason,
  url: string | null,
  offer: OfferDetail,
  loan: LoanDetail | null = null,
): { result: OfferActionRequired } {
  return { result: { status: 'action_required', reason, url, offer, loan } };
}

/** What an offer's status means for the flow. */
function offerNext(offer: OfferDetail): OfferNext {
  switch (offer.status) {
    case 'applied':
      return { next: 'loan' };
    case 'applying':
      return { next: 'wait' };
    case 'error':
      return { result: { status: 'declined', offer, loan: null } };
    case 'otp_sent':
      return actionRequired('otp', null, offer);
    case 'existing':
      return actionRequired('lender_sdk', offer.apply_url, offer);
    case 'offered':
    case 'otp_valid':
      if (offer.actions.apply) return { next: 'apply' };
      if (offer.actions.send_otp) return actionRequired('otp', null, offer);
      if (offer.actions.sdk_params) return actionRequired('lender_sdk', offer.apply_url, offer);
      return actionRequired('apply_offsite', offer.apply_url, offer);
    default:
      throw new Stop(`the offer is ${offer.status}`);
  }
}

/** The loan an applied offer became: named by the offer, or the lead's newest from its lender. */
async function findLoanId(
  client: PayPossible,
  offer: OfferDetail,
  request: RequestOptions,
): Promise<string | null> {
  if (offer.loan_id !== null) return offer.loan_id;
  if (offer.lead_id === null) return null;
  for await (const loan of client.loans.list({ lead: [offer.lead_id] }, request)) {
    if (loan.originator?.key === offer.originator.key) return loan.id;
  }
  return null;
}

/** Whether the lender has decided enough for an order to be approved against the loan. */
function loanNext(loan: LoanDetail, offer: OfferDetail): OfferNext {
  switch (loan.status) {
    case 'approved':
    case 'funded':
    case 'review':
      return { next: 'loan' };
    case 'customer':
      if (loan.contract_url !== null) return { next: 'loan' };
      return actionRequired('loan_pending', loan.stipulation_url, offer, loan);
    case 'pending':
    case 'applied':
      return actionRequired('loan_pending', loan.stipulation_url ?? loan.contract_url, offer, loan);
    case 'declined':
    case 'not_funded':
      return { result: { status: 'declined', offer, loan } };
    default:
      throw new Stop(`the loan is ${loan.status}`);
  }
}

/**
 * Runs the offer acceptance flow. See `Flows.acceptOffer`.
 *
 * Every step skips what is already done, so after a failure the flow can be
 * run again with the same input. Failures are thrown as a `FlowError` with the
 * step and the offer, loan and order as last read.
 */
export async function runOfferAcceptance(
  client: PayPossible,
  input: AcceptOfferInput,
  options: FlowOptions<AcceptOfferStep> = {},
  deps: FlowDeps = {},
): Promise<OfferAcceptanceResult> {
  checkInput(input);
  const run = new FlowRun<AcceptOfferStep>('acceptOffer', 'offer', options, deps);
  const { request } = run;

  const readOffer = async (id: string) => run.keep('offer', await client.offers.get(id, request));
  const readOrder = async (id: string) => run.keep('order', await client.orders.get(id, request));

  return run.guard(async () => {
    // 1. The offer: apply unless that's done or the customer must act first.
    run.enter('offer');
    let offer = await readOffer(input.offerId);
    let next = offerNext(offer);
    if ('result' in next) return next.result;

    if (next.next !== 'loan') {
      let taskId: string | null = null;
      if (next.next === 'apply') {
        run.enter('apply');
        taskId = (await client.offers.apply(offer.id, input.apply ?? {}, request)).task_id;
      }
      run.enter('wait');
      const id = offer.id;
      offer = await run.waitFor(
        client,
        taskId,
        () => readOffer(id),
        (latest) => latest.status === 'applying',
        () => 'the offer was still applying',
      );
      next = offerNext(offer);
      if ('result' in next) return next.result;
      if (next.next !== 'loan') {
        throw new Stop(
          run.taskFailed
            ? `the background task failed and the offer is ${offer.status}`
            : `the offer is ${offer.status} after applying`,
        );
      }
    }

    // 2. The loan the application became.
    run.enter('loan');
    const loanId = await findLoanId(client, offer, request);
    if (loanId === null) throw new Stop('the applied offer has no loan yet');
    const loan = run.keep('loan', await client.loans.get(loanId, request));
    const loanState = loanNext(loan, offer);
    if ('result' in loanState) return loanState.result;

    // 3. The order: the loan's open one (made from the lead's cart, or by an
    //    earlier run), or a new one. createOrder returns a pending or sent
    //    order rather than duplicating it, but not one already approving.
    run.enter('order');
    const open = await client.orders.list(
      { loan: [loan.id], status: OPEN_ORDER_STATUSES },
      request,
    );
    const existing = open.results[0];
    let order =
      existing === undefined
        ? run.keep('order', (await client.loans.createOrder(loan.id, request)).order)
        : await readOrder(existing.id);

    // 4. Fill it in, send it to the customer, and approve it.
    if (input.order !== undefined) {
      run.enter('update');
      if (order.status !== 'pending' && order.status !== 'sent') {
        throw new Stop(`the order is ${order.status} and can no longer be changed`);
      }
      order = run.keep('order', await client.orders.update(order.id, input.order, request));
    }
    if (order.status === 'pending') {
      run.enter('send');
      order = run.keep('order', await client.orders.send(order.id, request));
    }
    if (order.status === 'sent') {
      run.enter('approve');
      const { task_id: taskId, ...approved } = await client.orders.approve(
        order.id,
        input.approve ?? {},
        request,
      );
      order = run.keep('order', approved);
      if (taskId !== null) {
        // The lender usually waits for the customer at approval_url, so this
        // waits for the submission only, not for the order to be approved.
        run.enter('approval');
        const id = order.id;
        order = await run.waitFor(
          client,
          taskId,
          () => readOrder(id),
          () => false,
          () => 'the order was still being submitted',
        );
        if (run.taskFailed) {
          throw new Stop(`the background task failed and the order is ${order.status}`);
        }
      }
    }

    if (!SUBMITTED_ORDER_STATUSES.includes(order.status)) {
      throw new Stop(`the order is ${order.status}, not submitted to the lender`);
    }
    return { status: 'submitted', order, offer, loan, approvalUrl: order.approval_url };
  });
}
