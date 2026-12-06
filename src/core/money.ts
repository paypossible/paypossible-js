import type { Money } from '../generated/schemas.ts';

const DECIMAL_INPUT = /^-?\d+(\.\d{1,2})?$/;
const MONEY_AMOUNT = /^-?\d+\.\d{2}$/;

/**
 * Builds a `Money` value, `{ amount: '125.50', currency: 'USD' }`.
 *
 * Prefer strings: `money('125.5')`. Numbers are accepted when they hold at
 * most 2 decimal places exactly; anything more precise throws a `RangeError`
 * rather than being rounded, since silently rounding money hides bugs.
 */
export function money(value: number | string): Money {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new TypeError(`money(): expected a finite number, got ${value}`);
    }
    if (Math.round(value * 100) / 100 !== value) {
      throw new RangeError(`money(): ${value} has more than 2 decimal places`);
    }
    return { amount: value.toFixed(2), currency: 'USD' };
  }
  if (typeof value !== 'string') {
    throw new TypeError(`money(): expected a number or decimal string, got ${typeof value}`);
  }
  if (/^-?\d+\.\d{3,}$/.test(value)) {
    throw new RangeError(`money(): "${value}" has more than 2 decimal places`);
  }
  if (!DECIMAL_INPUT.test(value)) {
    throw new TypeError(`money(): "${value}" is not a decimal string like "125.50"`);
  }
  const [whole, fraction = ''] = value.split('.');
  return { amount: `${whole}.${fraction.padEnd(2, '0')}`, currency: 'USD' };
}

/** Whether a value is a `Money` object as the API returns it. */
export function isMoney(value: unknown): value is Money {
  if (typeof value !== 'object' || value === null) return false;
  const { amount, currency } = value as Record<string, unknown>;
  return typeof amount === 'string' && MONEY_AMOUNT.test(amount) && currency === 'USD';
}
