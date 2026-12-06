# Protocol references

This kit is an independent QA starter, not an official x402 component. Use the current official documentation as the source of truth for production behavior.

- [x402 facilitator documentation](https://github.com/x402-foundation/x402/blob/main/docs/core-concepts/facilitator.md): documents `settlement_pending`, transaction-hash reconciliation and the `PendingSettlementStore` interface.
- [x402 issue #4253](https://github.com/x402-foundation/x402/issues/4253): discusses ambiguous facilitator availability and the risk of sequential settle retries.
- [x402 facilitator guide for Go](https://github.com/x402-foundation/x402/blob/main/go/FACILITATOR.md): describes facilitator-side pending-settlement and duplicate-settlement controls.

The examples in this package do not replace those implementations and do not claim live chain conformance.
