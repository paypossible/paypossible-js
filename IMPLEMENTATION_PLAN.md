## Stage 1: Error and types
**Goal**: `PrequalificationError` and the prequalify types in `src/flows/prequalify.ts`.
**Success Criteria**: `fieldErrors()`, `validationError`, message format and `PayPossibleError.is()` work.
**Tests**: `test/flows/prequalify.test.ts` (error section).
**Status**: In Progress

## Stage 2: Happy paths
**Goal**: `runPrequalification` for create → validate → ping → wait → approved / declined.
**Success Criteria**: Returns the outcome with every offer; sends the expected request sequence.
**Tests**: approved (two pages of offers), declined (no offers request), `onStep` order.
**Status**: Not Started

## Stage 3: Failure and edge paths
**Goal**: Wrap every failure with its step and the last known lead; anonymous token switch; resume by `leadId`.
**Success Criteria**: Each case in the plan's Verification list passes.
**Tests**: validation/ping failures, task failed, timeouts, processing poll, abort, unexpected status, anonymous switch, resume.
**Status**: Not Started

## Stage 4: Wire-up and docs
**Goal**: `client.flows`, exports, coverage count, type tests, README, example, CHANGELOG, CONTRIBUTING.
**Success Criteria**: `npm run ci` passes.
**Tests**: coverage count, `types.test-d.ts`.
**Status**: Not Started
