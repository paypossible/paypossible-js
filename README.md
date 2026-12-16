# @paypossible/sdk

The official TypeScript client for the [PayPossible](https://www.paypossible.com) v2 API.

- **Covers the whole API.** All 90 operations, typed from the OpenAPI spec, with editor docs for every field.
- **No dependencies.** Built on `fetch`, so it runs in Node, modern browsers and edge runtimes. Ships ESM and CommonJS.
- **Handles the details for you.** Pagination, JWT refresh, retries, typed errors, background tasks and webhooks.

```ts
import { PayPossible } from '@paypossible/sdk';

const client = new PayPossible({ auth: { type: 'token', token: process.env.PAYPOSSIBLE_TOKEN! } });

const lead = await client.leads.get('0f1e2d3c-4b5a-4968-8776-655443322110');
for await (const order of client.orders.list({ status: ['approved'] })) {
  console.log(order.id, order.status);
}
```

## Install

```sh
npm install @paypossible/sdk
```

It requires Node 22 or later, or any runtime with `fetch` and `AbortSignal.any` (current browsers, Deno, Bun, Cloudflare Workers).

## Authentication

Pass one of two kinds of credential as `auth`:

| Kind                       | Sent as                  | Use                                                                             |
| -------------------------- | ------------------------ | ------------------------------------------------------------------------------- |
| `{ type: 'token', token }` | `Authorization: Token …` | Server-side integrations. Tokens don't expire. **Never ship one to a browser.** |
| `{ type: 'jwt', token }`   | `Authorization: JWT …`   | A user's session, from a login. JWTs last one hour.                             |

Leave `auth` out for anonymous calls, such as application forms and the public catalog. Public endpoints (`products`, `categories`, `merchants.search`, `merchants.asLowAs` and `tokens.*`) never receive credentials, even when the client has them. Neither do the one-time passcode endpoints, which reject any request that carries credentials.

### Logging in

```ts
const anonymous = new PayPossible();

// With a username (or email address) and password:
const { token } = await anonymous.tokens.create({ username: 'ann@example.com', password });
const client = anonymous.withAuth({ type: 'jwt', token });

// Or without a password, by one-time passcode:
const otp = await anonymous.otp.create({ email: 'ann@example.com' });
const { token: jwt } = await anonymous.otp.verify(otp.id, { code: '123456' });
```

`withAuth()` returns a new client with the same options and different credentials, so the original is left unchanged.

### Keeping a JWT fresh

JWTs last an hour and can be refreshed for seven days after login. With `autoRefresh`, the client refreshes the token shortly before it expires (5 minutes by default). Concurrent requests share one refresh.

```ts
const client = new PayPossible({
  auth: {
    type: 'jwt',
    token: savedToken,
    autoRefresh: true, // or { leewaySeconds: 600 }
    onTokenRefreshed: async (token) => saveToken(token),
  },
});
```

If a refresh fails, a token that hasn't expired yet keeps working. Once it has expired, requests throw `JwtRefreshError`: log in again. If you manage the token yourself, pass a function instead, as `token: () => getToken()`, and leave `autoRefresh` off.

## Pagination

List methods return a `PagePromise`, which works three ways:

```ts
// Await it for the first page.
const page = await client.leads.list({ status: ['pending'], count: true, page_size: 100 });
page.results; // Lead[]
page.count; // matching leads, counted up to 10,000 (only on the first page, with count: true)
page.countCapped; // true when there are more than 10,000
if (page.hasNextPage()) await page.nextPage();

// Iterate it for every item, fetching pages as needed.
for await (const lead of client.leads.list({ date_created__gte: new Date('2026-01-01') })) {
  // ...
}

// Or go page by page.
for await (const page of client.leads.list().pages()) {
  // ...
}
```

Filters that take several values repeat (`status: ['sent', 'approved']`). Date ranges use `<field>__gte` and `<field>__lt`, and accept a `Date` or an ISO string. A page cursor belongs to its `ordering`, so changing the ordering starts again from the first page.

## Errors

Every error the SDK throws extends `PayPossibleError`. When the API answers with an error, the error is an `APIError` with `status`, `code`, `detail`, `headers` and `body`. **Branch on `code`**, which is stable, and never on `detail` or `message`, which are for people.

| Class                             | Status | Common `code`s                                                                       |
| --------------------------------- | ------ | ------------------------------------------------------------------------------------ |
| `ValidationError`                 | 400    | none: the problems are per field (see below)                                         |
| `BadRequestError`                 | 400    | `parse_error`, `loan_declined`, `loan_locked`                                        |
| `AuthenticationError`             | 401    | `not_authenticated`, `authentication_failed`                                         |
| `PermissionDeniedError`           | 403    | `transition_not_allowed`, `permission_denied`, `account_locked`, `token_blacklisted` |
| `NotFoundError`                   | 404    | `not_found`, `as_low_as_unavailable`                                                 |
| `MethodNotAllowedError`           | 405    | `method_not_allowed` (see `.allow`)                                                  |
| `UnsupportedMediaTypeError`       | 415    | `unsupported_media_type`                                                             |
| `RateLimitError`                  | 429    | `throttled` (see `.retryAfter`)                                                      |
| `InternalServerError`             | 5xx    | `server_error`                                                                       |
| `ConnectionError`, `TimeoutError` | none   | no response arrived                                                                  |

```ts
import { isAPIError, ValidationError } from '@paypossible/sdk';

try {
  await client.leads.ping(leadId);
} catch (error) {
  if (isAPIError(error, 'transition_not_allowed')) {
    // The lead isn't pending any more.
  } else if (error instanceof ValidationError) {
    for (const { path, code } of error.fieldErrors()) {
      console.log(path, code); // e.g. "personal.ssn" "required", "items.2.price" "invalid"
    }
    if (error.hasCode('email_taken', 'personal.email')) {
      // ...
    }
  } else {
    throw error;
  }
}
```

Records you can't see are reported as `not_found`, exactly as if they didn't exist. New codes may be added over time; treat an unknown field error code like `invalid`. If your app may load two copies of the SDK (for example its ESM and CommonJS builds), use `PayPossibleError.is(error)` rather than `instanceof`.

Error messages name the operation, status and code. They never include URLs, headers or request bodies, which can hold tokens and personal data.

## Requests

Every method takes an optional last argument:

```ts
const controller = new AbortController();
await client.leads.get(id, {
  signal: controller.signal, // cancel; rejects with the signal's reason
  timeout: 10_000, // per attempt, in ms (default 60,000)
  maxRetries: 0, // override the client's retries for this call
  headers: { 'X-Request-Source': 'checkout' },
});
```

**Retries** (2 by default). Rate-limited requests (429) are retried on any method after the `Retry-After` delay, unless that is over a minute. Server errors and network failures are retried only on `GET`, `PUT` and `DELETE`. `POST` and `PATCH` are never retried after those, because creating a lead or an order twice is worse than reporting the error.

## Updating records

- **`update`** (PATCH) changes only the fields you send. Send `null` to clear a field.
- **`replace`** (PUT) replaces the record: omitted fields are reset (a lead's `agree` becomes `false`).
- For carts and orders, `items` is the **complete** list when you send it. Items are matched by `id`; items without an `id` are added, and items you leave out are removed.

```ts
await client.leads.update(leadId, { callback_url: null, agree: true });
```

## Money

Money comes back as `{ amount: '125.50', currency: 'USD' }`, with the amount as a decimal string. Inputs also accept a number or a decimal string. Prefer strings: floating-point numbers can't hold every cent exactly.

```ts
import { money } from '@paypossible/sdk';

money('125.5'); // { amount: '125.50', currency: 'USD' }
money(0.1 + 0.2); // throws RangeError rather than rounding
```

## Flows

`client.flows` runs common multi-step sequences for you: prequalifying an applicant, prequalifying a cart at checkout, and accepting an offer. Each one returns the outcomes you branch on. Anything else throws a `FlowError`, which says which `flow` and `step` failed, keeps the original error as `cause`, and holds every record read so far (`lead`, `cart`, `offer`, `loan`, `order`, `task`), so you can resume instead of starting again.

Run flows on your server with your API token (`{ type: 'token' }`, see [Authentication](#authentication)), never in a browser.

```ts
import { FlowError, PayPossible } from '@paypossible/sdk';

const client = new PayPossible({
  auth: { type: 'token', token: process.env.PAYPOSSIBLE_TOKEN! },
});

try {
  const result = await client.flows.prequalify({ lead: application });
  // ...
} catch (error) {
  if (error instanceof FlowError && error.validationError) {
    for (const { path, code } of error.fieldErrors()) showFieldError(path, code);
  } else {
    throw error;
  }
}
```

Every flow takes the same options:

- `onStep(step, records)` is called as each step starts.
- `timeout` (default 2 minutes) limits each wait for a lender, and `interval` (default 3 s) sets how often it polls.
- `signal` cancels the flow, which then throws a `FlowError` whose `cause` is the signal's reason, so you keep the records.
- `requestOptions` applies to every request.

### Prequalification

`prequalify` creates a lead, validates it, asks the merchant's lenders for offers, waits for the outcome, and lists the offers if approved. It returns `{ status: 'approved', lead, offers }` (every offer, across all pages) or `{ status: 'declined', lead }`. Its steps are `create`, `load`, `validate`, `ping`, `wait` and `offers`.

```ts
import { PayPossible } from '@paypossible/sdk';

const client = new PayPossible({
  auth: { type: 'token', token: process.env.PAYPOSSIBLE_TOKEN! },
});

const result = await client.flows.prequalify({ lead: application });
if (result.status === 'approved') showOffers(result.offers);
else showDecline(result.lead);
```

- **Resuming.** `{ leadId }` picks up an existing lead from wherever it is. A `pending` lead is validated and pinged, a `processing` lead is waited on, and an `approved` or `declined` lead is returned at once. After field errors, fix the lead with `leads.update` and resume with `{ leadId: error.lead.id }` instead of creating another lead.
- **Waiting.** It waits on the ping's task and then on the lead itself, because a task can finish while the lead is still `processing`.

### Cart prequalification

At checkout, `prequalifyCart` prequalifies a cart for an applicant who has been prequalified before. It creates the cart (or uses `cartId`), copies their earlier lead, attaches the cart (the lead's amount becomes the cart's total), and then validates, pings and waits as `prequalify` does. It returns the same outcomes, plus `cartId`. Its steps are `cart`, `copy`, `attach`, `validate`, `ping`, `wait` and `offers`.

```ts
import { PayPossible } from '@paypossible/sdk';

const client = new PayPossible({
  auth: { type: 'token', token: process.env.PAYPOSSIBLE_TOKEN! },
});

const result = await client.flows.prequalifyCart({
  leadId: earlierLeadId,
  cart: { tax: '8.25', items: [{ description: 'Sofa', quantity: 1, price: '1200.00' }] },
});
```

- The earlier lead must be approved or declined. A pending lead can't be copied (403 `transition_not_allowed` at `copy`), so attach the cart to it with `leads.update` and use `prequalify({ leadId })` instead.
- After a failure, run it again with `{ leadId, cartId: error.cart.id }`. Copying returns the same pending copy, so nothing is duplicated.

### Accepting an offer

`acceptOffer` applies for an offer and takes the loan it becomes to an order the lender asks the customer to approve. If the lead had a cart, the order comes from the cart. Otherwise, pass the order's details as `order` (`items`, `tax`, `shipping`, `discount`, `purchase_order`, ...). The flow applies (`apply` holds the details the lender needs, from the offer's `apply_fields`), waits for the lender, finds the loan and its order (or creates one), fills the order in, sends it, approves it, and waits for the lender to receive it. Its steps are `offer`, `apply`, `wait`, `loan`, `order`, `update`, `send`, `approve` and `approval`.

```ts
import { PayPossible } from '@paypossible/sdk';

const client = new PayPossible({
  auth: { type: 'token', token: process.env.PAYPOSSIBLE_TOKEN! },
});

const result = await client.flows.acceptOffer({
  offerId,
  apply: { personal: { ssn } },
  order: { items, tax: '99.00', shipping: '50.00', purchase_order: 'PO-1042' }, // only without a cart
});
switch (result.status) {
  case 'submitted':
    redirect(result.approvalUrl ?? result.order.order_url); // the lender's approval page
    break;
  case 'declined':
    showDecline(result.offer, result.loan);
    break;
  case 'action_required':
    // reason: 'otp' | 'lender_sdk' | 'apply_offsite' | 'loan_pending'; url, when there is a page for it
    handleCustomerAction(result.reason, result.url);
    break;
}
```

- **Resuming.** Every step skips what is already done. An offer that has already applied isn't applied for again, an existing order is reused, and an order already approving isn't approved again. To resume, run the flow again with the same input. An order past `sent` can no longer be changed, so leave `order` out when resuming one.
- **Who can call it.** Sending the order needs your token's account to be a member of the merchant's business. Approving it with that token works only for an admin of a merchant that doesn't contact customers. Otherwise the flow throws at `approve` with the sent order, so you can send the customer to `error.order.order_url` to approve it themselves.
- **When it returns.** The flow returns once the lender has received the order. The order is then usually `approving`, waiting for the customer at `approvalUrl`. Use webhooks or `orders.get` to follow it.

## Background tasks

`leads.ping`, `offers.apply`, `orders.approve`, `orders.cancel` and `loans.refresh` hand work to the lender and return a `task_id`. `ping` and `refresh` return the object as it was _before_ the work. Wait for the task, then read the object for the outcome:

```ts
const { task_id } = await client.leads.ping(leadId);
await client.tasks.wait(task_id); // polls every 3 s; throws TaskTimeoutError after 2 min
const lead = await client.leads.get(leadId);
const offers = await client.offers.list({ lead: [leadId] });
```

A task's state only says that the work has finished, not what happened, so a `failed` task is returned rather than thrown. Unknown task ids report `queued` forever, which is why waiting needs a timeout.

## Webhooks

Set a lead's `callback_url` to be told when the lead, or one of its loans or orders, changes status. Webhooks aren't signed and may repeat or arrive out of order. Answer quickly with a 2xx, then fetch the object and act on that:

```ts
import { InvalidWebhookError, parseStatusWebhook } from '@paypossible/sdk';

export async function POST(request: Request): Promise<Response> {
  let event;
  try {
    event = parseStatusWebhook(await request.text());
  } catch (error) {
    if (error instanceof InvalidWebhookError) return new Response(null, { status: 400 });
    throw error;
  }
  queueMicrotask(async () => {
    const subject = await client.webhooks.retrieveSubject(event);
    if (subject.type === 'order') {
      // subject.order is the current OrderDetail
    }
  });
  return new Response(null, { status: 202 });
}
```

[`examples/webhook-handler.ts`](examples/webhook-handler.ts) has a complete handler.

## TypeScript

Every schema in the API is exported as a type, along with helpers for any operation:

```ts
import type { ErrorCodesOf, Lead, LeadCreate, OrderDetail, QueryParams } from '@paypossible/sdk';

type LeadFilters = QueryParams<'listLeads'>;
type PingErrors = ErrorCodesOf<'pingLead'>; // 'transition_not_allowed' | 'not_found' | ...
```

## Configuration

```ts
const client = new PayPossible({
  auth,
  baseUrl: PayPossible.STAGING_URL, // default PayPossible.PRODUCTION_URL
  timeout: 30_000,
  maxRetries: 3,
  fetch: customFetch, // e.g. one with a proxy agent
  defaultHeaders: { 'X-App': 'my-store' },
});
```

## Examples

The [`examples/`](examples) directory has runnable scripts for a business applying for financing (step by step, or in one call with `flows.prequalify`), a checkout that prequalifies a cart and accepts an offer, a consumer logging in with a passcode, and a webhook receiver.

## License

[MIT](LICENSE) © PayPossible, Inc.
