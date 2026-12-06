/** Compile-time checks for pagination and webhooks. Enforced by `npm run typecheck`. */
import { expectTypeOf } from 'vitest';
import type { HttpClient } from '../../src/core/http.ts';
import { listPage } from '../../src/core/pagination.ts';
import type {
  ItemOf,
  Lead,
  ListOperationId,
  Page,
  PagePromise,
  StatusWebhook,
} from '../../src/index.ts';

expectTypeOf<ItemOf<'listLeads'>>().toEqualTypeOf<Lead>();
expectTypeOf<'listLeads'>().toExtend<ListOperationId>();
expectTypeOf<'getLead'>().not.toExtend<ListOperationId>();
expectTypeOf<'listTimezones'>().not.toExtend<ListOperationId>();

declare const http: HttpClient;
expectTypeOf(listPage(http, 'listLeads')).toEqualTypeOf<PagePromise<Lead>>();
// @ts-expect-error getLead is not a list operation.
listPage(http, 'getLead');

declare const leads: PagePromise<Lead>;
expectTypeOf(leads).resolves.toEqualTypeOf<Page<Lead>>();
async function iterate() {
  for await (const lead of leads) expectTypeOf(lead).toEqualTypeOf<Lead>();
}
void iterate;

declare const event: StatusWebhook;
if (event.type === 'order') expectTypeOf(event.reference_id).toEqualTypeOf<string | null>();
else expectTypeOf(event).not.toHaveProperty('reference_id');
