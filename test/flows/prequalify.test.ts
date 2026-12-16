import { describe, expect, it } from 'vitest';
import { PayPossibleError, PermissionDeniedError, ValidationError } from '../../src/core/errors.ts';
import { PrequalificationError } from '../../src/flows/prequalify.ts';
import type { LeadDetail } from '../../src/generated/schemas.ts';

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
