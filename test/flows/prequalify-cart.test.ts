import { describe, expect, it } from 'vitest';
import { AuthenticationError, isAPIError } from '../../src/core/errors.ts';
import type { PrequalifyCartStep } from '../../src/flows/errors.ts';
import {
  type CartPrequalifyInput,
  runCartPrequalification,
} from '../../src/flows/prequalify-cart.ts';
import type { FlowOptions } from '../../src/flows/run.ts';
import type { CartCreate } from '../../src/generated/schemas.ts';
import {
  CART_ID,
  COPY_ID,
  failure,
  flowSetup,
  LEAD_ID,
  page,
  TASK_ID,
  task,
} from '../helpers/flows.ts';
import { json } from '../helpers/mock-fetch.ts';

const CART: CartCreate = {
  tax: '8.25',
  items: [{ description: 'Sofa', quantity: 1, price: '1200.00' }],
};

const cart = () => json(201, { id: CART_ID, total: { amount: '1208.25', currency: 'USD' } });
const copied = () => json(201, { id: COPY_ID, status: 'pending', token: null, cart_id: null });
const copy = (status: string) => json(200, { id: COPY_ID, status, token: null, cart_id: CART_ID });
const pinged = () =>
  json(202, { id: COPY_ID, status: 'pending', token: null, cart_id: CART_ID, task_id: TASK_ID });

function setup(auth?: Parameters<typeof flowSetup>[0]) {
  const context = flowSetup(...(auth === undefined ? [] : [auth]));
  const run = (input: CartPrequalifyInput, options?: FlowOptions<PrequalifyCartStep>) =>
    runCartPrequalification(context.client, input, options, context.deps);
  return { ...context, run };
}

const SETTLE = [
  'POST /api/v2/leads/:copy/validate',
  'POST /api/v2/leads/:copy/ping',
  `GET /api/v2/tasks/${TASK_ID}`,
  'GET /api/v2/leads/:copy',
];

describe('runCartPrequalification', () => {
  it('creates the cart, copies the lead, attaches the cart and returns the offers', async () => {
    const { mock, run, calls, body } = setup();
    mock.enqueue(cart(), copied(), copy('pending'), copy('pending'), pinged(), task('succeeded'));
    mock.enqueue(copy('approved'), page([{ id: 'o1', lead_id: COPY_ID, status: 'offered' }]));
    const steps: string[] = [];
    const result = await run({ leadId: LEAD_ID, cart: CART }, { onStep: (s) => steps.push(s) });

    expect(result).toMatchObject({
      status: 'approved',
      lead: { id: COPY_ID, status: 'approved' },
      offers: [{ id: 'o1' }],
      cartId: CART_ID,
      token: null,
    });
    expect(calls()).toEqual([
      'POST /api/v2/carts',
      'POST /api/v2/leads/:lead/copy',
      'PATCH /api/v2/leads/:copy',
      ...SETTLE,
      'GET /api/v2/offers',
    ]);
    expect(body(0)).toEqual(CART);
    expect(body(2)).toEqual({ cart_id: CART_ID });
    expect(steps).toEqual(['cart', 'copy', 'attach', 'validate', 'ping', 'wait', 'offers']);
  });

  it('uses an existing cart by id, and returns a decline', async () => {
    const { mock, run, calls } = setup();
    mock.enqueue(copied(), copy('pending'), copy('pending'), pinged(), task('succeeded'));
    mock.enqueue(copy('declined'));
    const result = await run({ leadId: LEAD_ID, cartId: CART_ID });
    expect(result).toMatchObject({ status: 'declined', cartId: CART_ID });
    expect(calls()).toEqual([
      'POST /api/v2/leads/:lead/copy',
      'PATCH /api/v2/leads/:copy',
      ...SETTLE,
    ]);
  });

  it('fails at copy, keeping the cart, when the lead is still pending', async () => {
    const { mock, run } = setup();
    mock.enqueue(cart(), json(403, { detail: 'Not allowed.', code: 'transition_not_allowed' }));
    const error = await failure(run({ leadId: LEAD_ID, cart: CART }));
    expect(error.flow).toBe('prequalifyCart');
    expect(error.step).toBe('copy');
    expect(error.cart?.id).toBe(CART_ID);
    expect(error.lead).toBeUndefined();
    expect(isAPIError(error.cause, 'transition_not_allowed')).toBe(true);
  });

  it('reports field errors from attaching the cart, with the copy and the cart', async () => {
    const { mock, run } = setup();
    mock.enqueue(
      cart(),
      copied(),
      json(400, { cart_id: [{ code: 'invalid', message: 'This cart is in use.' }] }),
    );
    const error = await failure(run({ leadId: LEAD_ID, cart: CART }));
    expect(error.step).toBe('attach');
    expect(error.lead?.id).toBe(COPY_ID);
    expect(error.cart?.id).toBe(CART_ID);
    expect(error.fieldErrors()).toEqual([
      { path: 'cart_id', code: 'invalid', message: 'This cart is in use.' },
    ]);
  });

  it('reports field errors from validating the copy', async () => {
    const { mock, run } = setup();
    mock.enqueue(
      copied(),
      copy('pending'),
      json(400, { personal: { dob: [{ code: 'required', message: 'Required.' }] } }),
    );
    const error = await failure(run({ leadId: LEAD_ID, cartId: CART_ID }));
    expect(error.step).toBe('validate');
    expect(error.lead?.id).toBe(COPY_ID);
    expect(error.fieldErrors().map((e) => e.path)).toEqual(['personal.dob']);
  });

  it('fails at copy without credentials', async () => {
    const { mock, run } = setup(null);
    mock.enqueue(cart(), json(401, { detail: 'Not authenticated.', code: 'not_authenticated' }));
    const error = await failure(run({ leadId: LEAD_ID, cart: CART }));
    expect(error.step).toBe('copy');
    expect(error.cause).toBeInstanceOf(AuthenticationError);
  });

  it('rejects bad input before sending anything', async () => {
    const { mock, run } = setup();
    await expect(run({ cartId: CART_ID } as unknown as CartPrequalifyInput)).rejects.toThrow(
      TypeError,
    );
    await expect(run({ leadId: LEAD_ID } as CartPrequalifyInput)).rejects.toThrow('{ cart }');
    expect(mock.requests).toHaveLength(0);
  });
});
