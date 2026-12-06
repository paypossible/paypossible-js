import { describe, expect, it } from 'vitest';
import { flattenFieldErrors, isFieldError } from '../../src/core/field-errors.ts';
import type { ValidationErrors } from '../../src/index.ts';

const required = { code: 'required', message: 'This field is required.' } as const;

describe('flattenFieldErrors', () => {
  it('flattens the example from the API description', () => {
    const errors: ValidationErrors = {
      personal: { ssn: [required] },
      non_field_errors: [{ code: 'need_one_of', message: 'An email or phone is required.' }],
    };
    expect(flattenFieldErrors(errors)).toEqual([
      { path: 'personal.ssn', ...required },
      { path: 'non_field_errors', code: 'need_one_of', message: 'An email or phone is required.' },
    ]);
  });

  it('indexes list items and skips {} placeholders', () => {
    const errors: ValidationErrors = {
      items: [{}, {}, { price: [{ code: 'invalid', message: 'A valid number is required.' }] }],
    };
    expect(flattenFieldErrors(errors)).toEqual([
      { path: 'items.2.price', code: 'invalid', message: 'A valid number is required.' },
    ]);
  });

  it('finds non_field_errors nested inside list items', () => {
    const errors: ValidationErrors = {
      items: [{ non_field_errors: [{ code: 'unknown_item', message: 'Unknown item.' }] }],
    };
    expect(flattenFieldErrors(errors)).toEqual([
      { path: 'items.0.non_field_errors', code: 'unknown_item', message: 'Unknown item.' },
    ]);
  });

  it('treats a field named "code" as a field, not as an error', () => {
    const errors: ValidationErrors = {
      code: [{ code: 'otp_invalid', message: 'Invalid code.' }],
      merchant: { code: [required] },
    };
    expect(flattenFieldErrors(errors)).toEqual([
      { path: 'code', code: 'otp_invalid', message: 'Invalid code.' },
      { path: 'merchant.code', ...required },
    ]);
  });

  it('keeps several errors for one field, in order', () => {
    const errors: ValidationErrors = {
      password: [
        { code: 'password_too_short', message: 'Too short.' },
        { code: 'password_too_common', message: 'Too common.' },
      ],
    };
    expect(flattenFieldErrors(errors).map((e) => e.code)).toEqual([
      'password_too_short',
      'password_too_common',
    ]);
  });

  it('ignores shapes it does not recognise', () => {
    const errors = { weird: 'text', also: [42, 'x', null] } as unknown as ValidationErrors;
    expect(flattenFieldErrors(errors)).toEqual([]);
  });
});

describe('isFieldError', () => {
  it('needs both a string code and a string message', () => {
    expect(isFieldError(required)).toBe(true);
    expect(isFieldError({ code: [required] })).toBe(false);
    expect(isFieldError({ code: 'invalid' })).toBe(false);
    expect(isFieldError(null)).toBe(false);
  });
});
