import { describe, expect, it } from 'vitest';
import { isMoney, money } from '../../src/core/money.ts';

describe('money', () => {
  it.each([
    ['125.5', '125.50'],
    ['125', '125.00'],
    ['0.05', '0.05'],
    ['-3.25', '-3.25'],
    [100, '100.00'],
    [-3.25, '-3.25'],
    [19.99, '19.99'],
  ] as const)('money(%j) has amount %s', (input, amount) => {
    expect(money(input)).toEqual({ amount, currency: 'USD' });
  });

  it('refuses to round values with more than 2 decimal places', () => {
    expect(() => money(0.1 + 0.2)).toThrow(RangeError);
    expect(() => money('1.005')).toThrow(RangeError);
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, 'abc', '1e3', '', '1.', '.5'])(
    'rejects %j',
    (input) => {
      expect(() => money(input)).toThrow(TypeError);
    },
  );
});

describe('isMoney', () => {
  it('accepts the API format only', () => {
    expect(isMoney({ amount: '125.50', currency: 'USD' })).toBe(true);
    expect(isMoney({ amount: '125.5', currency: 'USD' })).toBe(false);
    expect(isMoney({ amount: '125.50', currency: 'EUR' })).toBe(false);
    expect(isMoney('125.50')).toBe(false);
    expect(isMoney(null)).toBe(false);
  });
});
