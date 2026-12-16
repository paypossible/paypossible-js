/**
 * The prequalification flow: create (or load) a lead, validate it, ask the
 * merchant's lenders for offers, wait for the outcome, and list the offers.
 */
import type { PayPossible } from '../client.ts';
import { PayPossibleError, TaskTimeoutError, ValidationError } from '../core/errors.ts';
import type { FlatFieldError } from '../core/field-errors.ts';
import { defaultSleep, type Sleep } from '../core/http.ts';
import {
  DEFAULT_POLL_INTERVAL_MS,
  DEFAULT_TASK_TIMEOUT_MS,
  MIN_POLL_INTERVAL_MS,
} from '../core/tasks.ts';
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

export interface PrequalifyContext {
  /** Whether the client has no credentials, so the flow may switch to the applicant's JWT. */
  anonymous: boolean;
}

export interface PrequalifyDeps {
  sleep?: Sleep;
  /** Milliseconds since the epoch. */
  now?: () => number;
}

function checkOptions(interval: number, timeout: number): void {
  if (!Number.isFinite(interval) || interval < MIN_POLL_INTERVAL_MS) {
    throw new TypeError(`interval must be at least ${MIN_POLL_INTERVAL_MS} ms, got ${interval}`);
  }
  if (!Number.isFinite(timeout) || timeout <= 0) {
    throw new TypeError(`timeout must be a positive number of milliseconds, got ${timeout}`);
  }
}

function checkInput(input: unknown): void {
  if (typeof input === 'object' && input !== null) {
    if ('lead' in input && typeof input.lead === 'object' && input.lead !== null) return;
    if ('leadId' in input && typeof input.leadId === 'string' && input.leadId !== '') return;
  }
  throw new TypeError('prequalify needs { lead } (a new application) or { leadId }');
}

/** Thrown inside the flow to stop it with a reason; caught and given the current state. */
class Stop {
  readonly reason: string;
  constructor(reason: string) {
    this.reason = reason;
  }
}

/**
 * Runs the prequalification flow. See `Flows.prequalify`.
 *
 * Every failure is thrown as a `PrequalificationError` with the step it
 * happened at and the lead as last read, so the caller never loses the lead.
 */
export async function runPrequalification(
  client: PayPossible,
  context: PrequalifyContext,
  input: PrequalifyInput,
  options: PrequalifyOptions = {},
  deps: PrequalifyDeps = {},
): Promise<PrequalificationResult> {
  const {
    interval = DEFAULT_POLL_INTERVAL_MS,
    timeout = DEFAULT_TASK_TIMEOUT_MS,
    signal,
    onStep,
    requestOptions,
  } = options;
  checkOptions(interval, timeout);
  checkInput(input);
  const sleep = deps.sleep ?? defaultSleep;
  const now = deps.now ?? Date.now;
  const request: RequestOptions = {
    ...requestOptions,
    ...(signal === undefined ? {} : { signal }),
  };

  let api = client;
  let step: PrequalificationStep = 'lead' in input ? 'create' : 'load';
  let lead: LeadDetail | undefined;
  let token: string | null = null;
  let task: Task | undefined;

  const enter = (next: PrequalificationStep): void => {
    step = next;
    onStep?.(next, lead);
  };

  /** Waits for the lenders: the ping's task first, then the lead itself. */
  const wait = async (current: LeadDetail, taskId: string | null): Promise<LeadDetail> => {
    enter('wait');
    const deadline = now() + timeout;
    task =
      (await api.tasks.wait(taskId, {
        interval,
        timeout,
        ...(signal === undefined ? {} : { signal }),
        ...(requestOptions === undefined ? {} : { requestOptions }),
      })) ?? undefined;
    // The task can finish with the lead still processing (it skips leads no
    // longer pending, e.g. when another ping is running), so poll the lead too.
    let latest = taskId === null && current.status === 'processing' ? current : undefined;
    latest ??= lead = await api.leads.get(current.id, request);
    while (latest.status === 'processing' && task?.state !== 'failed') {
      if (now() + interval > deadline) {
        throw new Stop(`the lead was still processing after ${timeout} ms`);
      }
      await sleep(interval, signal);
      latest = lead = await api.leads.get(current.id, request);
    }
    return latest;
  };

  try {
    if ('lead' in input) {
      enter('create');
      lead = await client.leads.create(input.lead, request);
      // An anonymous caller gets the applicant's JWT, which the later steps
      // need. Clients with credentials keep them: business staff get the
      // token too, and switching would change who is calling.
      if (context.anonymous && typeof lead.token === 'string' && lead.token !== '') {
        token = lead.token;
        api = client.withAuth({ type: 'jwt', token });
      }
    } else {
      enter('load');
      lead = await api.leads.get(input.leadId, request);
    }

    if (lead.status === 'pending') {
      enter('validate');
      lead = await api.leads.validate(lead.id, request);
      enter('ping');
      const { task_id: taskId } = await api.leads.ping(lead.id, request);
      lead = await wait(lead, taskId);
    } else if (lead.status === 'processing') {
      lead = await wait(lead, null);
    }

    switch (lead.status) {
      case 'approved': {
        enter('offers');
        const offers: Offer[] = [];
        for await (const offer of api.offers.list({ lead: [lead.id] }, request)) {
          offers.push(offer);
        }
        return { status: 'approved', lead, offers, token };
      }
      case 'declined':
        return { status: 'declined', lead, token };
      default:
        throw new Stop(
          task?.state === 'failed'
            ? `the background task failed and the lead is ${lead.status}`
            : `the lead is ${lead.status}, not approved or declined`,
        );
    }
  } catch (error) {
    if (error instanceof Stop) {
      throw new PrequalificationError({ step, lead, token, task, reason: error.reason });
    }
    if (error instanceof TaskTimeoutError) task = error.lastTask as Task;
    throw new PrequalificationError({ step, lead, token, task, cause: error });
  }
}
