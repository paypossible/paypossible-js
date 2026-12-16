import { describe, expect, it } from 'vitest';
import { isAPIError, PermissionDeniedError } from '../../src/core/errors.ts';
import { type AcceptOfferInput, runOfferAcceptance } from '../../src/flows/accept-offer.ts';
import type { AcceptOfferStep } from '../../src/flows/errors.ts';
import type { FlowOptions } from '../../src/flows/run.ts';
import type { OrderUpdate } from '../../src/generated/schemas.ts';
import {
  failure,
  flowSetup,
  LEAD_ID,
  LOAN_ID,
  OFFER_ID,
  ORDER_ID,
  page,
  TASK_ID,
  task,
} from '../helpers/flows.ts';
import { json } from '../helpers/mock-fetch.ts';

const APPROVAL_URL = 'https://lender.example/approve/abc';
const APPLY_URL = 'https://lender.example/apply/abc';
const ORDER_INPUT: OrderUpdate = {
  items: [{ description: 'Sofa', quantity: 1, price: '1200.00' }],
  tax: '99.00',
  shipping: '50.00',
  discount: '25.00',
  purchase_order: 'PO-1042',
};

const ACTIONS = {
  apply: false,
  sdk_auth: false,
  sdk_callback: false,
  sdk_params: false,
  send_otp: false,
  validate_otp: false,
};

function offer(status: string, extra: Record<string, unknown> = {}) {
  return json(200, {
    id: OFFER_ID,
    lead_id: LEAD_ID,
    loan_id: status === 'applied' ? LOAN_ID : null,
    status,
    originator: { key: 'acme', name: 'Acme Lending' },
    apply_url: APPLY_URL,
    actions: { ...ACTIONS, apply: status === 'offered' },
    ...extra,
  });
}

function applying(taskId: string | null = TASK_ID) {
  return json(202, { id: OFFER_ID, lead_id: LEAD_ID, status: 'applying', task_id: taskId });
}

function loan(status: string, extra: Record<string, unknown> = {}) {
  return json(200, {
    id: LOAN_ID,
    lead_id: LEAD_ID,
    status,
    originator: { key: 'acme' },
    contract_url: null,
    stipulation_url: null,
    ...extra,
  });
}

function order(status: string, extra: Record<string, unknown> = {}, code = 200) {
  return json(code, {
    id: ORDER_ID,
    loan_id: LOAN_ID,
    status,
    approval_url: status === 'approving' ? APPROVAL_URL : null,
    order_url: 'https://app.paypossible.com/orders/abc',
    ...extra,
  });
}

function approved(taskId: string | null = TASK_ID) {
  return json(202, {
    id: ORDER_ID,
    loan_id: LOAN_ID,
    status: 'approving',
    approval_url: null,
    task_id: taskId,
  });
}

const orderRow = (status: string) => ({ id: ORDER_ID, loan_id: LOAN_ID, status });

function setup() {
  const context = flowSetup();
  const run = (input: AcceptOfferInput, options?: FlowOptions<AcceptOfferStep>) =>
    runOfferAcceptance(context.client, input, options, context.deps);
  return { ...context, run };
}

const APPLY_RUN = [
  'GET /api/v2/offers/:offer',
  'POST /api/v2/offers/:offer/apply',
  `GET /api/v2/tasks/${TASK_ID}`,
  'GET /api/v2/offers/:offer',
  'GET /api/v2/loans/:loan',
];

const APPROVE_RUN = [
  'POST /api/v2/orders/:order/approve',
  `GET /api/v2/tasks/${TASK_ID}`,
  'GET /api/v2/orders/:order',
];

