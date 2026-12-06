/** Offline-only merchant reliability simulator. No wallet, RPC, facilitator or network calls. */
export class InMemoryIdempotencyStore {
  #records = new Map();
  async claim(key, value) {
    if (!key) throw new Error('idempotency key is required');
    if (this.#records.has(key)) return { claimed: false, existing: structuredClone(this.#records.get(key)) };
    const record = structuredClone({ ...value, status: 'CLAIMED' });
    this.#records.set(key, record);
    return { claimed: true, existing: structuredClone(record) };
  }
  async update(key, patch) {
    if (!this.#records.has(key)) throw new Error('unknown idempotency key');
    const next = { ...this.#records.get(key), ...patch };
    this.#records.set(key, next);
    return structuredClone(next);
  }
  async get(key) { const value = this.#records.get(key); return value ? structuredClone(value) : null; }
}

/** Atomically claims an idempotency key before fulfillment. Store must provide atomic claim semantics. */
export async function fulfillOnce({ store, idempotencyKey, paymentId, settlementState, fulfill }) {
  if (!store || typeof store.claim !== 'function' || typeof store.update !== 'function') throw new Error('store must implement claim() and update()');
  if (typeof fulfill !== 'function') throw new Error('fulfill must be a function');
  if (settlementState !== 'CONFIRMED') return { fulfilled: false, reason: 'PAYMENT_NOT_CONFIRMED' };
  const claim = await store.claim(idempotencyKey, { paymentId });
  if (!claim.claimed) return { fulfilled: false, reason: 'DUPLICATE_BLOCKED', existing: claim.existing };
  try {
    const result = await fulfill();
    await store.update(idempotencyKey, { status: 'FULFILLED' });
    return { fulfilled: true, result };
  } catch (error) {
    await store.update(idempotencyKey, { status: 'FULFILLMENT_ERROR', error: String(error?.message || error) });
    throw error;
  }
}

export function retrySchedule({ maxAttempts = 4, baseDelayMs = 250, maxDelayMs = 4000 } = {}) {
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1) throw new Error('maxAttempts must be a positive integer');
  if (!Number.isFinite(baseDelayMs) || !Number.isFinite(maxDelayMs)) throw new Error('delays must be finite numbers');
  if (baseDelayMs < 0 || maxDelayMs < 0) throw new Error('delays cannot be negative');
  return Array.from({ length: maxAttempts }, (_, index) => Math.min(baseDelayMs * (2 ** index), maxDelayMs));
}

export class WebhookDeduplicator {
  #seen = new Set();
  accept(eventId) {
    if (!eventId) throw new Error('eventId is required');
    if (this.#seen.has(eventId)) return false;
    this.#seen.add(eventId);
    return true;
  }
}

/** Models an uncertain settlement response; intentionally never assumes timeout means failure. */
export function simulateSettlement({ phase, transactionHash = null }) {
  if (phase === 'before_broadcast_timeout') return { outcome: 'UNKNOWN', transactionHash: null, mayRetryNewPayment: false };
  if (phase === 'after_broadcast_timeout') return transactionHash
    ? { outcome: 'PENDING_RECONCILIATION', transactionHash, mayRetryNewPayment: false }
    : { outcome: 'UNKNOWN', transactionHash: null, mayRetryNewPayment: false };
  if (phase === 'confirmed') return { outcome: 'CONFIRMED', transactionHash, mayRetryNewPayment: false };
  if (phase === 'definitive_failure') return { outcome: 'FAILED', transactionHash: null, mayRetryNewPayment: false };
  throw new Error(`unsupported simulation phase: ${phase}`);
}
