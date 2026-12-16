import { describe, expect, it } from 'vitest';
import { type ClientOptions, PayPossible } from '../../src/client.ts';
import {
  AuthenticationError,
  isAPIError,
  PayPossibleError,
  PermissionDeniedError,
  TaskTimeoutError,
  ValidationError,
} from '../../src/core/errors.ts';
import {
  PrequalificationError,
  type PrequalifyInput,
  type PrequalifyOptions,
  runPrequalification,
} from '../../src/flows/prequalify.ts';
import type { LeadCreate, LeadDetail } from '../../src/generated/schemas.ts';
import { fakeClock } from '../helpers/clock.ts';
import { json, mockFetch } from '../helpers/mock-fetch.ts';

const LEAD_ID = '0f1e2d3c-4b5a-4968-8776-655443322110';

function validationError(): ValidationError {
  return new ValidationError({
    operationId: 'validateLead',
    status: 400,
    headers: new Headers(),
    body: { personal: { ssn: [{ code: 'required', message: 'This field is required.' }] } },
  });
}

describe('PrequalificationError', () => {
  it('names the step and the cause, and keeps the lead', () => {
    const lead = { id: LEAD_ID, status: 'pending' } as LeadDetail;
    const cause = validationError();
    const error = new PrequalificationError({ step: 'validate', lead, token: null, cause });
    expect(error.message).toBe(
      'Prequalification failed at validate: validateLead failed: 400 invalid input (personal.ssn: required)',
    );
    expect(error.name).toBe('PrequalificationError');
    expect(error.step).toBe('validate');
    expect(error.lead?.id).toBe(LEAD_ID);
    expect(error.cause).toBe(cause);
    expect(PayPossibleError.is(error)).toBe(true);
  });

  it('exposes the field errors of a ValidationError cause', () => {
    const error = new PrequalificationError({
      step: 'validate',
      lead: undefined,
      token: null,
      cause: validationError(),
    });
    expect(error.validationError).toBeInstanceOf(ValidationError);
    expect(error.fieldErrors()).toEqual([
      { path: 'personal.ssn', code: 'required', message: 'This field is required.' },
    ]);
  });

  it('has no field errors for other causes', () => {
    const cause = new PermissionDeniedError({
      operationId: 'pingLead',
      status: 403,
      headers: new Headers(),
      body: { detail: 'Not allowed.', code: 'transition_not_allowed' },
    });
    const error = new PrequalificationError({ step: 'ping', lead: undefined, token: null, cause });
    expect(error.validationError).toBeUndefined();
    expect(error.fieldErrors()).toEqual([]);
  });

  it('uses the reason when there is no cause', () => {
    const error = new PrequalificationError({
      step: 'wait',
      lead: undefined,
      token: null,
      reason: 'the background task failed',
    });
    expect(error.message).toBe('Prequalification failed at wait: the background task failed');
    expect(error.cause).toBeUndefined();
  });

  it('never echoes the message of an error from outside the SDK', () => {
    const error = new PrequalificationError({
      step: 'wait',
      lead: undefined,
      token: null,
      cause: new Error('ann@example.com'),
    });
    expect(error.message).toBe('Prequalification failed at wait: Error');
  });
});

// ---- The flow ----------------------------------------------------------------

const BASE = 'https://api.test';
const TASK_ID = 'c0ffee00-task';
const API_TOKEN = 'api-token';
const APPLICANT_JWT = 'applicant.jwt.token';
const LEAD_INPUT: LeadCreate = {
  merchant_code: 'acme-store',
  amount: '2500',
  agree: true,
  personal: { first_name: 'Ann', last_name: 'Example', email: 'ann@example.com' },
};

function lead(status: string, extra: Record<string, unknown> = {}) {
  return json(200, { id: LEAD_ID, status, token: null, ...extra });
}

function created(extra: Record<string, unknown> = {}) {
  return json(201, { id: LEAD_ID, status: 'pending', token: null, ...extra });
}

function pinged(taskId: string | null = TASK_ID) {
  return json(202, { id: LEAD_ID, status: 'pending', token: null, task_id: taskId });
}

function task(state: string) {
  return json(200, { id: TASK_ID, state, progress: null });
}

function offersPage(ids: string[], next: string | null = null) {
  return json(200, {
    next,
    previous: null,
    count: null,
    count_capped: null,
    results: ids.map((id) => ({ id, lead_id: LEAD_ID, status: 'offered' })),
  });
}

