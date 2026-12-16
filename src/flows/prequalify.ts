/**
 * The prequalification flow: create (or load) a lead, validate it, ask the
 * merchant's lenders for offers, wait for the outcome, and list the offers.
 */
import type { PayPossible } from '../client.ts';
import type { LeadCreate, LeadDetail, Offer } from '../generated/schemas.ts';
import type { PrequalifyStep } from './errors.ts';
import { type FlowDeps, type FlowOptions, FlowRun, type StageRun, Stop } from './run.ts';

/** The steps `settleLead` enters. */
type SettleStep = 'validate' | 'ping' | 'wait' | 'offers';

/**
 * What to prequalify: a new application (`lead`), or an existing lead by id
 * (`leadId`), for example after fixing the field errors of an earlier attempt.
 */
export type PrequalifyInput = { lead: LeadCreate } | { leadId: string };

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

export interface PrequalifyContext {
  /** Whether the client has no credentials, so the flow may switch to the applicant's JWT. */
  anonymous: boolean;
}

function checkInput(input: unknown): void {
  if (typeof input === 'object' && input !== null) {
    if ('lead' in input && typeof input.lead === 'object' && input.lead !== null) return;
    if ('leadId' in input && typeof input.leadId === 'string' && input.leadId !== '') return;
  }
  throw new TypeError('prequalify needs { lead } (a new application) or { leadId }');
}

/**
 * Takes a lead to its outcome: validates and pings a pending lead, waits for a
 * processing one, and lists an approved lead's offers. Shared by the
 * prequalification flows, which differ only in how they get the lead.
 * @internal
 */
export async function settleLead(
  run: StageRun<SettleStep>,
  api: PayPossible,
  current: LeadDetail,
): Promise<PrequalificationResult> {
  let lead = current;
  let taskId: string | null = null;
  if (lead.status === 'pending') {
    run.enter('validate');
    lead = run.keep('lead', await api.leads.validate(lead.id, run.request));
    run.enter('ping');
    taskId = (await api.leads.ping(lead.id, run.request)).task_id;
  }
  if (lead.status === 'pending' || lead.status === 'processing') {
    run.enter('wait');
    // The task can finish with the lead still processing (it skips leads no
    // longer pending, e.g. when another ping is running), so poll the lead too.
    const id = lead.id;
    lead = await run.waitFor(
      api,
      taskId,
      async () => run.keep('lead', await api.leads.get(id, run.request)),
      (latest) => latest.status === 'processing',
      () => 'the lead was still processing',
    );
  }

  switch (lead.status) {
    case 'approved': {
      run.enter('offers');
      const offers: Offer[] = [];
      for await (const offer of api.offers.list({ lead: [lead.id] }, run.request)) {
        offers.push(offer);
      }
      return { status: 'approved', lead, offers, token: run.token };
    }
    case 'declined':
      return { status: 'declined', lead, token: run.token };
    default:
      throw new Stop(
        run.taskFailed
          ? `the background task failed and the lead is ${lead.status}`
          : `the lead is ${lead.status}, not approved or declined`,
      );
  }
}

/**
 * Runs the prequalification flow. See `Flows.prequalify`.
 *
 * Every failure is thrown as a `FlowError` with the step it happened at and
 * the lead as last read, so the caller never loses the lead.
 */
export async function runPrequalification(
  client: PayPossible,
  context: PrequalifyContext,
  input: PrequalifyInput,
  options: FlowOptions<PrequalifyStep> = {},
  deps: FlowDeps = {},
): Promise<PrequalificationResult> {
  checkInput(input);
  const run = new FlowRun<PrequalifyStep>(
    'prequalify',
    'lead' in input ? 'create' : 'load',
    options,
    deps,
  );
  return run.guard(async () => {
    let api = client;
    let lead: LeadDetail;
    if ('lead' in input) {
      run.enter('create');
      lead = run.keep('lead', await client.leads.create(input.lead, run.request));
      // An anonymous caller gets the applicant's JWT, which the later steps
      // need. Clients with credentials keep them: business staff get the
      // token too, and switching would change who is calling.
      if (context.anonymous && typeof lead.token === 'string' && lead.token !== '') {
        run.token = lead.token;
        api = client.withAuth({ type: 'jwt', token: lead.token });
      }
    } else {
      run.enter('load');
      lead = run.keep('lead', await api.leads.get(input.leadId, run.request));
      if (!['pending', 'processing', 'approved', 'declined'].includes(lead.status)) {
        throw new Stop(`the lead is ${lead.status}, not pending, processing, approved or declined`);
      }
    }
    return settleLead(run, api, lead);
  });
}
