/**
 * A business prequalifies a customer in one call: create the lead, validate
 * it, ask lenders for offers, wait, and list the offers or report the decline.
 *
 *   npm run build
 *   PAYPOSSIBLE_TOKEN=... PAYPOSSIBLE_MERCHANT_CODE=... node examples/prequalify.ts
 *
 * Talks to staging unless PAYPOSSIBLE_BASE_URL is set. It creates a lead.
 */
import { PayPossible, PrequalificationError } from '@paypossible/sdk';

const token = process.env.PAYPOSSIBLE_TOKEN;
const merchantCode = process.env.PAYPOSSIBLE_MERCHANT_CODE;
if (token === undefined || merchantCode === undefined) {
  console.error('Set PAYPOSSIBLE_TOKEN and PAYPOSSIBLE_MERCHANT_CODE.');
  process.exit(1);
}

const client = new PayPossible({
  auth: { type: 'token', token },
  baseUrl: process.env.PAYPOSSIBLE_BASE_URL ?? PayPossible.STAGING_URL,
});

try {
  const result = await client.flows.prequalify(
    {
      lead: {
        merchant_code: merchantCode,
        amount: '2500',
        purpose: 'large_purchases',
        agree: true,
        personal: {
          first_name: 'Ann',
          last_name: 'Example',
          email: `ann+${Date.now()}@example.com`,
          phone: '+15125550123',
        },
      },
    },
    { onStep: (step, lead) => console.log(`${step}${lead ? ` (lead ${lead.status})` : ''}`) },
  );

  if (result.status === 'approved') {
    console.log(`Lead ${result.lead.id} approved with ${result.offers.length} offer(s):`);
    for (const offer of result.offers) {
      console.log(
        `  ${offer.originator.name}: ${offer.display.amount ?? '?'} at ${offer.display.apr ?? '?'}`,
      );
    }
  } else {
    console.log(`Lead ${result.lead.id} was declined.`);
  }
} catch (error) {
  if (!(error instanceof PrequalificationError)) throw error;
  console.error(error.message);
  // Branch on codes, never on messages.
  for (const { path, code } of error.fieldErrors()) console.error(`  ${path}: ${code}`);
  if (error.lead !== undefined) {
    console.error(`Fix lead ${error.lead.id}, then resume it with { leadId }.`);
  }
  process.exit(1);
}
