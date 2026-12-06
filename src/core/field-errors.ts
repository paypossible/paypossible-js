import type { FieldError, FieldErrorCode, ValidationErrors } from '../generated/schemas.ts';

/** One field error with the dotted path of the input it concerns. */
export interface FlatFieldError {
  /** E.g. `personal.ssn`, `items.2.price`, `non_field_errors`. */
  path: string;
  /** Stable code; branch on this. Unknown codes may appear: treat them like `invalid`. */
  code: FieldErrorCode | (string & {});
  /** For people; may change. */
  message: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * A `FieldError` has a string `code` and a string `message`. Checking both
 * matters: a nested object can have an input field literally named `code`,
 * whose value is then an array of errors.
 */
export function isFieldError(value: unknown): value is FieldError {
  return isRecord(value) && typeof value.code === 'string' && typeof value.message === 'string';
}

function walk(node: Record<string, unknown>, prefix: string, out: FlatFieldError[]): void {
  for (const [key, value] of Object.entries(node)) {
    const path = prefix === '' ? key : `${prefix}.${key}`;
    if (Array.isArray(value)) {
      value.forEach((entry: unknown, index) => {
        if (isFieldError(entry)) {
          out.push({ path, code: entry.code, message: entry.message });
        } else if (isRecord(entry)) {
          walk(entry, `${path}.${index}`, out);
        }
      });
    } else if (isRecord(value)) {
      walk(value, path, out);
    }
    // Anything else is a shape this SDK doesn't know yet; the API is additive.
  }
}

/**
 * Flattens the API's nested field errors into a list, in document order.
 * Lists of inputs are indexed (`items.2.price`); `{}` entries, for items without
 * errors, contribute nothing.
 */
export function flattenFieldErrors(errors: ValidationErrors): FlatFieldError[] {
  const out: FlatFieldError[] = [];
  walk(errors as Record<string, unknown>, '', out);
  return out;
}
