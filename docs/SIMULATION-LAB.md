# Offline Simulation Lab

Run `npm test` with Node.js 20 or newer. Run `node examples/simulate-payment-failure.js` for a short end-to-end console walkthrough. These tests are deterministic and offline. They do not connect to Base, Base Sepolia, a wallet, a facilitator, or a merchant endpoint and do not create transactions.

## Scenarios covered
- Timeout before broadcast: outcome stays `UNKNOWN`; do not issue a fresh payment blindly.
- Timeout after broadcast with a transaction hash: `PENDING_RECONCILIATION`; reconcile before any new settlement.
- Definitive failure is distinct from an ambiguous timeout.
- Fulfillment is gated on confirmed settlement.
- Duplicate and concurrent fulfillment claims using the in-memory adapter.
- Duplicate webhook event IDs.
- Capped exponential retry schedule and invalid-delay validation.
- Defensive-copy behavior for duplicate idempotency claims.

## Critical production limitation
`InMemoryIdempotencyStore` is process-local and loses state on restart. It is a teaching/test adapter, **not** safe for multi-instance production. Replace it with a durable database implementation whose unique constraint/transaction makes `claim()` atomic across all workers. Also make fulfillment itself idempotent or transactional: a crash between an external side effect and recording `FULFILLED` cannot be solved by an in-memory claim alone.

The simulator deliberately does not infer that a timeout means payment failure. For real x402 flows, reconcile using the transaction/facilitator state and the current official protocol guidance before deciding whether another settlement attempt is safe.
