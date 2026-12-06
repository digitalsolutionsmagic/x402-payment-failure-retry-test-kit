# x402 Payment Failure & Retry Test Kit for Base

**Test timeout recovery, duplicate-payment safeguards and fail-closed fulfillment logic in x402 services using USDC on Base.**

Brand: DSH DIGITAL SOLUTIONS HORIZON  
Version: 0.3.2  
Node.js: 20+  
Runtime dependencies: none  
License: MIT

## The problem this kit targets

A facilitator timeout during settlement does not prove that settlement failed. The transaction may already have been broadcast or confirmed. Blindly creating a new payment can cause duplicate charges; releasing a paid resource without confirmation can create unpaid access.

## Included

- Settlement outcome classifier: confirmed, failed, pending reconciliation, unknown.
- Retry decision helper that blocks unsafe fresh-payment retries.
- Reference payment recovery state machine.
- Fail-closed fulfillment guard.
- x402 `PAYMENT-REQUIRED` header decoder and structural challenge checks.
- Unpaid endpoint checker (one GET request; no payment attempt).
- 34 deterministic automated tests.
- GitHub Actions workflow and production test checklist.

## Quick start

```bash
npm test
```

To inspect an unpaid endpoint:

```bash
npm run check -- https://your-api.example/paid-resource
```

## What this kit does NOT do

It does not sign or send transactions, connect to wallets, contact a facilitator, reconcile a real transaction on Base, provide a persistent database, or guarantee protocol conformance. The state machine is a reference component that must be adapted and reviewed for your own server architecture.

## Intended buyer

Developers and small teams shipping x402-gated APIs, MCP tools or AI-agent services who need to test how their application behaves when payment settlement is delayed, interrupted or ambiguous.

## Mainnet reference values

Base mainnet CAIP-2 network identifier: `eip155:8453`  
USDC contract example: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`

Verify current details against official sources before production use.

## Test status

The included tests are local deterministic unit tests. No real facilitator, wallet, Base mainnet transaction, live merchant deployment or customer environment has been tested.

## Offline simulation lab (v0.3.2)
See [`docs/SIMULATION-LAB.md`](docs/SIMULATION-LAB.md) and [`docs/REFERENCE-LINKS.md`](docs/REFERENCE-LINKS.md) for runnable failure scenarios, protocol references and production limitations. Run `npm test` to execute the full offline suite. Run `node examples/simulate-payment-failure.js` to see the offline recovery flow.
