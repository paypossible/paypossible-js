# Contributing to @paypossible/sdk

## Setup

```sh
nvm use          # Node 24 (.nvmrc); 22.18+ also works
npm ci
npm run ci       # lint, typecheck, tests, build, package checks
```

| Script                            | What it does                                                                                                |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `npm run generate`                | Regenerates `src/generated/*` from `spec/openapi.json`. Commit the result; CI fails if it drifts.           |
| `npm run lint` / `npm run format` | Biome.                                                                                                      |
| `npm run typecheck`               | `tsc --noEmit` over `src`, `test`, `examples` and `tools`. Also enforces the `*.test-d.ts` type assertions. |
| `npm test`                        | Unit, contract and coverage tests (Vitest), all against a mocked `fetch`.                                   |
| `npm run test:live`               | Read-only smoke tests against staging (see below). Not part of `npm test`.                                  |
| `npm run build`                   | tsdown: `dist/index.{js,cjs}` and their `.d.ts` / `.d.cts` files.                                           |
| `npm run check:package`           | publint and @arethetypeswrong/cli on the packed tarball.                                                    |

### Updating the API

1. Replace `spec/openapi.json` with the new spec.
2. `npm run generate`. The generator **fails loudly** if the spec stops matching what the SDK relies on: a dangling `$ref`, a duplicate `operationId`, a per-operation 405, a non-`ErrorResponse` error body, or a passcode endpoint that no longer says "Anonymous callers only".
3. `npm test`. `test/resources/coverage.test.ts` fails for any new operation without an SDK method, and replays every success and error example in the spec against the methods.
4. Add methods in `src/resources/` and update `CHANGELOG.md`.

### Why `tools/codegen/` has its own `package.json`

The SDK is built and typechecked with TypeScript 7, whose npm package no longer ships the JavaScript compiler API. openapi-typescript needs that API (peer `typescript ^5`), and npm can't give a peer dependency its own nested version. So the generator lives in `tools/codegen/` with its own lockfile (openapi-typescript and TypeScript 5.9), and `npm run generate` installs it first. Nothing from it ends up in the package.

### Live tests

Create a gitignored `.env.staging` in the repo root (every `.env*` file is ignored):

```
PAYPOSSIBLE_STAGING_TOKEN=...      # an API token
PAYPOSSIBLE_STAGING_USERNAME=...   # a login, for the JWT tests
PAYPOSSIBLE_STAGING_PASSWORD=...
```

`npm run test:live` then runs read-only calls against staging: the current user, the catalog, a counted and paginated lead list, a 404, and JWT login, verification and refresh. A group is skipped when its credentials are missing. The JWT tests log in once per run, to stay clear of the 5-failure lockout. They also check that a JWT's `exp` is about an hour away, which auto-refresh depends on, and do a real refresh through `JwtRefresher` (with its clock set ahead, since a fresh token is outside any allowed leeway).

Last run against staging on 2026-12-13: the JWT tests passed. The token's `exp` is about an hour after login, and its claims are `exp`, `iat`, `jti`, `orig_iat`, `user_id` and `username`. The token tests passed earlier the same day.

## Layout

```
spec/openapi.json       the API spec: the source of truth
tools/codegen/          generator (isolated install, see above)
src/generated/          generated types and the operations table; don't edit
src/core/               runtime: HTTP, auth, JWT refresh, errors, retries, pagination, tasks, money
src/resources/          one method per operation, grouped by domain (plus flows.ts)
src/flows/              multi-step helpers built from resource methods (client.flows)
src/client.ts           the PayPossible class
src/webhooks.ts         statusChanged parsing and retrieval
test/                   mirrors src/; *.test-d.ts are type assertions
examples/               runnable scripts (npm run build first)
```

## Releasing

Releases are published to npm by the **Release** workflow (`.github/workflows/release.yml`) when a GitHub Release is published. Nobody runs `npm publish` by hand.

1. **Bump the version in a PR.** Set `version` in `package.json` and `src/version.ts` (a test keeps them in step), and change the `## [x.y.z] - Unreleased` heading in `CHANGELOG.md` to today's date. Merge once CI is green.
2. **Optionally**, run `npm run test:live` against staging.
3. **Publish a GitHub Release.** Go to _Releases → Draft a new release_, create the tag `vx.y.z` on `main`, title it `vx.y.z`, and paste the version's `CHANGELOG.md` section as the notes. For a pre-release version (`x.y.z-beta.1`, `-rc.1`, ...), tick _Set as a pre-release_. Then publish it.
4. **The workflow does the rest:**
   - It checks that the tag is `v` + the `package.json` version, that `CHANGELOG.md` has a `## [x.y.z]` heading, and that the pre-release box matches the version.
   - It runs the full CI.
   - It publishes to npm with provenance: pre-releases under the `next` dist-tag, everything else under `latest`.

   If the version is already on npm, the publish step is skipped, so re-running a release is safe. If a check fails, nothing is published. Fix the problem, delete the Release and its tag, and publish again.