describe('runOfferAcceptance: submitting the order', () => {
  it("applies, finds the cart's order and approves it, returning the approval URL", async () => {
    const { mock, run, calls, body } = setup();
    mock.enqueue(offer('offered'), applying(), task('succeeded'), offer('applied'));
    mock.enqueue(loan('approved'), page([orderRow('sent')]), order('sent'));
    mock.enqueue(approved(), task('succeeded'), order('approving'));
    const steps: string[] = [];
    const result = await run(
      { offerId: OFFER_ID, apply: { personal: { ssn: '123456789' } } },
      { onStep: (step) => steps.push(step) },
    );

    expect(result).toMatchObject({
      status: 'submitted',
      approvalUrl: APPROVAL_URL,
      order: { id: ORDER_ID, status: 'approving' },
      offer: { status: 'applied' },
      loan: { id: LOAN_ID },
    });
    expect(calls()).toEqual([
      ...APPLY_RUN,
      'GET /api/v2/orders',
      'GET /api/v2/orders/:order',
      ...APPROVE_RUN,
    ]);
    expect(body(1)).toEqual({ personal: { ssn: '123456789' } });
    expect(mock.requests[5]?.url).toContain(`loan=${LOAN_ID}`);
    expect(mock.requests[5]?.url).toContain('status=pending&status=sent');
    expect(body(7)).toEqual({});
    expect(steps).toEqual(['offer', 'apply', 'wait', 'loan', 'order', 'approve', 'approval']);
  });

  it('creates the order from the loan, fills it in, sends and approves it', async () => {
    const { mock, run, calls, body } = setup();
    mock.enqueue(offer('offered'), applying(), task('succeeded'), offer('applied'));
    mock.enqueue(loan('funded'), page([]), order('pending', {}, 201), order('pending'));
    mock.enqueue(order('sent'), approved(), task('succeeded'), order('approving'));
    const result = await run({
      offerId: OFFER_ID,
      order: ORDER_INPUT,
      approve: { offer_id: null },
    });

    expect(result.status).toBe('submitted');
    expect(calls()).toEqual([
      ...APPLY_RUN,
      'GET /api/v2/orders',
      'POST /api/v2/loans/:loan/create-order',
      'PATCH /api/v2/orders/:order',
      'POST /api/v2/orders/:order/send',
      ...APPROVE_RUN,
    ]);
    expect(body(1)).toEqual({});
    expect(body(7)).toEqual(ORDER_INPUT);
    expect(body(9)).toEqual({ offer_id: null });
  });

  it("uses the loan's existing order from create-order, without sending a sent order", async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(offer('applied'), loan('approved'), page([]), order('sent'));
    mock.enqueue(approved(), task('succeeded'), order('approving'));
    expect((await run({ offerId: OFFER_ID })).status).toBe('submitted');
    expect(calls()).toEqual([
      'GET /api/v2/offers/:offer',
      'GET /api/v2/loans/:loan',
      'GET /api/v2/orders',
      'POST /api/v2/loans/:loan/create-order',
      ...APPROVE_RUN,
    ]);
  });

  it('resumes an approving order without approving it again', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(offer('applied'), loan('approved'), page([orderRow('approving')]));
    mock.enqueue(order('approving'));
    const result = await run({ offerId: OFFER_ID });
    expect(result).toMatchObject({ status: 'submitted', approvalUrl: APPROVAL_URL });
    expect(calls()).toEqual([
      'GET /api/v2/offers/:offer',
      'GET /api/v2/loans/:loan',
      'GET /api/v2/orders',
      'GET /api/v2/orders/:order',
    ]);
  });

  it('returns an approved order as submitted', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(offer('applied'), loan('approved'), page([orderRow('approved')]));
    mock.enqueue(order('approved'));
    expect(await run({ offerId: OFFER_ID })).toMatchObject({
      status: 'submitted',
      order: { status: 'approved' },
    });
    expect(calls()).toHaveLength(4);
  });

  it('approves without waiting when nothing was submitted to the lender', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(offer('applied'), loan('approved'), page([orderRow('sent')]), order('sent'));
    mock.enqueue(approved(null));
    expect((await run({ offerId: OFFER_ID })).status).toBe('submitted');
    expect(calls().at(-1)).toBe('POST /api/v2/orders/:order/approve');
  });

  it("finds the loan by lead and lender when the offer doesn't name it", async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(offer('applied', { loan_id: null }));
    mock.enqueue(
      page([
        { id: 'other-loan', originator: { key: 'other' } },
        { id: LOAN_ID, originator: { key: 'acme' } },
      ]),
    );
    mock.enqueue(loan('approved'), page([orderRow('approved')]), order('approved'));
    expect((await run({ offerId: OFFER_ID })).status).toBe('submitted');
    expect(calls().slice(0, 3)).toEqual([
      'GET /api/v2/offers/:offer',
      'GET /api/v2/loans',
      'GET /api/v2/loans/:loan',
    ]);
    expect(mock.requests[1]?.url).toContain(`lead=${LEAD_ID}`);
  });

  it('polls the offer when applying queued no task', async () => {
    const { mock, run, delays } = setup();
    mock.enqueue(offer('offered'), applying(null), offer('applying'), offer('applied'));
    mock.enqueue(loan('approved'), page([orderRow('approved')]), order('approved'));
    expect((await run({ offerId: OFFER_ID })).status).toBe('submitted');
    expect(delays).toEqual([3000]);
  });
});

