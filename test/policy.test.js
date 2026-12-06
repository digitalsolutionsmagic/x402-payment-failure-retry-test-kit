import test from "node:test";
import assert from "node:assert/strict";
import { decodePaymentRequired, validateChallenge } from "../src/policy.js";
const challenge = {x402Version:2, accepts:[{scheme:"exact",network:"eip155:8453",asset:"0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",payTo:"0x1111111111111111111111111111111111111111"}]};
test("decode header",()=>assert.deepEqual(decodePaymentRequired(Buffer.from(JSON.stringify(challenge)).toString("base64")),challenge));
test("reject invalid JSON",()=>assert.throws(()=>decodePaymentRequired(Buffer.from("{").toString("base64"))));
test("accept Base USDC challenge",()=>assert.equal(validateChallenge(challenge,{network:"eip155:8453",asset:challenge.accepts[0].asset}).ok,true));
test("reject wrong network",()=>assert.equal(validateChallenge(challenge,{network:"eip155:1"}).ok,false));
test("reject malformed payTo",()=>{const c=structuredClone(challenge);c.accepts[0].payTo="bad";assert.equal(validateChallenge(c).ok,false);});