You can try the checks locally before releasing:

```sh
RELEASE_TAG=v0.1.0 RELEASE_PRERELEASE=false .github/scripts/verify-release.sh
```

### One-time npm setup

The workflow publishes with npm **trusted publishing** (OIDC): npm trusts this repository's release workflow directly, so no npm token is stored in GitHub. To set it up:

1. The npm organisation `paypossible` must exist and own the `@paypossible` scope.
2. npm only allows a trusted publisher on a package that already exists, so the **first** version is published by hand, from a clean checkout of its release tag, logged in to npm with 2FA:

   ```sh
   git checkout v0.1.0 && npm ci && npm publish --access public
   ```

   (`prepublishOnly` runs the full CI first.)
3. On npmjs.com, open the package's _Settings → Trusted publishing_ and add a GitHub Actions publisher: owner `paypossible`, repository `paypossible-js`, workflow `release.yml`, no environment.
4. In the same settings, under _Publishing access_, choose **"Require two-factor authentication and disallow tokens"**. The workflow is then the only way to publish.

The workflow needs npm 11.5.1 or later for trusted publishing (Node 24 includes it) and fails with a clear message if the runner's npm is older.

## Design notes

These record what the spec requires and why the SDK behaves as it does. Read them before changing `src/core/`.

### The operations table drives everything

`tools/codegen/operations-meta.ts` turns the spec into `src/generated/operations.ts`. For each operation it records the method, path, path params, auth mode, body requirement, success statuses, 400 shape and error codes, with shared `components.responses` resolved. `HttpClient` reads behaviour from this table, never from the method that calls it, and every resource method's types come from the generated `operations` interface. So a method wired to the wrong operation fails to compile, or, when the types happen to coincide, fails the coverage test.

### Four auth modes

The `security` arrays give three groups. The descriptions add a fourth:

| Mode            | Operations                                                                              | Credentials                                                                                                           |
| --------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `required`      | 71                                                                                      | sent; without them the server answers 401 `not_authenticated`                                                         |
| `optional`      | 7 (`createLead`, `createCart`, `createUser`, the `validate*` endpoints, `confirmEmail`) | sent when configured. Invalid ones still get 401                                                                      |
| `ignored`       | 9 (`tokens.*`, catalog, merchant search and as-low-as)                                  | never sent; the server ignores them                                                                                   |
| `anonymousOnly` | 3 (`otp.*`)                                                                             | never sent; the server answers 403 `permission_denied` if any are present, even though `security` marks them optional |

For the last two modes, an `Authorization` header is removed even if it was set through `defaultHeaders` or per-request headers.

### Errors

- Every 4xx and 5xx body except 400 is an `ErrorResponse`, `{detail, code}`. 405 isn't listed per operation, but any path can return it.
- A 400 comes in three forms: field errors or `parse_error` (the 37 operations with a body); field errors only (the 15 lists, for bad query params, plus `pingLead` and `validateLead`); and `ErrorResponse` only (`createLoanOrder`: `loan_declined`, `loan_locked`). At runtime the SDK checks the body: a string `detail` plus a string `code` means `ErrorResponse`.
- `ValidationErrors` is recursive. Nested objects nest, lists hold one entry per item (`{}` when an item has no errors), and `non_field_errors` can appear at any level. **Trap:** an input field can be named `code` (`OTPVerify.code`, merchant codes), so a `FieldError` is recognised by a string `code` _and_ a string `message`, never by the presence of `code` alone.
- Messages never include URLs (paths can hold email addresses), headers or bodies.
- `PayPossibleError.is()` checks a `Symbol.for` brand, so it works across duplicate ESM and CJS copies, where `instanceof` fails.

### Retries

A 429 means the request wasn't processed, so any method is retried after `Retry-After` (seconds or an HTTP date). If that is over 60 seconds, the `RateLimitError` is thrown instead. 500, 502, 503 and 504 and connection errors are retried only on `GET`, `PUT` and `DELETE`, with exponential backoff (500 ms doubling to 8 s, with jitter), and never on `POST` or `PATCH`. Timeouts and the caller's own aborts are never retried. `parseRetryAfter` only treats a value with letters as a date, because `Date.parse('-5')` reads it as a year.

### Pagination