describe('runOfferAcceptance: declines and customer actions', () => {
  it('returns a decline when the application ends in error', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(offer('offered'), applying(), task('succeeded'), offer('error'));
    expect(await run({ offerId: OFFER_ID })).toMatchObject({
      status: 'declined',
      offer: { status: 'error' },
      loan: null,
    });
    expect(calls()).toEqual(APPLY_RUN.slice(0, 4));
  });

  it('returns a decline with the loan when the lender declined it', async () => {
    const { mock, run } = setup();
    mock.enqueue(offer('applied'), loan('not_funded'));
    expect(await run({ offerId: OFFER_ID })).toMatchObject({
      status: 'declined',
      loan: { status: 'not_funded' },
    });
  });

  it.each([
    ['otp', 'otp_sent', {}, null],
    ['otp', 'offered', { actions: { ...ACTIONS, send_otp: true } }, null],
    ['lender_sdk', 'existing', {}, APPLY_URL],
    ['lender_sdk', 'offered', { actions: { ...ACTIONS, sdk_params: true } }, APPLY_URL],
    ['apply_offsite', 'offered', { actions: ACTIONS }, APPLY_URL],
  ])('needs the customer (%s) for an offer that is %s', async (reason, status, extra, url) => {
    const { mock, run, calls } = setup();
    mock.enqueue(offer(status, extra));
    expect(await run({ offerId: OFFER_ID })).toEqual(
      expect.objectContaining({ status: 'action_required', reason, url, loan: null }),
    );
    expect(calls()).toEqual(['GET /api/v2/offers/:offer']);
  });

  it('needs the customer while the loan awaits them', async () => {
    const { mock, run } = setup();
    const stipulations = 'https://lender.example/documents';
    mock.enqueue(offer('applied'), loan('customer', { stipulation_url: stipulations }));
    expect(await run({ offerId: OFFER_ID })).toMatchObject({
      status: 'action_required',
      reason: 'loan_pending',
      url: stipulations,
      loan: { status: 'customer' },
    });
  });

  it('goes on with a loan awaiting the customer once it has a contract', async () => {
    const { mock, run } = setup();
    mock.enqueue(offer('applied'), loan('customer', { contract_url: 'https://lender.example/c' }));
    mock.enqueue(page([orderRow('approved')]), order('approved'));
    expect((await run({ offerId: OFFER_ID })).status).toBe('submitted');
  });
});

