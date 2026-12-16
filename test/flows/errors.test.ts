import { describe, expect, it } from 'vitest';
import { PayPossibleError, PermissionDeniedError, ValidationError } from '../../src/core/errors.ts';
import { FlowError } from '../../src/flows/errors.ts';
import type { LeadDetail, OrderDetail } from '../../src/generated/schemas.ts';
import { LEAD_ID, ORDER_ID } from '../helpers/flows.ts';

function validationError(): ValidationError {
  return new ValidationError({
    operationId: 'validateLead',
    status: 400,
    headers: new Headers(),
    body: { personal: { ssn: [{ code: 'required', message: 'This field is required.' }] } },
  });
}

describe('FlowError', () => {
  it('names the flow, step and cause, and keeps the records', () => {
    const lead = { id: LEAD_ID, status: 'pending' } as LeadDetail;
    const order = { id: ORDER_ID, status: 'sent' } as OrderDetail;
    const cause = validationError();
    const error = new FlowError({
      flow: 'prequalify',
      step: 'validate',
      records: { lead, order },
      token: null,
      cause,
    });
    expect(error.message).toBe(
      'prequalify failed at validate: validateLead failed: 400 invalid input (personal.ssn: required)',
    );
    expect(error.name).toBe('FlowError');
    expect(error.flow).toBe('prequalify');
    expect(error.step).toBe('validate');
    expect(error.lead).toBe(lead);
    expect(error.order).toBe(order);
    expect(error.offer).toBeUndefined();
    expect(error.cause).toBe(cause);
    expect(PayPossibleError.is(error)).toBe(true);
  });

  it('exposes the field errors of a ValidationError cause', () => {
    const error = new FlowError({
      flow: 'acceptOffer',
      step: 'apply',
      records: {},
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
      operationId: 'approveOrder',
      status: 403,
      headers: new Headers(),
      body: { detail: 'Not allowed.', code: 'permission_denied' },
    });
    const error = new FlowError({
      flow: 'acceptOffer',
      step: 'approve',
      records: {},
      token: null,
      cause,
    });
    expect(error.validationError).toBeUndefined();
    expect(error.fieldErrors()).toEqual([]);
  });

  it('uses the reason when there is no cause', () => {
    const error = new FlowError({
      flow: 'prequalify',
      step: 'wait',
      records: {},
      token: null,
      reason: 'the background task failed',
    });
    expect(error.message).toBe('prequalify failed at wait: the background task failed');
    expect(error.cause).toBeUndefined();
  });

  it('never echoes the message of an error from outside the SDK', () => {
    const error = new FlowError({
      flow: 'prequalify',
      step: 'wait',
      records: {},
      token: null,
      cause: new Error('ann@example.com'),
    });
    expect(error.message).toBe('prequalify failed at wait: Error');
  });
});
