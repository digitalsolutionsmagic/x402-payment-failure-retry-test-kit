# Integration guide

1. Run `npm test` and inspect the reference state machine.
2. Map your server's real payment lifecycle to the states in `src/recovery.js`.
3. Persist payment ID, payload fingerprint, transaction hash, state and fulfillment marker in a durable store.
4. On settlement timeout, classify the result as pending or unknown. Never assume failure solely from a timeout.
5. If a transaction hash exists, reconcile it on chain before any retry.
6. If no definitive result exists, fail closed. Only retry an identical payload if your facilitator contract and durable idempotency design make that safe.
7. Make fulfillment idempotent: one logical payment may release one resource once.
8. Add integration tests against Base Sepolia and your actual facilitator before production use.

The package is a test starter, not a plug-in production middleware.
