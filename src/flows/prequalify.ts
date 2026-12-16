/**
 * The prequalification flow: create (or load) a lead, validate it, ask the
 * merchant's lenders for offers, wait for the outcome, and list the offers.
 */
import { PayPossibleError, ValidationError } from '../core/errors.ts';
import type { FlatFieldError } from '../core/field-errors.ts';
import type { RequestOptions } from '../core/types.ts';
import type { LeadCreate, LeadDetail, Offer, Task } from '../generated/schemas.ts';

/** A step of `flows.prequalify`, in the order they run. */
export type PrequalificationStep = 'create' | 'load' | 'validate' | 'ping' | 'wait' | 'offers';

/**
 * What to prequalify: a new application (`lead`), or an existing lead by id
 * (`leadId`), for example after fixing the field errors of an earlier attempt.
 */
export type PrequalifyInput = { lead: LeadCreate } | { leadId: string };

export interface PrequalifyOptions {
  /** Milliseconds between polls of the task and the lead; at least 2000. Default 3000. */
  interval?: number;
  /** How long to wait for the lenders, in milliseconds, task and lead polling together. Default 120000. */
  timeout?: number;
  /** Cancels the flow. The `PrequalificationError` it throws has the signal's reason as `cause`. */
  signal?: AbortSignal;
  /** Called as each step starts, with the lead as last read (undefined before it exists). */
  onStep?: (step: PrequalificationStep, lead: LeadDetail | undefined) => void;
  /** Options for each request (timeout, headers, ...). */
  requestOptions?: Omit<RequestOptions, 'signal'>;
}

/** Lenders made offers. `offers` may be empty: the lead's status is the outcome. */
export interface ApprovedPrequalification {
  status: 'approved';
  lead: LeadDetail;
  /** Every offer on the lead, across all pages. */
  offers: Offer[];
  /** The applicant's JWT when the flow switched to it (anonymous client), else null. */
  token: string | null;
}

/** No lender made an offer. */
export interface DeclinedPrequalification {
  status: 'declined';
  lead: LeadDetail;
  /** The applicant's JWT when the flow switched to it (anonymous client), else null. */
  token: string | null;
}

export type PrequalificationResult = ApprovedPrequalification | DeclinedPrequalification;

export interface PrequalificationErrorInit {
  step: PrequalificationStep;
  lead: LeadDetail | undefined;
  token: string | null;
  task?: Task | undefined;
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
 * `flows.prequalify` stopped before an outcome. `step` says where, `lead` is
 * the lead as last read (undefined only if creating it failed: keep its id to
 * resume with `{ leadId }` instead of creating another), and `cause` holds the
 * original error, such as a `ValidationError` or `PermissionDeniedError`.
 */
export class PrequalificationError extends PayPossibleError {
  override name = 'PrequalificationError';
  readonly step: PrequalificationStep;
  /** The lead as last read; undefined when it couldn't be created or loaded. */
  readonly lead: LeadDetail | undefined;
  /** The applicant's JWT when the flow switched to it (anonymous client), else null. */
  readonly token: string | null;
  /** The background task as last reported, when the wait failed or timed out. */
  readonly task: Task | undefined;

  constructor(init: PrequalificationErrorInit) {
    super(
      `Prequalification failed at ${init.step}: ${init.reason ?? describeCause(init.cause)}`,
      init.cause === undefined ? undefined : { cause: init.cause },
    );
    this.step = init.step;
    this.lead = init.lead;
    this.token = init.token;
    this.task = init.task;
  }

  /** The `ValidationError` that stopped the flow, if that's what it was. */
  get validationError(): ValidationError | undefined {
    return this.cause instanceof ValidationError ? this.cause : undefined;
  }

  /** The field errors to show the applicant, with dotted paths; empty for other failures. */
  fieldErrors(): FlatFieldError[] {
    return this.validationError?.fieldErrors() ?? [];
  }
}
