import { InMemoryIdempotencyStore, fulfillOnce, simulateSettlement, retrySchedule } from '../src/simulation.js';

const store = new InMemoryIdempotencyStore();
const settlement = simulateSettlement({ phase: 'after_broadcast_timeout', transactionHash: '0x-demo-tx-hash' });
console.log('Settlement result:', settlement);
console.log('Safe action: reconcile the existing transaction; do not create a fresh payment.');
console.log('Example retry schedule (for retryable non-payment operations only):', retrySchedule({ maxAttempts: 4, baseDelayMs: 250, maxDelayMs: 2000 }));

const blocked = await fulfillOnce({
  store, idempotencyKey: 'demo-order-001', paymentId: 'demo-payment-001',
  settlementState: settlement.outcome, fulfill: async () => 'deliver access',
});
console.log('Fulfillment while settlement is ambiguous:', blocked);

const confirmed = await fulfillOnce({
  store, idempotencyKey: 'demo-order-001', paymentId: 'demo-payment-001',
  settlementState: 'CONFIRMED', fulfill: async () => 'deliver access',
});
console.log('Fulfillment after confirmed settlement:', confirmed);

const duplicate = await fulfillOnce({
  store, idempotencyKey: 'demo-order-001', paymentId: 'demo-payment-001',
  settlementState: 'CONFIRMED', fulfill: async () => 'deliver access again',
});
console.log('Repeated fulfillment attempt:', duplicate);
