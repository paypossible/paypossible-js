/**
 * Receives the `statusChanged` webhook sent to a lead's `callback_url`.
 *
 * `handleStatusWebhook` uses web-standard Request/Response, so it drops into
 * Hono, Bun, Deno or a Next.js route handler. Below it, a few lines of
 * `node:http` run it without any framework:
 *
 *   npm run build
 *   PAYPOSSIBLE_TOKEN=... node examples/webhook-handler.ts      # listens on :3000
 *   node examples/webhook-handler.ts --self-test                 # no credentials needed
 *
 * Webhooks aren't signed, may repeat and may arrive out of order. So the
 * handler answers quickly and treats the webhook as a prompt: it fetches the
 * object with its own credentials and acts on that, never on the webhook body.
 */
import { createServer } from 'node:http';
import {
  InvalidWebhookError,
  PayPossible,
  parseStatusWebhook,
  type StatusWebhook,
} from '@paypossible/sdk';

export function createWebhookHandler(
  client: PayPossible,
  onError: (error: unknown) => void = console.error,
): (request: Request) => Promise<Response> {
  async function handleEvent(event: StatusWebhook): Promise<void> {
    const subject = await client.webhooks.retrieveSubject(event);
    switch (subject.type) {
      case 'lead':
        console.log(`lead ${subject.lead.id} is ${subject.lead.status}`);
        break;
      case 'loan':
        console.log(`loan ${subject.loan.id} is ${subject.loan.status}`);
        break;
      case 'order':
        console.log(`order ${subject.order.id} is ${subject.order.status}`);
        break;
    }
  }

  return async function handleStatusWebhook(request: Request): Promise<Response> {
    if (request.method !== 'POST') return new Response(null, { status: 405 });
    let event: StatusWebhook;
    try {
      event = parseStatusWebhook(await request.text());
    } catch (error) {
      if (error instanceof InvalidWebhookError) return new Response(null, { status: 400 });
      throw error;
    }
    // Answer within PayPossible's 5-second timeout; do the work afterwards.
    // In production, put `event` on a queue instead.
    handleEvent(event).catch(onError);
    return new Response(null, { status: 202 });
  };
}

/** Adapts a Request/Response handler to node:http. */
function serve(handler: (request: Request) => Promise<Response>, port: number) {
  return createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(chunk as Buffer);
    const request = new Request(`http://localhost${req.url ?? '/'}`, {
      method: req.method ?? 'GET',
      headers: req.headers as Record<string, string>,
      ...(req.method === 'POST' ? { body: Buffer.concat(chunks) } : {}),
    });
    const response = await handler(request);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  }).listen(port);
}

async function selfTest(): Promise<void> {
  // A stub fetch stands in for the API, so no credentials are needed.
  const stub: typeof fetch = async (input) =>
    Response.json({ id: String(input).split('/').pop(), status: 'approved' });
  const client = new PayPossible({ auth: { type: 'token', token: 'stub' }, fetch: stub });
  const server = serve(createWebhookHandler(client), 0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address() as { port: number };
  const post = (body: string) =>
    fetch(`http://localhost:${port}/`, { method: 'POST', body }).then((r) => r.status);

  const valid = await post('{"type":"lead","id":"0f1e2d3c","status":"approved"}');
  const invalid = await post('{"type":"cart"}');
  server.close();
  console.log(`valid: ${valid}, invalid: ${invalid}`);
  if (valid !== 202 || invalid !== 400) throw new Error('self-test failed');
}

if (process.argv.includes('--self-test')) {
  await selfTest();
} else {
  const token = process.env.PAYPOSSIBLE_TOKEN;
  if (token === undefined) {
    console.error('Set PAYPOSSIBLE_TOKEN, or run with --self-test.');
    process.exit(1);
  }
  const client = new PayPossible({
    auth: { type: 'token', token },
    baseUrl: process.env.PAYPOSSIBLE_BASE_URL ?? PayPossible.STAGING_URL,
  });
  serve(createWebhookHandler(client), 3000);
  console.log('Listening for webhooks on http://localhost:3000');
}
