/**
 * A business applies for financing on a customer's behalf, asks lenders for
 * offers, waits for them, and lists them.
 *
 *   npm run build
 *   PAYPOSSIBLE_TOKEN=... PAYPOSSIBLE_MERCHANT_CODE=... node examples/apply-for-financing.ts
 *
 * Talks to staging unless PAYPOSSIBLE_BASE_URL is set. It creates a lead.
 */
import { PayPossible, ValidationError } from '@paypossible/sdk';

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
  // 1. Apply. Every section is created, empty when not sent.
  const lead = await client.leads.create({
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
  });
  console.log(`Lead ${lead.id} is ${lead.status}.`);

  // 2. Ask lenders for offers. The response shows the lead as it was before
  //    (still pending); the work happens in the background.
  const pinged = await client.leads.ping(lead.id);

  // 3. Wait for the background task, then read the outcome from the lead itself.
  const task = await client.tasks.wait(pinged.task_id, {
    onProgress: (t) => console.log(`  task ${t.state}`),
  });
  const updated = await client.leads.get(lead.id);
  console.log(`Task ${task?.state ?? 'not queued'}; lead is now ${updated.status}.`);

  // 4. List the offers, across all pages.
  for await (const offer of client.offers.list({ lead: [lead.id] })) {
    console.log(`  offer ${offer.id}: ${offer.status}`);
  }
} catch (error) {
  if (error instanceof ValidationError) {
    // Branch on codes, never on messages.
    for (const { path, code, message } of error.fieldErrors()) {
      console.error(`  ${path}: ${code} (${message})`);
    }
    process.exit(1);
  }
  throw error;
}
