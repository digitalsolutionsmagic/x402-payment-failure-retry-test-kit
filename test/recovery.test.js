import test from "node:test";
import assert from "node:assert/strict";
import { classifySettlementOutcome, decideRetry, PaymentRecoveryRecord, mayFulfill } from "../src/recovery.js";

test("confirmed settlement is classified as confirmed", () => assert.equal(classifySettlementOutcome({responseReceived:true, confirmed:true}), "CONFIRMED"));
test("timeout with transaction hash requires reconciliation", () => assert.equal(classifySettlementOutcome({responseReceived:false, transactionHash:"0xabc"}), "PENDING_RECONCILIATION"));
test("timeout without transaction hash is ambiguous", () => assert.equal(classifySettlementOutcome({responseReceived:false}), "UNKNOWN"));
test("never create a fresh payment on ambiguous outcome without durable dedupe", () => assert.equal(decideRetry({outcome:"UNKNOWN", samePayloadAvailable:false, idempotencyStoreAvailable:false, priorAttemptRecorded:false}).action, "STOP_AND_ESCALATE"));
test("only identical payload retry with durable record can be considered", () => assert.equal(decideRetry({outcome:"UNKNOWN", samePayloadAvailable:true, idempotencyStoreAvailable:true, priorAttemptRecorded:true}).action, "RETRY_SAME_PAYLOAD_ONLY"));
test("pending settlement is reconcile-only", () => assert.equal(decideRetry({outcome:"PENDING_RECONCILIATION"}).action, "RECONCILE_ONLY"));
test("confirmed payment can be fulfilled once", () => { const r = new PaymentRecoveryRecord("pay-001"); r.move("SUBMITTED"); r.move("CONFIRMED", {transactionHash:"0x123"}); r.move("FULFILLED"); assert.equal(r.snapshot().fulfilled, true); assert.throws(() => r.move("FULFILLED"), /Invalid transition/); });
test("fail-closed blocks fulfillment until confirmed", () => { assert.equal(mayFulfill({settlementState:"UNKNOWN"}).allow, false); assert.equal(mayFulfill({settlementState:"CONFIRMED"}).allow, true); });
test("fail-open behavior is explicitly flagged", () => { const r = mayFulfill({settlementState:"UNKNOWN", failOpen:true}); assert.equal(r.allow, true); assert.match(r.reason, /FAIL-OPEN/); });