function setup(auth: ClientOptions['auth'] = { type: 'token', token: API_TOKEN }) {
  const mock = mockFetch();
  const clock = fakeClock();
  const delays: number[] = [];
  const client = new PayPossible({ auth: auth ?? null, baseUrl: BASE, fetch: mock.fetch });
  const deps = {
    now: clock.now,
    sleep: async (ms: number, signal: AbortSignal | undefined) => {
      delays.push(ms);
      clock.advance(ms);
      if (signal?.aborted) throw signal.reason;
    },
  };
  const run = (input: PrequalifyInput, options?: PrequalifyOptions) =>
    runPrequalification(client, { anonymous: auth == null }, input, options, deps);
  /** "METHOD /path" of each request, without the query. */
  const calls = () =>
    mock.requests.map((r) => `${r.method} ${new URL(r.url).pathname.replace(LEAD_ID, ':id')}`);
  return { mock, run, calls, clock, delays };
}

/** Runs the flow, expecting it to fail, and returns the error. */
async function failure(promise: Promise<unknown>): Promise<PrequalificationError> {
  const error = await promise.then(
    () => {
      throw new Error('expected the flow to fail');
    },
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(PrequalificationError);
  return error as PrequalificationError;
}

const FULL_RUN = [
  'POST /api/v2/leads',
  'POST /api/v2/leads/:id/validate',
  'POST /api/v2/leads/:id/ping',
  `GET /api/v2/tasks/${TASK_ID}`,
  'GET /api/v2/leads/:id',
];

describe('runPrequalification: outcomes', () => {
  it('creates, validates and pings a lead, then returns every offer once approved', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(
      created(),
      lead('pending'),
      pinged(),
      task('succeeded'),
      lead('approved'),
      offersPage(['o1', 'o2'], `${BASE}/api/v2/offers?cursor=abc&lead=${LEAD_ID}`),
      offersPage(['o3']),
    );
    const result = await run({ lead: LEAD_INPUT });
    expect(result.status).toBe('approved');
    expect(result.lead.status).toBe('approved');
    expect(result.status === 'approved' && result.offers.map((o) => o.id)).toEqual([
      'o1',
      'o2',
      'o3',
    ]);
    expect(result.token).toBeNull();
    expect(calls()).toEqual([...FULL_RUN, 'GET /api/v2/offers', 'GET /api/v2/offers']);
    expect(mock.requests[5]?.url).toBe(`${BASE}/api/v2/offers?lead=${LEAD_ID}`);
    expect(JSON.parse(mock.requests[0]?.body ?? '')).toEqual(LEAD_INPUT);
  });

  it('returns approved with no offers when the lead is approved but none are listed', async () => {
    const { mock, run } = setup();
    mock.enqueue(created(), lead('pending'), pinged(), task('succeeded'), lead('approved'));
    mock.enqueue(offersPage([]));
    const result = await run({ lead: LEAD_INPUT });
    expect(result).toMatchObject({ status: 'approved', offers: [] });
  });

  it('returns a decline without listing offers', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(created(), lead('pending'), pinged(), task('succeeded'), lead('declined'));
    const result = await run({ lead: LEAD_INPUT });
    expect(result).toEqual({
      status: 'declined',
      lead: { id: LEAD_ID, status: 'declined', token: null },
      token: null,
    });
    expect(calls()).toEqual(FULL_RUN);
  });

  it('reports each step as it starts, with the lead as last read', async () => {
    const { mock, run } = setup();
    mock.enqueue(created(), lead('pending'), pinged(), task('succeeded'), lead('approved'));
    mock.enqueue(offersPage([]));
    const steps: [string, string | undefined][] = [];
    await run({ lead: LEAD_INPUT }, { onStep: (step, l) => steps.push([step, l?.status]) });
    expect(steps).toEqual([
      ['create', undefined],
      ['validate', 'pending'],
      ['ping', 'pending'],
      ['wait', 'pending'],
      ['offers', 'approved'],
    ]);
  });

  it('sends the request options with every request', async () => {
    const { mock, run } = setup();
    mock.enqueue(created(), lead('pending'), pinged(), task('succeeded'), lead('declined'));
    await run({ lead: LEAD_INPUT }, { requestOptions: { headers: { 'X-Flow': 'yes' } } });
    expect(mock.requests.map((r) => r.headers.get('x-flow'))).toEqual(Array(5).fill('yes'));
  });
});

