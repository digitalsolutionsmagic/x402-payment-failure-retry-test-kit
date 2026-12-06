/**
 * Deterministic, offline simulation helpers for merchant-side x402 recovery logic.
 * No network requests, wallet signing, transaction submission or settlement occur here.
 */

export function classifySettlementOutcome({ responseReceived, transactionHash, confirmed }) {
  if (confirmed === true) return "CONFIRMED";
  if (confirmed === false && responseReceived === true) return "FAILED";
  if (!responseReceived && transactionHash) return "PENDING_RECONCILIATION";
  if (!responseReceived) return "UNKNOWN";
  return "UNKNOWN";
}

/** Decide whether an application may safely retry after a settlement timeout. */
export function decideRetry({ outcome, samePayloadAvailable, idempotencyStoreAvailable, priorAttemptRecorded }) {
  if (outcome === "CONFIRMED") return { action: "FULFILL_ONCE", reason: "Settlement is confirmed." };
  if (outcome === "PENDING_RECONCILIATION") return { action: "RECONCILE_ONLY", reason: "A transaction hash exists; check its status before any new settlement." };
  if (outcome === "UNKNOWN") {
    if (!samePayloadAvailable || !idempotencyStoreAvailable || !priorAttemptRecorded) {
      return { action: "STOP_AND_ESCALATE", reason: "Outcome is ambiguous and safe deduplication cannot be established." };
    }
    return { action: "RETRY_SAME_PAYLOAD_ONLY", reason: "Retry only with the identical payload and a durable idempotency record." };
  }
  if (outcome === "FAILED") return { action: "RETURN_PAYMENT_FAILURE", reason: "A definitive failure response was received." };
  return { action: "STOP_AND_ESCALATE", reason: "Unrecognized settlement state." };
}

/** Small reference state machine for one logical payment. */
export class PaymentRecoveryRecord {
  constructor(paymentId) {
    if (!paymentId || typeof paymentId !== "string") throw new Error("paymentId is required");
    this.paymentId = paymentId;
    this.state = "CREATED";
    this.transactionHash = null;
    this.fulfilled = false;
    this.history = ["CREATED"];
  }
  move(next, details = {}) {
    const allowed = {
      CREATED: ["SUBMITTED", "FAILED"],
      SUBMITTED: ["PENDING_RECONCILIATION", "CONFIRMED", "FAILED", "UNKNOWN"],
      UNKNOWN: ["PENDING_RECONCILIATION", "CONFIRMED", "FAILED"],
      PENDING_RECONCILIATION: ["CONFIRMED", "FAILED", "UNKNOWN"],
      CONFIRMED: ["FULFILLED"], FAILED: [], FULFILLED: []
    };
    if (!allowed[this.state]?.includes(next)) throw new Error(`Invalid transition: ${this.state} -> ${next}`);
    if (details.transactionHash) this.transactionHash = details.transactionHash;
    if (next === "FULFILLED" && this.fulfilled) throw new Error("Duplicate fulfillment blocked");
    this.state = next;
    if (next === "FULFILLED") this.fulfilled = true;
    this.history.push(next);
    return this.snapshot();
  }
  snapshot() {
    return { paymentId: this.paymentId, state: this.state, transactionHash: this.transactionHash, fulfilled: this.fulfilled, history: [...this.history] };
  }
}

/** Fail-closed means no protected resource is released unless payment is confirmed. */
export function mayFulfill({ settlementState, failOpen = false }) {
  if (settlementState === "CONFIRMED") return { allow: true, reason: "Payment confirmed." };
  if (failOpen) return { allow: true, reason: "FAIL-OPEN POLICY: resource released without confirmed settlement." };
  return { allow: false, reason: "Fail-closed: resource withheld until settlement is confirmed." };
}
