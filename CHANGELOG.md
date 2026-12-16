# Changelog

All notable changes to `@paypossible/sdk` are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [0.2.0] - 2026-12-16

Flows: prequalification, cart checkout and offer acceptance, each in one call.

### Added

- `client.flows`, helpers that run multi-step sequences in one call:
  - `prequalify()` creates a lead (or resumes one by `leadId`), validates it, pings the lenders, waits for the outcome, and returns `approved` with every offer, or `declined`. On a client without credentials, it continues with the applicant's JWT from the createLead response.
  - `prequalifyCart()` prequalifies a cart for an applicant prequalified before. It creates the cart (or takes `cartId`), copies the earlier lead, attaches the cart, and settles the copy like `prequalify`.
  - `acceptOffer()` applies for an offer, finds the loan and its order (from the lead's cart, or created and filled in from `order`), sends and approves the order, and returns it with `approvalUrl`. Lender declines and steps only the customer can take come back as `declined` and `action_required`.
- `FlowError`, thrown by every flow for anything other than its outcomes. It has the failing `flow` and `step`, the records read so far (`lead`, `cart`, `offer`, `loan`, `order`, `task`), the original error as `cause`, and `fieldErrors()`.

## [0.1.1] - 2026-12-13

The first release published by the Release workflow, with npm provenance.

### Fixed

- `npm publish --dry-run` no longer fails in `prepublishOnly`: the package check (`attw --pack`) now creates its tarball even during a dry run.
- The Release workflow skips publishing when the version is already on npm, so re-running a release, or creating a GitHub Release for a version published by hand, no longer fails.

## [0.1.0] - 2026-12-13

The first release: a client for the PayPossible v2 API.

### Added

- `PayPossible` client covering all 90 operations of the v2 API, in 19 namespaces (`leads`, `offers`, `loans`, `orders`, `carts`, `products`, `users`, ...). Types are generated from the OpenAPI spec.
- Token and JWT authentication. `withAuth()` swaps credentials, and opt-in JWT `autoRefresh` takes an `onTokenRefreshed` callback. Credentials are never sent to public or passcode endpoints.
- Cursor pagination: `await` a list for its first page, `for await` over every item, or `.pages()`.
- Typed errors for each status. `ValidationError.fieldErrors()` flattens nested field errors, and `isAPIError(err, code)` narrows by code.
- Retries for rate limits on any method, and for server and network errors on `GET`, `PUT` and `DELETE` only. Also per-request `signal`, `timeout`, `headers` and `maxRetries`.
- `tasks.wait()` for background work, and `parseStatusWebhook()` and `webhooks.retrieveSubject()` for the `statusChanged` webhook.
- `money()` and `isMoney()` helpers.
- ESM and CommonJS builds with no runtime dependencies, for Node 22+, browsers and edge runtimes.
