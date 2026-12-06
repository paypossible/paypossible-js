# Implementation plan: `@paypossible/sdk`, a TypeScript client for the PayPossible v2 API

## Context

`openapi.json` (OpenAPI 3.1.0, "PayPossible V2 API" v2) describes PayPossible's v2 REST API. It has **90 operations across 74 paths**, 162 schemas, **14 shared error responses** (`components.responses`) and 1 webhook. The repo (`paypossible-js`) is empty apart from a stub README. We want a modern, idiomatic TypeScript client for it, MIT-licensed by **PayPossible, Inc. <team@paypossible.com>**.

Decisions confirmed with the user:

| Topic          | Decision                                                                                                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Build approach | **Generate types** from the spec with `openapi-typescript` and commit them. **Hand-write** a small fetch runtime with no dependencies, plus resource namespaces (`client.leads.create()`). |
| Auth           | **Token** (`Authorization: Token …`) and **JWT** (`Authorization: JWT …`) only. Basic and Session are deliberately left out.                                                               |
| JWT expiry     | **Opt-in auto-refresh** that runs one refresh at a time, plus manual `tokens.create/refresh/verify`.                                                                                       |
| Package        | **`@paypossible/sdk`**, dual **ESM + CJS**, no runtime dependencies, types only (no runtime schema validation).                                                                            |

### Spec revision 2: what changed and how it affects the plan

The spec was updated so that the 4xx and 5xx error schemas are shared. Paths, operations, success responses, parameters and request bodies are **unchanged**.

| Change                                                                                                                                                                                                                                                                                    | Effect on the SDK                                                                                                                                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The 60 per-operation `*Errors` schemas (for example `LeadCreateErrors`, and `List*QueryErrors`) are **removed** and replaced by one recursive **`ValidationErrors`** schema, used for both body and query errors.                                                                         | `ValidationError` is no longer generic per operation: `errors: ValidationErrors`. Field-error flattening is written once against the recursive type. The per-operation `*Errors` type tests are dropped. |
| Error responses are now `$ref`s to **14 shared `components.responses`** (`Unauthorized`, `UnauthorizedWithoutNotAuthenticated`, `Forbidden*` ×7, `NotFound`, `NotFoundAsLowAsUnavailable`, `UnsupportedMediaType`, `TooManyRequests`, `ServerError`). Each still carries `x-error-codes`. | The metadata generator must **resolve response `$ref`s** to collect each operation's error codes. Every non-400 error is an `ErrorResponse`.                                                             |
| **405 is no longer listed per operation.** The description says any path answers an unsupported method with 405 `method_not_allowed` and an `Allow` header.                                                                                                                               | `MethodNotAllowedError` stays as a generic mapping. It is not in the per-operation tables, and the generator must not expect a 405 entry.                                                                |
| 400 now has three forms (below).                                                                                                                                                                                                                                                          | Runtime discrimination is unchanged; the types are simpler.                                                                                                                                              |

Correction to the earlier plan: it said "74 operations", which was the number of paths. The SDK covers **90 operations**.

---

## 1. What the spec says, including the subtleties

### Transport and addressing

- Servers: `https://app.paypossible.com` (prod, the default), `https://app-staging.paypossible.com` (staging), and `/` (relative). Paths already include `/api/v2`, so `baseUrl` is the origin only.
- All JSON. A body that isn't JSON gets **415** (`UnsupportedMediaType`, on the 37 operations with a body), so set `Content-Type: application/json` only when there is a body. Body-less actions (`ping`, `copy`, `validate`, `make-primary`, `send-confirmation`, `cancel`, `pay`, `refund`, `send`, `create-order`, `refresh`) send no body.
- `approveOrder` (`ApproveInput`) and `shipOrder` (`ShipInput`) have a **required** request body whose fields are all optional, so the SDK sends `{}` when the caller passes nothing.
- Paths have no trailing slash.
- **Path params must be `encodeURIComponent`-encoded.** `/emails/{email}` takes an _email address_ as the id (`+` and `@`). User ids are usernames, and `/merchants/search/{code}` takes a merchant code. Everything else is a UUID.

### Auth: four modes per operation, not one

The `security` arrays give three groups (71 / 10 / 9). The descriptions split the 10 optional operations further:

| Mode                          | Ops                                                                                                                                                 | What the SDK does                                                                                                                                                                                                                                                                                                                 |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `required`                    | **71** ops                                                                                                                                          | Sends the configured credential. With none configured it still sends the request; the server answers 401 `not_authenticated` (`Unauthorized`).                                                                                                                                                                                    |
| `optional` (`{}` in security) | `createUser`, `validatePassword`, `validatePhone`, `validateEmail`, `confirmEmail`, `createCart`, `createLead`                                      | Sends the credential if one is configured. Their 401 is `UnauthorizedWithoutNotAuthenticated`: _present but invalid credentials get 401 `authentication_failed` even here_.                                                                                                                                                       |
| `ignored` (`security: []`)    | `createToken`, `refreshToken`, `verifyToken`, `searchMerchant`, `getMerchantAsLowAs`, `listProducts`, `getProduct`, `listCategories`, `getCategory` | **Never sends credentials.** None of these has a 401 response, and the server ignores credentials, so this avoids leaking them and avoids triggering a JWT refresh.                                                                                                                                                               |
| `anonymousOnly`               | `createOtp`, `getOtp`, `verifyOtp`                                                                                                                  | **Never sends credentials.** The spec says _"a request with credentials gets 403 `permission_denied`"_, even though `security` lists them as optional, and their 403 refs include `permission_denied`. This is hard-coded in the metadata generator, and a test checks that each description still says "Anonymous callers only". |

