export function decodePaymentRequired(value) {
  if (!value || typeof value !== "string") throw new Error("Missing PAYMENT-REQUIRED header");
  let decoded;
  try { decoded = Buffer.from(value, "base64").toString("utf8"); }
  catch { throw new Error("PAYMENT-REQUIRED is not valid base64"); }
  try { return JSON.parse(decoded); }
  catch { throw new Error("PAYMENT-REQUIRED does not contain valid JSON"); }
}

export function validateChallenge(challenge, expected = {}) {
  const errors = [];
  if (!challenge || typeof challenge !== "object" || Array.isArray(challenge)) {
    return { ok: false, errors: ["Challenge must be a JSON object"], accepts: [] };
  }
  const accepts = Array.isArray(challenge.accepts) ? challenge.accepts : [];
  if (!accepts.length) errors.push("Challenge has no accepts[] payment options");
  const matching = accepts.filter(o =>
    o && (!expected.network || o.network === expected.network) &&
    (!expected.asset || String(o.asset || "").toLowerCase() === expected.asset.toLowerCase())
  );
  if (expected.network && !matching.length) errors.push(`No payment option matches network ${expected.network}`);
  if (expected.asset && !matching.length) errors.push(`No payment option matches asset ${expected.asset}`);
  for (const o of accepts) {
    if (!o || typeof o !== "object") { errors.push("An accepts[] entry is not an object"); continue; }
    if (!o.scheme) errors.push("A payment option is missing scheme");
    if (!o.network) errors.push("A payment option is missing network");
    if (typeof o.payTo !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(o.payTo)) errors.push("A payment option has an invalid payTo address");
  }
  return { ok: errors.length === 0, errors, accepts, matching };
}