describe('runPrequalification: failures', () => {
  it('reports field errors from creating the lead, with no lead', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(
      json(400, { personal: { email: [{ code: 'email_taken', message: 'Already registered.' }] } }),
    );
    const error = await failure(run({ lead: LEAD_INPUT }));
    expect(error.step).toBe('create');
    expect(error.lead).toBeUndefined();
    expect(error.validationError?.hasCode('email_taken', 'personal.email')).toBe(true);
    expect(error.fieldErrors().map((e) => e.path)).toEqual(['personal.email']);
    expect(calls()).toEqual(['POST /api/v2/leads']);
  });

  it('reports what validation found missing, keeping the lead, and never pings', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(
      created(),
      json(400, { personal: { ssn: [{ code: 'required', message: 'This field is required.' }] } }),
    );
    const error = await failure(run({ lead: LEAD_INPUT }));
    expect(error.step).toBe('validate');
    expect(error.lead?.id).toBe(LEAD_ID);
    expect(error.fieldErrors()).toEqual([
      { path: 'personal.ssn', code: 'required', message: 'This field is required.' },
    ]);
    expect(calls()).toEqual(FULL_RUN.slice(0, 2));
  });

  it('wraps an API error from the ping', async () => {
    const { mock, run } = setup();
    mock.enqueue(
      created(),
      lead('pending'),
      json(403, { detail: 'Not pending.', code: 'transition_not_allowed' }),
    );
    const error = await failure(run({ lead: LEAD_INPUT }));
    expect(error.step).toBe('ping');
    expect(isAPIError(error.cause, 'transition_not_allowed')).toBe(true);
    expect(error.fieldErrors()).toEqual([]);
  });

  it('fails when the task failed and the lead has no outcome', async () => {
    const { mock, run } = setup();
    mock.enqueue(created(), lead('pending'), pinged(), task('failed'), lead('processing'));
    const error = await failure(run({ lead: LEAD_INPUT }));
    expect(error.step).toBe('wait');
    expect(error.task?.state).toBe('failed');
    expect(error.lead?.status).toBe('processing');
    expect(error.message).toBe(
      'Prequalification failed at wait: the background task failed and the lead is processing',
    );
  });

  it("trusts the lead's outcome over a failed task", async () => {
    const { mock, run } = setup();
    mock.enqueue(created(), lead('pending'), pinged(), task('failed'), lead('declined'));
    expect((await run({ lead: LEAD_INPUT })).status).toBe('declined');
  });

  it('keeps the last task state when the task times out', async () => {
    const { mock, run } = setup();
    mock.enqueue(created(), lead('pending'), pinged(), task('queued'));
    const error = await failure(run({ lead: LEAD_INPUT }, { interval: 2000, timeout: 1000 }));
    expect(error.step).toBe('wait');
    expect(error.cause).toBeInstanceOf(TaskTimeoutError);
    expect(error.task?.state).toBe('queued');
    expect(error.lead?.id).toBe(LEAD_ID);
  });

  it('stops polling a lead that is still processing at the deadline', async () => {
    const { mock, run, delays } = setup();
    mock.enqueue(created(), lead('pending'), pinged(), task('succeeded'));
    mock.enqueue(lead('processing'), lead('processing'), lead('processing'));
    const error = await failure(run({ lead: LEAD_INPUT }, { interval: 2000, timeout: 5000 }));
    expect(error.step).toBe('wait');
    expect(error.message).toBe(
      'Prequalification failed at wait: the lead was still processing after 5000 ms',
    );
    expect(delays).toEqual([2000, 2000]);
  });

  it('fails on a status that is neither approved nor declined', async () => {
    const { mock, run } = setup();
    mock.enqueue(created(), lead('pending'), pinged(), task('succeeded'), lead('expired'));
    const error = await failure(run({ lead: LEAD_INPUT }));
    expect(error.step).toBe('wait');
    expect(error.message).toBe(
      'Prequalification failed at wait: the lead is expired, not approved or declined',
    );
  });

  it("wraps an abort, with the signal's reason as the cause", async () => {
    const { mock, run } = setup();
    mock.enqueue(created(), lead('pending'), pinged());
    const controller = new AbortController();
    const onStep = (step: string) => {
      if (step === 'wait') controller.abort();
    };
    const error = await failure(run({ lead: LEAD_INPUT }, { signal: controller.signal, onStep }));
    expect(error.step).toBe('wait');
    expect(error.cause).toBe(controller.signal.reason);
    expect(error.lead?.id).toBe(LEAD_ID);
  });

  it('rejects bad arguments before sending anything', async () => {
    const { mock, run } = setup();
    await expect(run({ lead: LEAD_INPUT }, { interval: 1000 })).rejects.toThrow(TypeError);
    await expect(run({ lead: LEAD_INPUT }, { timeout: 0 })).rejects.toThrow(TypeError);
    await expect(run({} as PrequalifyInput)).rejects.toThrow('{ lead }');
    await expect(run({ leadId: '' })).rejects.toThrow(TypeError);
    expect(mock.requests).toHaveLength(0);
  });
});

