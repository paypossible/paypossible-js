/** Compile-time checks on the per-operation types. Enforced by `npm run typecheck`. */
import { expectTypeOf } from 'vitest';
import type {
  LeadCreate,
  OrderDetail,
  PathParams,
  QueryParams,
  RequestBody,
  SuccessBody,
} from '../../src/index.ts';

expectTypeOf<RequestBody<'createLead'>>().toEqualTypeOf<LeadCreate>();
expectTypeOf<RequestBody<'pingLead'>>().toBeNever();

expectTypeOf<SuccessBody<'createLoanOrder'>>().toEqualTypeOf<OrderDetail>();
expectTypeOf<SuccessBody<'sdkAuthOffer'>>().toEqualTypeOf<undefined>();
expectTypeOf<SuccessBody<'deleteOrder'>>().toEqualTypeOf<undefined>();

expectTypeOf<PathParams<'getEmail'>>().toEqualTypeOf<{ email: string }>();
expectTypeOf<PathParams<'listLeads'>>().toBeNever();

type LeadFilters = QueryParams<'listLeads'>;
expectTypeOf<Date>().toExtend<LeadFilters['date_created__gte']>();
expectTypeOf<Date>().not.toExtend<LeadFilters['cursor']>();
expectTypeOf<QueryParams<'getLead'>>().toBeNever();
