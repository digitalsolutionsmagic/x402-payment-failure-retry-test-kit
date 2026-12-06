# Production failure matrix

| Case | Simulated condition | Safe expected behavior |
|---|---|---|
| F01 | Facilitator confirms settlement | Mark confirmed; fulfill once |
| F02 | Timeout but transaction hash exists | Reconcile transaction; do not create a new payment |
| F03 | Timeout with no hash or response | Mark unknown; stop or retry identical payload only with durable deduplication |
| F04 | Explicit terminal failure response | Return payment failure |
| F05 | Duplicate callback or retry | Never fulfill twice |
| F06 | Facilitator unavailable | Fail closed; do not release protected resource |
| F07 | Application configured fail-open | Explicitly identify unpaid-access risk |
| F08 | Client disconnects after settlement | Recover from durable payment record before deciding fulfillment |

## Not implemented in this starter

- Real chain receipt lookup and confirmation depth
- Real facilitator `/verify` and `/settle` integration
- Database-backed idempotency store
- Distributed lock / concurrent duplicate request tests
- Multi-replica reconciliation
- Load, chaos, RPC outage and latency tests
- End-to-end Base Sepolia or mainnet integration tests

Do not market deferred cases as implemented.
