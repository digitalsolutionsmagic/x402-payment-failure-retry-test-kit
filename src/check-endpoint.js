#!/usr/bin/env node
import { decodePaymentRequired, validateChallenge } from "./policy.js";
const target = process.argv[2];
if (!target) {
  console.error("Usage: npm run check -- https://your-api.example/paid-resource");
  process.exit(2);
}
try {
  const response = await fetch(target, { method: "GET", redirect: "manual", headers: { Accept: "application/json" } });
  console.log(`HTTP status: ${response.status}`);
  if (response.status !== 402) throw new Error("Unpaid request did not return HTTP 402");
  const header = response.headers.get("payment-required");
  if (!header) throw new Error("HTTP 402 response has no PAYMENT-REQUIRED header");
  const challenge = decodePaymentRequired(header);
  const result = validateChallenge(challenge);
  if (!result.ok) throw new Error(result.errors.join("; "));
  console.log(`PASS: structurally valid challenge; ${result.accepts.length} payment option(s).`);
  console.log("No payment was signed or sent. This is not a full protocol conformance test.");
} catch (e) {
  console.error(`FAIL: ${e.message}`);
  process.exit(1);
}