`next` and `previous` are absolute URLs that keep the filters. The SDK takes **only their query string** and sends it to the operation's own path on the configured `baseUrl`, so a link can never send credentials to another host. `count` is only computed on the first page, and a cursor belongs to its `ordering`. `PagePromise` extends `Promise`, with `Symbol.species` set to `Promise` so `then` returns plain promises. It is awaitable (first page) and async-iterable (all items).

### JWT auto-refresh

`JwtRefresher` decodes `exp` without verifying the token, which is the server's job (confirmed on staging: JWTs carry `exp`, plus `orig_iat`, which is most likely the login time the server's 7-day refresh window is measured from), and refreshes within the leeway (default 300 s). Concurrent requests share one refresh. The refresh calls `refreshToken`, which is `ignored`-auth, so refreshing never asks for credentials and can't recurse.

When a refresh fails:

- A token that hasn't expired keeps being used.
- Once it has expired, `JwtRefreshError` is thrown before sending a request that would only get a 401.
- `refresh_expired`, `token_expired` and `token_invalid` stop further attempts; other failures are retried on the next request.
- A refresh is attempted even past `exp`, to tolerate clock skew.

`autoRefresh` together with a token _function_ is rejected, because the caller owns that token. If `onTokenRefreshed` throws, the error propagates but the new token is kept.

### Background tasks and webhooks

`getTask` never reports results, and unknown or expired ids report `queued` forever. So `tasks.wait` needs a timeout, polls no faster than every 2 s (as the spec asks), and returns a `failed` task rather than throwing it. `ping` and `refresh` return the object as it was before the work.

Webhooks aren't signed, so `parseStatusWebhook` only checks the shape. It keeps known fields only and never echoes the body in errors. Handlers should act on the object that `retrieveSubject` fetches.

### Flows

`client.flows` helpers run several operations in a row. They call only the public resource methods, never `HttpClient`, so they get the same auth, retry and error behaviour as an integrator's own code. Each flow is a `run*` function in `src/flows/` built on `FlowRun` (`src/flows/run.ts`), which holds the options, the current step and the records read so far. `FlowRun` has four parts:

- `enter` reports steps.
- `keep` records what was read.
- `waitFor` waits on a task and then polls its record.
- `guard` turns any failure into a `FlowError`.

A stage shared between flows takes a `StageRun<Steps>`, limited to the steps it enters. `settleLead` is one: both prequalification flows use it.

- **Outcomes are returned and failures are thrown.** A flow returns the outcomes an integrator branches on: approved and declined for prequalification, and submitted, declined and action_required for `acceptOffer`. Every other failure, an abort included, is a `FlowError` that names the flow and step and carries the records. Without them, retrying could duplicate a lead, a cart or an application.
- **Skip what's done, and never repeat a create or an apply.** `POST`s aren't retried. A flow reads the current state and skips finished steps, so the way to resume is to run it again: `prequalify({ leadId })`, `prequalifyCart` with `cartId`, or `acceptOffer` with the same offer. `copyLead` and `createLoanOrder` return the pending record instead of a new one. `createLoanOrder` doesn't cover an order that is already approving, so `acceptOffer` lists the loan's open orders first.
- **Read the record for the outcome, not the task.** A task can finish with its record still busy: a lead still `processing` (a second ping's task skips leads that are no longer pending), or an offer still `applying`. `waitFor` polls the record after the task, until a per-wait deadline. `acceptOffer` doesn't wait for the order to be approved, because the lender usually waits for the customer at `approval_url`.
- **Roles.** `createLead` gives the applicant's JWT to anonymous callers and to the merchant's staff. Only `prequalify` uses it, and only when the client has no `auth` at all, so a business client never changes who is calling. `sendOrder` needs the business, and `approveOrder` needs the customer (or an admin of a merchant that doesn't contact customers). `acceptOffer` uses one client and lets a 403 surface at its step.
- **Error messages** come from SDK errors, which never hold URLs, headers or bodies. A cause from outside the SDK contributes only its `name`. Stop reasons name statuses, never personal data.

### Generated types

- `defaultNonNullable: false` keeps fields that have defaults optional in request bodies (`LeadCreate.agree?`).
- `emptyObjectsUnknown: true` types free-form objects (`apply_fields`, `ping_fields`, SDK params) as `Record<string, unknown>` instead of an unreadable `Record<string, never>`.
- `RequestBody<Id>` needs a `[T] extends [never]` guard, because `infer` on `never` gives `unknown`.
- `as const satisfies` defeats declaration inference under `isolatedDeclarations`, so the table is plain `as const` with a type-level conformance check.