Token and JWT share the `Authorization` header, so a client holds one credential at a time. Token credentials never expire, and a user can hold up to 5. v2 has no endpoint for creating them.

### JWT lifecycle

- `createToken` (username **or email** plus password) returns **201** `{token}`. JWTs last **1 hour** and can be refreshed (`refreshToken`, 201) for up to **7 days** after login. `verifyToken` (201) checks one. `refreshToken` and `verifyToken` have **no 401 and no 403**; token problems come back as 400 field errors on `token` (`token_expired`, `token_invalid`, `refresh_expired`).
- The OTP login is `createOtp` (email **xor** phone, E.164), then `verifyOtp(id, {code})`, which returns **201** `{token}` (a JWT). Passcodes expire after 10 minutes, can be read for only 1 hour, and can be verified only once.
- After 5 failed password logins the account is locked for an hour: **403 `account_locked`**. `createToken`'s 403 is `ForbiddenWithoutTokenBlacklisted`, so it can only be `account_locked`.
- Rate limits (**429** `TooManyRequests` with an integer `Retry-After`): `createToken` allows 10 a minute; `createOtp`, `getOtp` and `verifyOtp` share 5 a minute; `refreshLoan` allows 5 a minute. Only these 5 operations document 429.

### Errors

**Every 4xx and 5xx body except 400 is an `ErrorResponse`**: `{detail, code}`, where `code` is an `ErrorCode` (16 values). Branch on `code`, never on `detail`.

**400 comes in three forms:**

| Form                                      | Ops                                                                                 | Body                            |
| ----------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------- |
| `anyOf [ValidationErrors, ErrorResponse]` | 37 ops with a request body                                                          | field errors, or `parse_error`  |
| `ValidationErrors` only                   | 15 list ops (bad query params), plus `pingLead` and `validateLead` (lead not ready) | field errors                    |
| `ErrorResponse` only                      | `createLoanOrder`                                                                   | `loan_declined` / `loan_locked` |
| none                                      | 35 ops (gets, body-less actions, `getTask`)                                         | n/a                             |

At runtime the SDK tells them apart: a string `detail` plus a string `code` means `ErrorResponse`; otherwise it is `ValidationErrors`.

**`ValidationErrors` is recursive.** It is an object with an optional `non_field_errors: FieldError[]`. Every other key (`additionalProperties`) is either:

- an array of entries, each a `FieldError` or a nested `ValidationErrors`. A list field's errors are one entry per item, with `{}` for items without errors; or
- a nested `ValidationErrors`, for an object field such as `personal`.

**Subtlety:** a nested `ValidationErrors` can have a key literally named `code` (an input field such as `OTPVerify.code` or a merchant code). So a `FieldError` is recognised by `typeof code === 'string' && typeof message === 'string'`, never by the mere presence of a `code` key. In a nested error, `code` holds an array.

New `ErrorCode` and `FieldErrorCode` values may appear, so treat an unknown one like `invalid`. Types are `ErrorCode | (string & {})`.

**Shared 401, 403 and 404 responses**, and the codes each operation can actually return:

| Status | Shared response                           | Codes                                        | Used by                                                                                                                   |
| ------ | ----------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 401    | `Unauthorized`                            | `not_authenticated`, `authentication_failed` | 71 required-auth ops                                                                                                      |
| 401    | `UnauthorizedWithoutNotAuthenticated`     | `authentication_failed`                      | the 10 optional and anonymous-only ops                                                                                    |
| 403    | `Forbidden`                               | `token_blacklisted`, `account_locked`        | 25 ops (mostly reads)                                                                                                     |
| 403    | `ForbiddenCsrfFailed`                     | + `csrf_failed`                              | 19 ops (unsafe methods)                                                                                                   |
| 403    | `ForbiddenCsrfFailedPermissionDenied`     | + `csrf_failed`, `permission_denied`         | 12 ops (OTP create/verify, make-primary, send-confirmation, lead and order replace/update, `validateLead`, `deleteOrder`) |
| 403    | `ForbiddenCsrfFailedTransitionNotAllowed` | + `csrf_failed`, `transition_not_allowed`    | 16 ops (state-machine actions)                                                                                            |
| 403    | `ForbiddenPermissionDenied`               | + `permission_denied`                        | `getOtp`, business and merchant reads                                                                                     |
| 403    | `ForbiddenTransitionNotAllowed`           | + `transition_not_allowed`                   | the 3 `get*SdkParams` ops (GETs that check state)                                                                         |
| 403    | `ForbiddenWithoutTokenBlacklisted`        | `account_locked`                             | `createToken`                                                                                                             |
| 404    | `NotFound`                                | `not_found`                                  | 53 ops                                                                                                                    |
| 404    | `NotFoundAsLowAsUnavailable`              | + `as_low_as_unavailable`                    | `getMerchantAsLowAs`                                                                                                      |

