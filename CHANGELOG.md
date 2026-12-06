# Changelog

## 0.2.0
- Repositioned product around x402 settlement failure and retry safety.
- Added deterministic settlement outcome classification.
- Added safe retry decision logic.
- Added payment recovery state machine.
- Added fail-closed fulfillment guard.
- Added production failure matrix and integration guide.
- Expanded local test suite to 14 cases.

## 0.3.0
- Added offline settlement-failure simulation cases.
- Added in-memory idempotency adapter, duplicate fulfillment guard, webhook deduplicator and capped retry schedule.
- Added an executable end-to-end offline example and 14 simulation tests.
- Corrected package and README version metadata.
- Documented process-local storage and the crash window between side effects and persistence.
- No live Base, facilitator, wallet or mainnet testing is claimed.

## 0.3.1
- Corrected release metadata and test count.
- Added runnable offline walkthrough.
- Hardened retry delay validation and duplicate-claim return values.
- Added regression tests for non-finite delays and defensive copies.

## 0.3.2
- Hardened in-memory adapter cloning to prevent callers mutating stored records through returned objects.
- Made timeout-without-transaction-hash remain explicitly UNKNOWN.
- Removed automatic fresh-payment permission from definitive-failure simulation.
- Added adapter/callback validation and four regression tests.
- Added official protocol reference links and clarified that the kit complements rather than replaces facilitator implementations.
