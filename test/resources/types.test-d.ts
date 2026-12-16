/** Compile-time checks on the public client. Enforced by `npm run typecheck`. */
import { expectTypeOf } from 'vitest';
import type {
  AcceptOfferInput,
  CartPrequalificationResult,
  CartPrequalifyInput,
  Lead,
  LeadCreate,
  LeadDetail,
  ListLeadsParams,
  LoanOrder,
  Offer,
  OfferAcceptanceResult,
  OrderDetail,
  OrderDetailWithTask,
  PagePromise,
  PayPossible,
  PrequalificationResult,
  PrequalifyInput,
  RequestBody,
  StatusWebhook,
  Task,
  WebhookSubject,
} from '../../src/index.ts';

declare const client: PayPossible;

expectTypeOf(client.leads.create).parameter(0).toEqualTypeOf<RequestBody<'createLead'>>();
expectTypeOf(client.leads.create).returns.resolves.toEqualTypeOf<LeadDetail>();
expectTypeOf(client.leads.list()).toEqualTypeOf<PagePromise<Lead>>();
expectTypeOf(client.loans.createOrder).returns.resolves.toEqualTypeOf<LoanOrder>();
expectTypeOf<LoanOrder>().toEqualTypeOf<{ order: OrderDetail; created: boolean }>();
expectTypeOf(client.offers.sdkAuth).returns.resolves.toBeVoid();
expectTypeOf(client.orders.delete).returns.resolves.toBeVoid();
expectTypeOf(client.orders.approve('')).resolves.toEqualTypeOf<OrderDetailWithTask>();
expectTypeOf(client.offers.getSdkParams).returns.resolves.toEqualTypeOf<Record<
  string,
  unknown
> | null>();
expectTypeOf(client.tasks.wait).returns.resolves.toEqualTypeOf<Task | null>();
expectTypeOf(client.webhooks.retrieveSubject).parameter(0).toEqualTypeOf<StatusWebhook>();
expectTypeOf(client.webhooks.retrieveSubject).returns.resolves.toEqualTypeOf<WebhookSubject>();
expectTypeOf(client.withAuth(null)).toEqualTypeOf<PayPossible>();

expectTypeOf<Date>().toExtend<ListLeadsParams['date_created__gte']>();

expectTypeOf(client.flows.prequalify).parameter(0).toEqualTypeOf<PrequalifyInput>();
expectTypeOf<PrequalifyInput>().toEqualTypeOf<{ lead: LeadCreate } | { leadId: string }>();
expectTypeOf(client.flows.prequalify).returns.resolves.toEqualTypeOf<PrequalificationResult>();
expectTypeOf<PrequalificationResult['status']>().toEqualTypeOf<'approved' | 'declined'>();
expectTypeOf<Extract<PrequalificationResult, { status: 'approved' }>['offers']>().toEqualTypeOf<
  Offer[]
>();
expectTypeOf<Extract<PrequalificationResult, { status: 'declined' }>>().not.toHaveProperty(
  'offers',
);
expectTypeOf(client.flows.prequalifyCart).parameter(0).toEqualTypeOf<CartPrequalifyInput>();
expectTypeOf(
  client.flows.prequalifyCart,
).returns.resolves.toEqualTypeOf<CartPrequalificationResult>();
expectTypeOf<CartPrequalificationResult['cartId']>().toEqualTypeOf<string>();
expectTypeOf(client.flows.acceptOffer).parameter(0).toEqualTypeOf<AcceptOfferInput>();
expectTypeOf(client.flows.acceptOffer).returns.resolves.toEqualTypeOf<OfferAcceptanceResult>();
expectTypeOf<OfferAcceptanceResult['status']>().toEqualTypeOf<
  'submitted' | 'declined' | 'action_required'
>();
expectTypeOf<
  Extract<OfferAcceptanceResult, { status: 'submitted' }>['approvalUrl']
>().toEqualTypeOf<string | null>();

async function misuse() {
  // @ts-expect-error a lead needs a personal section.
  await client.leads.create({});
  // @ts-expect-error the id is required.
  await client.leads.get();
  // @ts-expect-error status filters take LeadStatus values.
  client.leads.list({ status: ['not-a-status'] });
  // @ts-expect-error SDK callbacks must send token, even as null.
  await client.offers.sdkCallback('', { data: null, status: null });
  // @ts-expect-error prequalify needs a lead or a leadId.
  await client.flows.prequalify({});
  // @ts-expect-error a cart prequalification needs a cart or a cartId.
  await client.flows.prequalifyCart({ leadId: '' });
  // @ts-expect-error acceptOffer needs the offer's id.
  await client.flows.acceptOffer({});
}
void misuse;