describe('runPrequalification: waiting', () => {
  it('polls a lead that is still processing after the task until it has an outcome', async () => {
    const { mock, run, delays } = setup();
    mock.enqueue(created(), lead('pending'), pinged(), task('succeeded'));
    mock.enqueue(lead('processing'), lead('approved'), offersPage(['o1']));
    const result = await run({ lead: LEAD_INPUT });
    expect(result).toMatchObject({ status: 'approved', offers: [{ id: 'o1' }] });
    expect(delays).toEqual([3000]);
  });

  it('polls the lead when the ping queued no task', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(created(), lead('pending'), pinged(null), lead('declined'));
    expect((await run({ lead: LEAD_INPUT })).status).toBe('declined');
    expect(calls()).toEqual([
      'POST /api/v2/leads',
      'POST /api/v2/leads/:id/validate',
      'POST /api/v2/leads/:id/ping',
      'GET /api/v2/leads/:id',
    ]);
  });
});

describe('runPrequalification: credentials', () => {
  it("continues an anonymous client's flow with the applicant's JWT", async () => {
    const { mock, run } = setup(null);
    mock.enqueue(created({ token: APPLICANT_JWT }), lead('pending'), pinged(), task('succeeded'));
    mock.enqueue(lead('approved'), offersPage([]));
    const result = await run({ lead: LEAD_INPUT });
    expect(result.token).toBe(APPLICANT_JWT);
    expect(mock.requests.map((r) => r.headers.get('authorization'))).toEqual([
      null,
      ...Array(5).fill(`JWT ${APPLICANT_JWT}`),
    ]);
  });

  it('keeps the JWT on the error so an anonymous app can resume', async () => {
    const { mock, run } = setup(null);
    mock.enqueue(
      created({ token: APPLICANT_JWT }),
      json(400, { agree: [{ code: 'required', message: 'Required.' }] }),
    );
    const error = await failure(run({ lead: LEAD_INPUT }));
    expect(error.token).toBe(APPLICANT_JWT);
  });

  it('lets the API reject an anonymous flow that got no token', async () => {
    const { mock, run } = setup(null);
    mock.enqueue(created(), json(401, { detail: 'Not authenticated.', code: 'not_authenticated' }));
    const error = await failure(run({ lead: LEAD_INPUT }));
    expect(error.step).toBe('validate');
    expect(error.cause).toBeInstanceOf(AuthenticationError);
  });

  it("never swaps a client's own credentials for the applicant's token", async () => {
    const { mock, run } = setup();
    mock.enqueue(created({ token: APPLICANT_JWT }), lead('pending'), pinged(), task('succeeded'));
    mock.enqueue(lead('declined'));
    const result = await run({ lead: LEAD_INPUT });
    expect(result.token).toBeNull();
    expect(new Set(mock.requests.map((r) => r.headers.get('authorization')))).toEqual(
      new Set([`Token ${API_TOKEN}`]),
    );
  });
});

describe('runPrequalification: resuming an existing lead', () => {
  it('validates, pings and waits for a pending lead', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(lead('pending'), lead('pending'), pinged(), task('succeeded'), lead('declined'));
    const steps: string[] = [];
    await run({ leadId: LEAD_ID }, { onStep: (step) => steps.push(step) });
    expect(steps).toEqual(['load', 'validate', 'ping', 'wait']);
    expect(calls()).toEqual(['GET /api/v2/leads/:id', ...FULL_RUN.slice(1)]);
  });

  it('waits on a lead that is already processing', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(lead('processing'), lead('declined'));
    expect((await run({ leadId: LEAD_ID })).status).toBe('declined');
    expect(calls()).toEqual(['GET /api/v2/leads/:id', 'GET /api/v2/leads/:id']);
  });

  it('lists the offers of an approved lead', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(lead('approved'), offersPage(['o1']));
    expect(await run({ leadId: LEAD_ID })).toMatchObject({ status: 'approved' });
    expect(calls()).toEqual(['GET /api/v2/leads/:id', 'GET /api/v2/offers']);
  });

  it('returns a declined lead at once', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(lead('declined'));
    expect((await run({ leadId: LEAD_ID })).status).toBe('declined');
    expect(calls()).toHaveLength(1);
  });

  it('fails at load on a lead past prequalification', async () => {
    const { mock, run } = setup();
    mock.enqueue(lead('selected_offer'));
    const error = await failure(run({ leadId: LEAD_ID }));
    expect(error.step).toBe('load');
    expect(error.lead?.status).toBe('selected_offer');
  });

  it('fails at load when the lead is not found', async () => {
    const { mock, run } = setup();
    mock.enqueue(json(404, { detail: 'Not found.', code: 'not_found' }));
    const error = await failure(run({ leadId: LEAD_ID }));
    expect(error.step).toBe('load');
    expect(error.lead).toBeUndefined();
    expect(isAPIError(error.cause, 'not_found')).toBe(true);
  });
});
