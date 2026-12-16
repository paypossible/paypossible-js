import { PayPossibleError, ValidationError } from '../core/errors.ts';
import type { FlatFieldError } from '../core/field-errors.ts';
import type {
  Cart,
  LeadDetail,
  LoanDetail,
  OfferDetail,
  OrderDetail,
  Task,
} from '../generated/schemas.ts';

/** The flows on `client.flows`. */
export type FlowName = 'prequalify' | 'prequalifyCart' | 'acceptOffer';

/** The steps of `flows.prequalify`, in the order they run. */
export type PrequalifyStep = 'create' | 'load' | 'validate' | 'ping' | 'wait' | 'offers';

/** The steps of `flows.prequalifyCart`, in the order they run. */
export type PrequalifyCartStep =
  | 'cart'
  | 'copy'
  | 'attach'
  | 'validate'
  | 'ping'
  | 'wait'
  | 'offers';

/**
 * The steps of `flows.acceptOffer`, in the order they run. `wait` waits for the
 * application, `approval` for the order's submission to the lender.
 */
export type AcceptOfferStep =
  | 'offer'
  | 'apply'
  | 'wait'
  | 'loan'
  | 'order'
  | 'update'
  | 'send'
  | 'approve'
  | 'approval';

/** A step of any flow. */
export type FlowStep = PrequalifyStep | PrequalifyCartStep | AcceptOfferStep;

/** The records a flow has read so far, each as last read. */
export interface FlowRecords {
  lead?: LeadDetail;
  cart?: Cart;
  offer?: OfferDetail;
  loan?: LoanDetail;
  order?: OrderDetail;
  /** The background task last waited for. */
  task?: Task;
}

export interface FlowErrorInit {
  flow: FlowName;
  step: FlowStep;
  records: FlowRecords;
  token: string | null;
  /** The error that stopped the flow. */
  cause?: unknown;
  /** Why the flow stopped, when there's no `cause`. Must not hold personal data. */
  reason?: string;
}

/**
 * Names the cause without echoing anything outside the SDK: SDK messages never
 * hold URLs, headers, bodies or tokens, but other errors' messages might.
 */
function describeCause(cause: unknown): string {
  if (PayPossibleError.is(cause)) return cause.message;
  if (cause instanceof Error) return cause.name;
  return 'unknown error';
}

/**
 * A flow on `client.flows` stopped before an outcome. `flow` and `step` say
 * where; the records (`lead`, `cart`, `offer`, `loan`, `order`, `task`) are as
 * last read, so you can resume rather than start again; and `cause` holds the
 * original error, such as a `ValidationError` or `PermissionDeniedError`.
 */
export class FlowError extends PayPossibleError {
  override name = 'FlowError';
  readonly flow: FlowName;
  readonly step: FlowStep;
  /** The lead as last read, if the flow got that far. */
  readonly lead: LeadDetail | undefined;
  /** The cart, if the flow created one. */
  readonly cart: Cart | undefined;
  /** The offer as last read. */
  readonly offer: OfferDetail | undefined;
  /** The loan as last read. */
  readonly loan: LoanDetail | undefined;
  /** The order as last read; its `order_url` is the customer's page for it. */
  readonly order: OrderDetail | undefined;
  /** The background task as last reported, when a wait failed or timed out. */
  readonly task: Task | undefined;
  /** The applicant's JWT when `prequalify` switched to it (anonymous client), else null. */
  readonly token: string | null;

  constructor(init: FlowErrorInit) {
    super(
      `${init.flow} failed at ${init.step}: ${init.reason ?? describeCause(init.cause)}`,
      init.cause === undefined ? undefined : { cause: init.cause },
    );
    this.flow = init.flow;
    this.step = init.step;
    this.lead = init.records.lead;
    this.cart = init.records.cart;
    this.offer = init.records.offer;
    this.loan = init.records.loan;
    this.order = init.records.order;
    this.task = init.records.task;
    this.token = init.token;
  }

  /** The `ValidationError` that stopped the flow, if that's what it was. */
  get validationError(): ValidationError | undefined {
    return this.cause instanceof ValidationError ? this.cause : undefined;
  }

  /** The field errors to show, with dotted paths; empty for other failures. */
  fieldErrors(): FlatFieldError[] {
    return this.validationError?.fieldErrors() ?? [];
  }
}