- `csrf_failed` only applies to session auth, which the SDK doesn't use. It stays in the generated per-operation code unions for accuracy.
- 403 has two meanings: `transition_not_allowed` (an action in the wrong state) and `permission_denied` (editing or deleting in a state that doesn't allow it).
- A 404 isn't always "not found": `as_low_as_unavailable` is also a 404.
- Objects outside the caller's scope come back as **404**. Filters outside the caller's scope silently return an **empty list**.
- **405** isn't listed per operation, but any path can return it (`method_not_allowed` plus an `Allow` header).
- **500** `ServerError` is listed on all 90 operations.
- Documented headers: `Retry-After` (integer, on 429), `WWW-Authenticate` (401), `Cache-Control` (200 on the 5 public catalog and merchant-search reads, cached for 5 minutes), and `Allow` (405, from the description).

### Pagination (15 list endpoints)

- Cursor pages: `{next, previous, results, count, count_capped}`, all required, with `next`, `previous`, `count` and `count_capped` nullable.
- Follow `next` and `previous` **as given**, because they keep the filters. `page_size` defaults to 50 and is clamped to 1–100.
- `count=true` works **only on the first page** and is capped at 10,000 (then `count_capped: true`). Otherwise `count` is null.
- A cursor belongs to its `ordering`, so changing the ordering means starting again. Each list has its own `ordering` enum.
- Filters: arrays are sent as **repeated keys** (`?status=sent&status=approved`, at most 50 values). Date ranges are `<field>__gte` and `<field>__lt`, and accept an ISO date _or_ datetime. Bad query params come back as a 400 `ValidationErrors` keyed by param name, with `invalid_cursor` for a bad cursor.
- `listTimezones` returns a **plain array** and isn't paginated.
- **Security:** a `next` URL is a full absolute URL. The SDK never sends credentials to a host other than `baseUrl`. It takes only the **query string** from `next` and applies it to the known path on `baseUrl`.

### Data formats

- **Money** is `{amount: "125.50", currency: "USD"}`. `amount` matches `^-?\d+\.\d{2}$`, and `currency` is a `const` of `"USD"`. **Inputs** also accept a bare number or a decimal string. Some fields are **whole dollars only** (`whole_dollars`), such as a lead's `amount`.
- Datetimes are ISO 8601 with an offset and microseconds. Dates are `YYYY-MM-DD`. **The SDK keeps them as strings**. Query filters also accept `Date`, which is serialized with `toISOString()`.
- PATCH: an **omitted field is left unchanged, while `null` clears it**, and sections are merged field by field. The SDK keeps `null` and drops `undefined`.
- PUT is a full replacement, for example `replaceLead` resets an omitted `agree` to `false`. The SDK names these methods `replace*`, and PATCH methods `update*`.
- `items` on a cart or order, when sent, is the **complete list**, matched by item `id`.
- `SDKCallbackInput.token` is a **required key that may be `null`**. An empty string is rejected. `data` and `status` are required keys typed `unknown`.
- Additive versioning: new fields and enum values may appear, so avoid exhaustive `switch` statements without a default.

### Background tasks

- `applyOffer`, `pingLead`, `approveOrder`, `cancelOrder` and `refreshLoan` return `…WithTask` (`task_id: string | null`).
- **`pingLead` and `refreshLoan` responses show the object _before_ the work.**
- `getTask` reports `queued | running | retrying | succeeded | failed` with optional `progress {current, total}`, and **never the result**. **Unknown or expired ids report `queued` forever**, so any wait needs a timeout. Poll every few seconds at most.

### Odd responses

- `createLoanOrder`: **200** returns the existing pending or sent order, **201** creates one. The SDK returns `{ order, created }`.
- `sdkAuthOffer`: **202 with no body**, and it may delete the offer. Returns `void`.
- `get*SdkParams`: `object | null`, typed as `Record<string, unknown> | null`. Can be 403 `transition_not_allowed`.
- `reapplyLead` and `copyLead` return **201** with a _new_ lead. `validateLead` returns 200 with a `LeadDetail`, or a 400 `ValidationErrors` saying what is missing.
- `validatePassword`, `confirmEmail`, `sendEmailConfirmation` and `deleteOrder` return **204**, so `void`.
- `validateEmail` returns the normalized `EmailInput`. `validatePhone` returns `PhoneNumberOutput`.
- List rows (`Lead`, `Order`, `Offer`, …) are slimmer than the detail types. `actions`, applicant details, tokens and URLs appear **only on single-object endpoints**.
- Every operation has a success-response example, and every shared error response has one example per code. Both feed the contract tests.

### Webhooks (`statusChanged`)

- A POST to a lead's `callback_url`: `{type: 'lead'|'loan'|'order', id, status, reference_id?}`, where `reference_id` is present for orders only.
- **Not signed**, may repeat or arrive out of order, times out after 5 seconds, and is retried up to 5 times on connection errors. The handler should answer 2xx fast and **re-fetch the object**.

---

## 2. Architecture

```
openapi.json                     # source of truth (committed)
tools/codegen/                   # isolated install: openapi-typescript + TypeScript 5.9 (see Tooling)
  generate.ts                    # runs openapi-typescript, then emits operations meta + schema aliases
  operations-meta.ts             # pure, unit-tested: builds the operations table from the spec
src/
  index.ts                       # public exports
  client.ts                      # PayPossible class: config, withAuth(), resource namespaces
  generated/
    openapi.ts                   # openapi-typescript output (paths, components, operations) — do not edit
    operations.ts                # operationId → {method, path, auth mode, success statuses, error codes per status}
    schemas.ts                   # `export type Lead = components['schemas']['Lead']` for all 162 schemas; ErrorCodesOf<Op>
  core/
    http.ts                      # request pipeline: URL/query/path building, headers, body, fetch, parse, retries, timeout
    auth.ts                      # Auth config types, credential resolution per op auth mode
    jwt.ts                       # base64url payload decode (exp), JwtRefresher (single-flight)
    errors.ts                    # error class hierarchy + body-shape discrimination + ValidationErrors flattening
    pagination.ts                # Page<T>, PagePromise<T> (thenable + async iterable)
    money.ts                     # tiny helpers: money(), isMoney(); no decimal lib
    version.ts                   # SDK version constant (injected at build)
  resources/
    base.ts                      # Resource base with typed request helper
    tokens.ts otp.ts users.ts addresses.ts phones.ts emails.ts businesses.ts merchants.ts
    classifications.ts sources.ts transfers.ts products.ts categories.ts carts.ts
    leads.ts offers.ts loans.ts orders.ts tasks.ts
  webhooks.ts                    # StatusWebhook union, parseStatusWebhook(), retrieveWebhookSubject()
test/                            # vitest, mirrors src/
examples/                        # node scripts: login + create lead + ping + wait; webhook handler
```

### Client configuration

```ts
const client = new PayPossible({
  auth: { type: 'token', token: process.env.PAYPOSSIBLE_TOKEN! },
  // or { type: 'jwt', token: '...' | () => string | Promise<string>,
  //      autoRefresh?: boolean | { leewaySeconds?: number },   // default leeway 300s
  //      onTokenRefreshed?: (token: string) => void | Promise<void> }
  baseUrl?: string,            // default 'https://app.paypossible.com'; PayPossible.STAGING_URL exported
  timeout?: number,            // ms, default 60_000 (lender calls are synchronous on some ops)
  maxRetries?: number,         // default 2
  fetch?: typeof fetch,        // injection for tests/custom agents
  defaultHeaders?: Record<string, string>,
});
const consumer = client.withAuth({ type: 'jwt', token });   // immutable copy; shares config
const anon = client.withAuth(null);
```

- Per-request `RequestOptions`: `{ signal?, timeout?, headers?, maxRetries? }`. Every method takes it last.
- No custom `User-Agent` or `X-*` client headers by default: in browsers they trigger CORS preflights. The README notes that Token credentials must never ship to browsers, while JWTs from OTP login are fine.

### Request pipeline (`core/http.ts`)

1. Look up the op in `generated/operations.ts` to get the method, the path template and the **auth mode**.
2. Build the URL: `baseUrl` + path with each param run through `encodeURIComponent`, plus the query string. Arrays become repeated keys, booleans become `true`/`false`, `Date` becomes ISO, and `null`/`undefined` are skipped.
3. Resolve the credential for the auth mode. If JWT auto-refresh is on and `exp - now < leeway`, await the single-flight refresh first.
4. Body: `JSON.stringify` (keeps `null`) and `Content-Type: application/json` only when there is a body. Always send `Accept: application/json`.
5. Fetch with `AbortSignal.any([userSignal, AbortSignal.timeout(timeout)])`.
6. Parse: 204, or an empty body, gives `undefined`. JSON content-type is parsed; anything else is kept as text, for example an HTML 502 from a proxy.
7. On a non-2xx status, build a typed error (§ Errors) and apply the retry policy.

**Retry policy** (exponential backoff with jitter, starting at 0.5 s and capped at 8 s, `maxRetries` default 2):

- **429**: any method, wait `Retry-After` seconds. If `Retry-After` is over 60 s, throw `RateLimitError` straight away rather than sleeping.
- **Connection errors, 500, 502, 503 and 504**: idempotent methods only (`GET`, `PUT`, `DELETE`). **Never for POST or PATCH**, because creating leads or orders twice is worse than surfacing the error.
- Timeouts and user aborts are not retried.

### Errors (`core/errors.ts`)

```
PayPossibleError                    (base; static brand check `PayPossibleError.is(e)` — safe across ESM/CJS dual-package copies)
├─ APIError                         status, code: ErrorCode | (string & {}) | undefined, detail, headers, body, operationId
│  ├─ BadRequestError               400 with ErrorResponse (parse_error, loan_declined, loan_locked)
│  ├─ ValidationError               400 with field errors; `errors: ValidationErrors` (body or query),
│  │                                `.fieldErrors(): {path: string, code, message}[]` — walks the recursive structure:
│  │                                 nested objects ("personal.ssn"), lists by index ("items.2.price", `{}` entries skipped),
│  │                                 "non_field_errors" (also nested ones, e.g. "items.0.non_field_errors");
│  │                                 FieldError detected by string `code` AND string `message`
│  │                                `.hasCode(code, path?)`, `.forField(path)`
│  ├─ AuthenticationError           401 (+ wwwAuthenticate)
│  ├─ PermissionDeniedError         403 (code: transition_not_allowed / permission_denied / account_locked / token_blacklisted / csrf_failed)
│  ├─ NotFoundError                 404 (incl. as_low_as_unavailable — branch on code)
│  ├─ MethodNotAllowedError         405 (+ allow) — generic, not listed per operation in the spec
│  ├─ UnsupportedMediaTypeError     415
│  ├─ RateLimitError                429 (+ retryAfter seconds)
│  └─ InternalServerError           5xx
├─ ConnectionError                  network failure (cause attached)
├─ TimeoutError                     request timed out
├─ JwtRefreshError                  auto-refresh failed (cause: the ValidationError on `token`, e.g. refresh_expired)
└─ TaskTimeoutError                 tasks.wait exceeded its timeout
```

- `isAPIError(err, code?)` is a type guard that narrows `code`. `ErrorCodesOf<'pingLead'>` (generated from each operation's resolved `x-error-codes`, plus the generic `method_not_allowed`) lets callers type their branching. It feeds the JSDoc too.
- Error messages are `"<operationId> failed: <status> <code>: <detail>"`. They never include request bodies, because those may contain SSNs and bank numbers. `ValidationError.message` summarises as `"<operationId> failed: 400 invalid input (personal.ssn: required, …)"`, using codes only, never values.

### Pagination (`core/pagination.ts`)

- `list()` returns `PagePromise<T>`, which is **awaitable** for the first page and **async-iterable** over every item across pages:

  ```ts
  const page = await client.leads.list({ status: ['pending'], count: true });
  page.results; page.count; page.countCapped; page.hasNextPage(); await page.nextPage();
  for await (const lead of client.leads.list({ status: ['approved'] })) { … }
  for await (const p of client.leads.list().pages()) { … }
  ```
- `nextPage()` and `previousPage()` copy the query string from `next`/`previous` onto the op's own path on `baseUrl`, sending it exactly as the API gave it (cursor and filters). The link's host and path are never used.

### JWT auto-refresh (`core/jwt.ts`)

- Decode the payload's `exp` without verifying the signature. If there is no `exp`, auto-refresh is off for that token.
- Before an authenticated request (`required` or `optional` modes only), if `exp - now <= leeway`, call `refreshToken` once (single-flight), swap the token, and await `onTokenRefreshed(newToken)`.
- If the refresh fails with a `ValidationError` on `token` (`refresh_expired`, `token_expired`, `token_invalid`), throw `JwtRefreshError` and don't refresh again for that token. With a provider function, its value wins and refresh only applies to the static-token form.
- No reactive refresh on a 401: an expired JWT can't be refreshed.
- **Check during implementation:** decode a real staging JWT to confirm the claims. The design depends only on `exp`.

### Tasks

- `client.tasks.get(id)`.
- `client.tasks.wait(taskId, { interval = 3000 (min 2000), timeout = 120_000, signal, onProgress })` resolves with the terminal `Task` (`succeeded` or `failed`), throws `TaskTimeoutError` on timeout, and resolves to `null` straight away for a `null` id. The JSDoc says to re-read the resource afterwards.

### Webhooks (`src/webhooks.ts`)

- A hand-written discriminated union, `StatusWebhook = LeadStatusWebhook | LoanStatusWebhook | OrderStatusWebhook`, keyed on `type`.
- `parseStatusWebhook(body: unknown | string): StatusWebhook` checks the structure only. Unknown status values pass through.
- `client.webhooks.retrieveSubject(event)` calls `getLead`, `getLoan` or `getOrder`.

### Money helpers (`core/money.ts`)

- `money(value: number | string): Money` normalizes to 2 decimal places, working on strings to avoid float error. It rejects bad input with a descriptive `TypeError`.
- `isMoney(x)`.
- No decimal-arithmetic library.

### Method mapping (all 90 operations)

Signature conventions: `get(id, opts?)`, `list(params?, opts?)`, `create(body, opts?)`, `update(id, body, opts?)`, `action(id, body?, opts?)`. List `params` types come from the generated `operations[op]['parameters']['query']`.

| Namespace                                                           | Methods → operationId                                                                                                                                                                                                                                                                    | #      |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| `tokens`                                                            | `create`→createToken, `refresh`→refreshToken, `verify`→verifyToken                                                                                                                                                                                                                       | 3      |
| `otp`                                                               | `create`→createOtp, `get`→getOtp, `verify`→verifyOtp                                                                                                                                                                                                                                     | 3      |
| `users`                                                             | `create`→createUser, `getMe`→getCurrentUser, `replaceMe`→replaceCurrentUser, `updateMe`→updateCurrentUser, `getSettings`→getUserSettings, `replaceSettings`→replaceUserSettings, `updateSettings`→updateUserSettings, `listTimezones`→listTimezones, `validatePassword`→validatePassword | 9      |
| `addresses`                                                         | `list`, `create`, `get`, `makePrimary`                                                                                                                                                                                                                                                   | 4      |
| `phones`                                                            | `list`, `create`, `validate`→validatePhone, `get`, `makePrimary`                                                                                                                                                                                                                         | 5      |
| `emails`                                                            | `list`, `create`, `validate`→validateEmail, `confirm`→confirmEmail, `get(email)`, `makePrimary(email)`, `sendConfirmation(email)`                                                                                                                                                        | 7      |
| `businesses`                                                        | `list`, `get`, `listUsers(id, params)`→listBusinessUsers                                                                                                                                                                                                                                 | 3      |
| `merchants`                                                         | `list`, `get`, `search(code)`→searchMerchant, `asLowAs(code, body)`→getMerchantAsLowAs                                                                                                                                                                                                   | 4      |
| `classifications`, `sources`, `transfers`, `products`, `categories` | `list`, `get`                                                                                                                                                                                                                                                                            | 10     |
| `carts`                                                             | `create`, `get`, `replace`, `update`                                                                                                                                                                                                                                                     | 4      |
| `leads`                                                             | `create`, `list`, `get`, `replace`, `update`, `copy`, `ping`, `reapply(id, body)`, `validate`                                                                                                                                                                                            | 9      |
| `offers`                                                            | `list`, `get`, `apply`, `sdkAuth`, `sdkCallback`, `getSdkParams`, `sendOtp`, `validateOtp`                                                                                                                                                                                               | 8      |
| `loans`                                                             | `list`, `get`, `createOrder` (→ `{order, created}`), `sdkCallback`, `getSdkParams`, `refresh`                                                                                                                                                                                            | 6      |
| `orders`                                                            | `list`, `create`, `get`, `replace`, `update`, `delete`, `approve`, `cancel`, `pay`, `refund`, `send`, `ship`, `sdkCallback`, `getSdkParams`                                                                                                                                              | 14     |
| `tasks`                                                             | `get` (+ `wait` helper)                                                                                                                                                                                                                                                                  | 1      |
| `webhooks`                                                          | `retrieveSubject` (helper); `parseStatusWebhook` is a standalone export                                                                                                                                                                                                                  | 0      |
|                                                                     | **Total**                                                                                                                                                                                                                                                                                | **90** |

Each method's JSDoc is written from the operation's summary and description ("Who can call", "Behaviour", "Idempotency") plus its resolved error codes.

### Code generation (`tools/codegen/generate.ts`, `npm run generate`)

1. Run `openapi-typescript openapi.json -o src/generated/openapi.ts`. Union types, no TS `enum`s. **Check** that the recursive `ValidationErrors` (named property plus `additionalProperties` that refers to itself) compiles to a sound index-signature type. If not, hand-write `ValidationErrors` in `core/errors.ts` and assert it matches the generated type with a type test.
2. From the spec, emit `src/generated/operations.ts`: a `const` table per operationId of `{ method, path, auth: 'required'|'optional'|'ignored'|'anonymousOnly', success: [statuses], errorCodes: {status: code[]} }`.
   - **Resolve `$ref`s into `components.responses`** to read `x-error-codes`.
   - Read inline `x-error-codes` for the inline 400 responses.
   - Leave 405 out of the per-operation table; the runtime handles it generically.
   - The `anonymousOnly` override list is explicit in the script.
   - Fail with a descriptive error on any unresolvable `$ref`, any unknown response shape, or an operation missing its `operationId`.
3. Emit `src/generated/schemas.ts` with a type alias for every component schema (162). `ErrorCodesOf<Op>` lives in `operations.ts`, derived from the table's type.
4. Format the output with Biome. CI runs `generate` and then `git diff --exit-code`.

### Tooling and packaging

- **Toolchain as built in Stage 1** (versions pinned exactly): TypeScript 7.0.2, tsdown 0.23.8, Vitest 5.1.2, Biome 2.6.10, publint 0.3.25, attw 0.18.5. Node ≥22.18 runs the `.ts` codegen scripts natively by stripping types, so there's no `tsx`.
- **Why `tools/codegen/` is a separate install:** TypeScript 7's npm package no longer ships the JS compiler API (`ts.factory` is gone), and openapi-typescript 7.13 needs it (peer `typescript ^5.x`). An npm `overrides` entry can't nest a peer dependency, so the generator lives in `tools/codegen/` with its own `package.json` and lockfile (openapi-typescript 7.13.0 + typescript 5.9.3). `npm run generate` runs `npm ci` there first. The SDK itself only ever sees TypeScript 7.
- **TypeScript** (strict, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`), **tsdown** for the dual ESM and CJS build with `.d.ts`/`.d.cts`, **Vitest** for tests and `expectTypeOf` type tests, **Biome** for lint and format, and **publint** plus **@arethetypeswrong/cli** to check the package.
- `package.json`: `name: @paypossible/sdk`, `license: MIT`, `author: "PayPossible, Inc. <team@paypossible.com>"`, `type: module`, an `exports` map with `import`/`require` conditions (each with its own types), `sideEffects: false`, `files: ["dist"]`, and `engines.node >= 22` (Node 20 reached end of life in April 2026). Works in modern browsers and edge runtimes.
- `LICENSE`: MIT, `Copyright (c) 2026 PayPossible, Inc.`
- npm is the package manager, with a committed lockfile. CI is GitHub Actions on Node 22 and 24, running lint, typecheck, test, build, publint, attw and the generate-drift check.

---

## 3. Stages

### Stage 1: Scaffold and code generation

**Goal**: A repo that builds, tests and lints, with generated types committed.
**Deliverables**: `package.json`, `tsconfig.json`, `biome.json`, `tsdown.config.ts`, `vitest.config.ts`, `LICENSE`, `.gitignore`, `.github/workflows/ci.yml`, `tools/codegen/{generate,operations-meta}.ts`, `src/generated/*`.
**Success criteria**: `npm run generate && git diff --exit-code` is clean; `npm run build`, `npm run typecheck` and `npm run lint` pass.
**Tests**:

- The operations table has exactly **90** entries matching the spec's operationIds.
- Auth modes number 71 `required`, 7 `optional`, 9 `ignored` and 3 `anonymousOnly`, and each OTP description still contains "Anonymous callers only".
- Resolved error codes are right for representative ops: `createToken` 403 is `[account_locked]`; `getMerchantAsLowAs` 404 includes `as_low_as_unavailable`; `pingLead` 403 includes `transition_not_allowed`; the 10 optional and anonymous-only ops have no `not_authenticated`; no op lists 405.
- Every non-400 error response resolves to `ErrorResponse`.

**Status**: Complete. Findings:

- openapi-typescript renders `ValidationErrors` as `{ non_field_errors?: FieldError[] } & { [key: string]: (FieldError | ValidationErrors)[] | ValidationErrors }`. Type tests confirm it accepts nested objects, `{}` list placeholders, nested `non_field_errors` and a field named `code`, so no hand-written type is needed.
- `defaultNonNullable: false` keeps defaulted request fields optional (`LeadCreate.agree?: boolean`).
- `as const satisfies …` defeats declaration inference under `isolatedDeclarations` (TS9017), so the table is plain `as const`, with a type-level `Conforms<…>` check.
- The bundled `.d.ts` is about 635 KB because the spec's descriptions carry over as JSDoc. The runtime is about 0.2 KB so far.

### Stage 2: Core HTTP runtime and errors

**Goal**: `core/http.ts`, `core/auth.ts`, `core/errors.ts` and `core/money.ts`.
**Success criteria**: Every request feature in §2 has a unit test using an injected `fetch` mock.
**Tests**:

- Query: repeated-key arrays, booleans, `Date`, and skipping `null`.
- Path: `encodeURIComponent` on `ann+1@example.com`.
- Credentials sent, omitted or never sent for each of the four auth modes.
- Content-Type only when there is a body; `null` kept and `undefined` dropped in PATCH bodies.
- 204 gives `undefined`; non-JSON error bodies are handled.
- 400 `ErrorResponse` (`parse_error`, `loan_declined`) vs 400 `ValidationErrors` (body and query).
- `fieldErrors()` over nested objects, lists with `{}` placeholders, nested `non_field_errors`, and **a nested field literally named `code`** (`{"code": [{"code": "otp_invalid", "message": "…"}]}`).
- Unknown codes are kept.
- 401, 403, 404, 405 (with `Allow`), 415, 429 and 5xx map to the right classes; `PayPossibleError.is` works.
- Retries: 429 honors `Retry-After` (fake timers); `Retry-After > 60` throws straight away; 5xx is retried on GET but **not** on POST or PATCH; connection errors, timeouts and abort.

**Status**: Complete. Modules: `src/core/{types,url,auth,field-errors,errors,retry,http,money}.ts`, with tests in `test/core/` (120 tests in all, plus type tests). Deviations and findings:

- Retry tests inject `sleep` and `random` into `HttpClient` instead of using fake timers. This is simpler and deterministic.
- A caller's abort rejects with the caller's own `signal.reason`, the standard `fetch` behaviour, rather than an SDK error. Timeouts throw `TimeoutError`.
- `HttpClient` stays internal; Stage 4's `PayPossible` class will be the public entry point. Stage 3 adds `JwtRefreshError` and `TaskTimeoutError` alongside the features that throw them.
- `baseUrl` is validated once, as an origin only (no path), because every API path already starts with `/api/v2`.
- For `ignored` and `anonymousOnly` operations, any `Authorization` header is stripped, even one passed through default or per-request headers. Otherwise a stray header would get the passcode endpoints a 403.
- A body is rejected for operations that take none, and required for operations that need one; resources pass `{}` for `approveOrder` and `shipOrder`.
- `parseRetryAfter` only treats a value containing letters as an HTTP-date, because `Date.parse('-5')` reads it as year −5.
- `RequestBody<Id>` needs a `[T] extends [never]` guard: `infer` on `never` gives `unknown`.
- `PayPossibleError.is()` uses a non-enumerable `Symbol.for` brand, so it works across the ESM and CJS copies, where `instanceof` doesn't. Checked against the packed tarball.

### Stage 3: Pagination, JWT refresh, tasks and webhooks

**Goal**: `PagePromise`, `JwtRefresher`, `tasks.wait`, `webhooks.ts`.
**Tests**:

- Pagination: first page, `nextPage()` and `for await` across 3 pages; `.pages()`; a `next` URL on a **foreign host** never receives the auth header and its query is moved onto `baseUrl`; `count` and `countCapped`; an `invalid_cursor` query error surfaces as `ValidationError`.
- JWT: refreshes inside the leeway; a single refresh for 10 concurrent requests; `onTokenRefreshed` is called; a `refresh_expired` field error gives `JwtRefreshError`; no refresh for `ignored` or `anonymousOnly` ops; a token without `exp` is never refreshed.
- Tasks: polls to `succeeded` or `failed`; `onProgress`; timeout gives `TaskTimeoutError`; a `null` id; abort.
- Webhooks: parses the 3 spec examples; rejects bad shapes; passes unknown statuses through; `retrieveSubject` sends each type to the right getter.

**Status**: Complete. Modules: `src/core/{pagination,jwt,tasks}.ts` and `src/webhooks.ts`, with `createCredentials` in `src/core/auth.ts` and `JwtRefreshError`, `TaskTimeoutError` and `InvalidWebhookError` in `src/core/errors.ts`. 184 tests in all, plus type tests. Decisions and findings:

- **`PagePromise` extends `Promise`**, with `[Symbol.species]` returning `Promise`. It worked under TS 7 and `isolatedDeclarations` and passed Biome, so the `PromiseLike` fallback wasn't needed. `Page` is itself async-iterable from that page onwards.
- **`HttpClient` gained `search`** (an already-encoded query string, exclusive with `query`) and a read-only `baseUrl`, used to follow page links.
- **Refresh failures**: a token that hasn't expired yet is still used, and `JwtRefreshError` (with the failure as `cause`) is thrown only once it has expired, so nothing is sent that would only get a 401.
  - `refresh_expired`, `token_expired` and `token_invalid` stop refreshing for good. Other failures are retried on the next request.
  - A refresh is attempted even past `exp`, to tolerate clock skew.
  - If `onTokenRefreshed` throws, the error propagates but the new token is kept.
- **`autoRefresh` with a token function throws** at construction: the caller owns that token. `leewaySeconds` must be between 1 and 3599.
- **`createCredentials(auth, refresh)`** builds a static provider or a `JwtRefresher`. Stage 4 wires `refresh` to the `refreshToken` operation; that operation is `ignored`-auth, so it never asks for credentials (an integration test covers this).
- **`waitForTask` returns a `failed` task rather than throwing**, rejects intervals under 2 s, and throws `TaskTimeoutError` with `lastTask`.
- **`parseStatusWebhook`** also accepts raw bytes, keeps only the known fields, and never echoes the body in its errors.
- `retrieveWebhookSubject` returns `{ type, lead | loan | order }`.
- **Still open**: confirming the claims of a real staging JWT. That's part of Stage 5's live smoke test.

### Stage 4: Resources (all 90 operations)

**Goal**: Every namespace and method in the mapping table, with JSDoc.
**Tests**:

- **Coverage test**: every operationId in `openapi.json` is reachable through exactly one SDK method, found by calling each method against a recording fetch.
- **Contract tests driven by the spec's examples**:
  - Success: for each op, use the spec's success `example`/`examples` as the mocked body and assert the method returns it with the right HTTP method, path and status handling. That covers `createLoanOrder` 200 vs 201 giving `created`, `sdkAuth` 202 with no body giving `void`, `approve`/`ship` sending `{}` by default, and body-less actions sending no body.
  - Errors: for each op, take each error response it lists (following `$ref`s), mock each example in turn, and assert the right error class and `code`.
- **Type tests** (`expectTypeOf`): `leads.create` takes `LeadCreate` and returns `Promise<LeadDetail>`; `ValidationError['errors']` is `ValidationErrors`; `ErrorCodesOf<'createToken'>` includes `account_locked` and excludes `not_found`; list params carry each op's `ordering` union; `SDKCallbackInput.token` is required but nullable.

**Status**: Complete. `src/client.ts` (`PayPossible`, `ClientOptions`, `withAuth`) and `src/resources/*.ts`, with 967 tests in all, plus type tests. Decisions and findings:

- **Resource files are grouped by domain** rather than one per namespace: `contacts.ts` (addresses, phones, emails), `business.ts` (businesses, merchants, classifications), `catalog.ts` (products, categories, carts), `funds.ts` (sources, transfers). The others have one namespace each. The public API is unchanged.
- **Generator fix (Stage 1 bug):** free-form objects (`apply_fields`, `ping_fields`, and the SDK-params responses) were generated as `Record<string, never>`, which can't be read. `emptyObjectsUnknown: true` makes them `Record<string, unknown>`, and a type test locks this in.
- **`RequestInput` and `ListInput` fields accept an explicit `undefined`**, so resource methods can pass optional arguments straight through under `exactOptionalPropertyTypes`.
- **JSDoc** for every method has the spec's summary, `@see operationId`, and hand-written notes on the subtleties: `ping`/`refresh` show the object before the work; `createOrder` returns 200 or 201; `sdkAuth` returns nothing; `replace` resets omitted fields; `update` uses `null` to clear; `items` is the complete list; `copy`/`reapply` return a new lead; `delete` only works on pending orders.
- **Coverage test** (`test/resources/coverage.test.ts`): one invoker per operation, with the set checked against the spec. Prototype reflection finds exactly 92 public methods (90 operations plus `tasks.wait` and `webhooks.retrieveSubject`).
  - Each call is matched to exactly one operation by method and path template, and its result is checked against the spec's own success example.
  - Every documented error example is replayed and checked for its error class and `code`.
  - A deliberately miswired method (`copy` calling `validateLead`) **compiled** but failed these tests, which is why this runtime check exists.
- **The client never stores `auth` in a readable property.** Neither `JSON.stringify(client)` nor `util.inspect(client)` reveals a token.

### Stage 5: Docs, examples and release readiness

**Goal**: A publishable package.
**Deliverables**:

- `README.md`: install; auth with Token, JWT and OTP login; auto-refresh; pagination; errors and branching on `code`; field errors with `fieldErrors()`; money; PATCH vs PUT semantics; background tasks; webhooks with an Express/Hono-style handler; browser guidance; staging.
- `examples/`: login, create lead, ping, wait for the task, list offers; webhook receiver.
- `CHANGELOG.md`.
- An optional gated live smoke test (`PAYPOSSIBLE_STAGING_TOKEN`, run only when set).

**Success criteria**: `npm pack` contents checked; `publint` and `attw --pack` clean; examples typecheck; CI green.
**Status**: Not Started

Each stage ends with a commit after formatting, linting and running all tests.

---

## 4. Verification (end to end)

1. `npm ci && npm run generate && git diff --exit-code`: the generated code matches the spec.
2. `npm run lint && npm run typecheck && npm test`: the unit, contract (success and error examples), coverage and type tests pass.
3. `npm run build && npx publint && npx attw --pack`: the ESM, CJS and types resolve correctly. Then a quick `node -e "require('@paypossible/sdk')"` and `node --input-type=module -e "import('@paypossible/sdk')"` against the packed tarball in a temp dir.
4. Optional, with credentials: `PAYPOSSIBLE_STAGING_TOKEN=… npm run test:live`, which runs `users.getMe`, `products.list` (anonymous), `leads.list({count:true})` and iterates 2 pages. Also decode a staging JWT to confirm the `exp` claim.

## 5. Out of scope / open follow-ups

- HTTP Basic and Session/CSRF auth (deliberately excluded and easy to add later as further auth types). `csrf_failed` stays in the code unions because the spec lists it.
- Runtime response validation (zod or similar): types only, since the API is additive.
- Typed "exactly one of" input unions (`merchant_id` xor `merchant_code`, `lead_id` xor `customer`, OTP `email` xor `phone`). These are documented in JSDoc and enforced by the server.
- v1 API.
