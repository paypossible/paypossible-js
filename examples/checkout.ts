/**
 * Checkout for a customer prequalified earlier: prequalify their cart, then
 * accept the first offer and send them to the lender's approval page.
 *
 *   npm run build
 *   PAYPOSSIBLE_TOKEN=... PAYPOSSIBLE_LEAD_ID=... node examples/checkout.ts
 *
 * PAYPOSSIBLE_LEAD_ID is an earlier lead that is approved or declined.
 * Talks to staging unless PAYPOSSIBLE_BASE_URL is set. It creates a cart, a
 * lead, an application and an order.
 */
import { FlowError, PayPossible } from '@paypossible/sdk';

const token = process.env.PAYPOSSIBLE_TOKEN;
const leadId = process.env.PAYPOSSIBLE_LEAD_ID;
if (token === undefined || leadId === undefined) {
  console.error('Set PAYPOSSIBLE_TOKEN and PAYPOSSIBLE_LEAD_ID.');
  process.exit(1);
}

const client = new PayPossible({
  auth: { type: 'token', token },
  baseUrl: process.env.PAYPOSSIBLE_BASE_URL ?? PayPossible.STAGING_URL,
});
const log = (step: string) => console.log(`  ${step}`);

try {
  // 1. Prequalify the cart. The lead's amount becomes the cart's total.
  const prequalified = await client.flows.prequalifyCart(
    {
      leadId,
      cart: {
        tax: '99.00',
        shipping: '50.00',
        items: [{ description: 'Sofa', quantity: 1, price: '1200.00' }],
      },
    },
    { onStep: log },
  );
  if (prequalified.status === 'declined' || prequalified.offers[0] === undefined) {
    console.log(`Cart ${prequalified.cartId}: no offers.`);
    process.exit(0);
  }

  // 2. Accept the first offer. The cart becomes the order.
  const offer = prequalified.offers[0];
  console.log(`Accepting ${offer.originator.name}'s offer ${offer.id}.`);
  const accepted = await client.flows.acceptOffer({ offerId: offer.id }, { onStep: log });
  switch (accepted.status) {
    case 'submitted':
      console.log(`Order ${accepted.order.id} is ${accepted.order.status}.`);
      console.log(`Send the customer to ${accepted.approvalUrl ?? accepted.order.order_url}`);
      break;
    case 'declined':
      console.log(`The lender declined (offer ${accepted.offer.status}).`);
      break;
    case 'action_required':
      console.log(`The customer must act first: ${accepted.reason} ${accepted.url ?? ''}`);
      break;
  }
} catch (error) {
  if (!(error instanceof FlowError)) throw error;
  console.error(error.message);
  // Branch on codes, never on messages.
  for (const { path, code } of error.fieldErrors()) console.error(`  ${path}: ${code}`);
  if (error.order !== undefined) console.error(`Order ${error.order.id}: ${error.order.order_url}`);
  process.exit(1);
}
