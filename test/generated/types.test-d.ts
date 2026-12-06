/**
 * Compile-time checks on the generated types. Enforced by `npm run typecheck`.
 */
import { expectTypeOf } from 'vitest';
import type {
  ErrorCodesOf,
  LeadCreate,
  MerchantSearchResult,
  Money,
  OfferDetail,
  SDKCallbackInput,
  ValidationErrors,
} from '../../src/index.ts';

// The recursive ValidationErrors accepts nested objects, per-item lists with `{}`
// placeholders, non_field_errors at any level, and an input field named `code`.
const nested = {
  personal: { ssn: [{ code: 'required', message: 'This field is required.' }] },
  items: [{}, { price: [{ code: 'invalid', message: 'A valid number is required.' }] }],
  code: [{ code: 'otp_invalid', message: 'Invalid code.' }],
  non_field_errors: [{ code: 'need_one_of', message: 'An email or phone is required.' }],
} satisfies ValidationErrors;
expectTypeOf(nested).toExtend<ValidationErrors>();

// Fields with a default stay optional in request bodies.
expectTypeOf<Pick<LeadCreate, 'agree'>>().toEqualTypeOf<{ agree?: boolean }>();

// SDKCallbackInput.token must be sent, even when null.
expectTypeOf<SDKCallbackInput['token']>().toEqualTypeOf<string | null>();
expectTypeOf<{ data: null; status: null }>().not.toExtend<SDKCallbackInput>();

expectTypeOf<Money['currency']>().toEqualTypeOf<'USD'>();

expectTypeOf<'account_locked'>().toExtend<ErrorCodesOf<'createToken'>>();
expectTypeOf<'method_not_allowed'>().toExtend<ErrorCodesOf<'createToken'>>();
expectTypeOf<'not_found'>().not.toExtend<ErrorCodesOf<'createToken'>>();

// Free-form objects keep their keys readable rather than becoming Record<string, never>.
expectTypeOf<OfferDetail['apply_fields']>().toEqualTypeOf<Record<string, unknown>>();
expectTypeOf<MerchantSearchResult['ping_fields']>().toEqualTypeOf<Record<string, unknown>>();