describe('runOfferAcceptance: failures', () => {
  it('reports field errors from applying, with the offer', async () => {
    const { mock, run } = setup();
    mock.enqueue(
      offer('offered'),
      json(400, { debit_card: { number: [{ code: 'required', message: 'Required.' }] } }),
    );
    const error = await failure(run({ offerId: OFFER_ID }));
    expect(error.flow).toBe('acceptOffer');
    expect(error.step).toBe('apply');
    expect(error.offer?.id).toBe(OFFER_ID);
    expect(error.fieldErrors().map((e) => e.path)).toEqual(['debit_card.number']);
  });

  it('stops when the offer is still applying at the deadline', async () => {
    const { mock, run } = setup();
    mock.enqueue(offer('offered'), applying(), task('succeeded'));
    mock.enqueue(offer('applying'), offer('applying'));
    const error = await failure(run({ offerId: OFFER_ID }, { interval: 2000, timeout: 3000 }));
    expect(error.step).toBe('wait');
    expect(error.offer?.status).toBe('applying');
    expect(error.message).toBe(
      'acceptOffer failed at wait: the offer was still applying after 3000 ms',
    );
  });

  it('fails at loan when no loan can be found', async () => {
    const { mock, run } = setup();
    mock.enqueue(offer('applied', { loan_id: null }), page([]));
    const error = await failure(run({ offerId: OFFER_ID }));
    expect(error.step).toBe('loan');
    expect(error.message).toContain('no loan');
  });

  it('refuses to change an order that is past sending', async () => {
    const { mock, run } = setup();
    mock.enqueue(offer('applied'), loan('approved'), page([orderRow('approving')]));
    mock.enqueue(order('approving'));
    const error = await failure(run({ offerId: OFFER_ID, order: ORDER_INPUT }));
    expect(error.step).toBe('update');
    expect(error.message).toBe(
      'acceptOffer failed at update: the order is approving and can no longer be changed',
    );
    expect(mock.requests.map((r) => r.method)).not.toContain('PATCH');
  });

  it('reports a locked loan at order', async () => {
    const { mock, run } = setup();
    mock.enqueue(offer('applied'), loan('approved'), page([]));
    mock.enqueue(json(400, { detail: 'Locked.', code: 'loan_locked' }));
    const error = await failure(run({ offerId: OFFER_ID }));
    expect(error.step).toBe('order');
    expect(error.loan?.id).toBe(LOAN_ID);
    expect(isAPIError(error.cause, 'loan_locked')).toBe(true);
  });

  it('keeps the order when the client may not approve it', async () => {
    const { mock, run } = setup();
    mock.enqueue(offer('applied'), loan('approved'), page([orderRow('sent')]), order('sent'));
    mock.enqueue(json(403, { detail: 'Not allowed.', code: 'permission_denied' }));
    const error = await failure(run({ offerId: OFFER_ID }));
    expect(error.step).toBe('approve');
    expect(error.cause).toBeInstanceOf(PermissionDeniedError);
    expect(error.order?.order_url).toBe('https://app.paypossible.com/orders/abc');
  });

  it('fails at approval when submitting to the lender failed', async () => {
    const { mock, run } = setup();
    mock.enqueue(offer('applied'), loan('approved'), page([orderRow('sent')]), order('sent'));
    mock.enqueue(approved(), task('failed'), order('approving', { errors: ['Declined'] }));
    const error = await failure(run({ offerId: OFFER_ID }));
    expect(error.step).toBe('approval');
    expect(error.task?.state).toBe('failed');
    expect(error.order?.errors).toEqual(['Declined']);
  });

  it('fails on an order that was cancelled', async () => {
    const { mock, run } = setup();
    mock.enqueue(offer('applied'), loan('approved'), page([orderRow('sent')]));
    mock.enqueue(order('sent'), approved(), task('succeeded'), order('cancelled'));
    const error = await failure(run({ offerId: OFFER_ID }));
    expect(error.step).toBe('approval');
    expect(error.message).toContain('the order is cancelled');
  });

  it('rejects bad input before sending anything', async () => {
    const { mock, run } = setup();
    await expect(run({ offerId: '' })).rejects.toThrow('{ offerId }');
    await expect(run({} as AcceptOfferInput)).rejects.toThrow(TypeError);
    expect(mock.requests).toHaveLength(0);
  });
});
