import {
  enqueueBatch,
  promoteNext,
  advanceAfterTerminal,
  dequeueWaiting,
  isQueued,
  waitingCount,
} from '@/lib/image-processing/workspace/queue';
import { createQueueState } from '@/lib/image-processing/workspace/types';
import type { QueueState } from '@/lib/image-processing/workspace/types';

/**
 * A5 — Workspace FIFO queue tests.
 *
 * Covers: FIFO order, one-active invariant, auto-continue, waiting-cancel
 * isolation, idempotent enqueue, and input immutability.
 */

describe('enqueueBatch', () => {
  it('appends batch ids to the END of the FIFO queue', () => {
    let q = createQueueState();
    q = enqueueBatch(q, 'b1');
    q = enqueueBatch(q, 'b2');
    q = enqueueBatch(q, 'b3');
    expect(q.batchIds).toEqual(['b1', 'b2', 'b3']);
    expect(q.activeBatchId).toBeNull();
  });

  it('is idempotent: re-enqueueing an existing id returns the same reference', () => {
    let q = createQueueState();
    q = enqueueBatch(q, 'b1');
    const next = enqueueBatch(q, 'b1');
    expect(next).toBe(q);
    expect(next.batchIds).toEqual(['b1']);
  });

  it('does not touch activeBatchId', () => {
    const q: QueueState = { batchIds: ['b1'], activeBatchId: 'b1' };
    const next = enqueueBatch(q, 'b2');
    expect(next.activeBatchId).toBe('b1');
    expect(next.batchIds).toEqual(['b1', 'b2']);
  });

  it('is immutable: does not mutate the input', () => {
    const q = createQueueState();
    const before = JSON.stringify(q);
    enqueueBatch(q, 'b1');
    expect(JSON.stringify(q)).toBe(before);
  });
});

describe('promoteNext (one-active invariant)', () => {
  it('promotes the head of the queue when idle', () => {
    let q = createQueueState();
    q = enqueueBatch(q, 'b1');
    q = enqueueBatch(q, 'b2');
    const next = promoteNext(q);
    expect(next.activeBatchId).toBe('b1');
    expect(next.batchIds).toEqual(['b1', 'b2']);
  });

  it('does nothing when a batch is already active', () => {
    const q: QueueState = { batchIds: ['b1', 'b2'], activeBatchId: 'b1' };
    const next = promoteNext(q);
    expect(next).toBe(q);
    expect(next.activeBatchId).toBe('b1');
  });

  it('does nothing when the queue is empty', () => {
    const q = createQueueState();
    const next = promoteNext(q);
    expect(next).toBe(q);
    expect(next.activeBatchId).toBeNull();
  });

  it('is immutable: does not mutate the input', () => {
    let q = createQueueState();
    q = enqueueBatch(q, 'b1');
    const before = JSON.stringify(q);
    promoteNext(q);
    expect(JSON.stringify(q)).toBe(before);
  });
});

describe('advanceAfterTerminal (auto-continue)', () => {
  it('removes the active batch and promotes the next waiting batch', () => {
    const q: QueueState = { batchIds: ['b1', 'b2', 'b3'], activeBatchId: 'b1' };
    const next = advanceAfterTerminal(q);
    expect(next.batchIds).toEqual(['b2', 'b3']);
    expect(next.activeBatchId).toBe('b2');
  });

  it('clears the active batch when it was the last one', () => {
    const q: QueueState = { batchIds: ['b1'], activeBatchId: 'b1' };
    const next = advanceAfterTerminal(q);
    expect(next.batchIds).toEqual([]);
    expect(next.activeBatchId).toBeNull();
  });

  it('returns unchanged when there is no active batch', () => {
    let q = createQueueState();
    q = enqueueBatch(q, 'b1');
    const next = advanceAfterTerminal(q);
    expect(next).toBe(q);
  });

  it('is immutable: does not mutate the input', () => {
    const q: QueueState = { batchIds: ['b1', 'b2'], activeBatchId: 'b1' };
    const before = JSON.stringify(q);
    advanceAfterTerminal(q);
    expect(JSON.stringify(q)).toBe(before);
  });
});

describe('dequeueWaiting (waiting-cancel isolation)', () => {
  it('removes a waiting batch without affecting the active batch or others', () => {
    const q: QueueState = { batchIds: ['b1', 'b2', 'b3'], activeBatchId: 'b1' };
    const next = dequeueWaiting(q, 'b2');
    expect(next.batchIds).toEqual(['b1', 'b3']);
    expect(next.activeBatchId).toBe('b1');
  });

  it('returns unchanged when the target is the active batch', () => {
    const q: QueueState = { batchIds: ['b1', 'b2'], activeBatchId: 'b1' };
    const next = dequeueWaiting(q, 'b1');
    expect(next).toBe(q);
    expect(next.batchIds).toEqual(['b1', 'b2']);
    expect(next.activeBatchId).toBe('b1');
  });

  it('returns unchanged when the target is not queued', () => {
    const q: QueueState = { batchIds: ['b1'], activeBatchId: 'b1' };
    const next = dequeueWaiting(q, 'ghost');
    expect(next).toBe(q);
  });

  it('removes the only waiting batch when idle', () => {
    const q: QueueState = { batchIds: ['b1'], activeBatchId: null };
    const next = dequeueWaiting(q, 'b1');
    expect(next.batchIds).toEqual([]);
    expect(next.activeBatchId).toBeNull();
  });

  it('is immutable: does not mutate the input', () => {
    const q: QueueState = { batchIds: ['b1', 'b2'], activeBatchId: 'b1' };
    const before = JSON.stringify(q);
    dequeueWaiting(q, 'b2');
    expect(JSON.stringify(q)).toBe(before);
  });
});

describe('selectors', () => {
  it('isQueued reports queued (waiting or active) batches', () => {
    const q: QueueState = { batchIds: ['b1', 'b2'], activeBatchId: 'b1' };
    expect(isQueued(q, 'b1')).toBe(true);
    expect(isQueued(q, 'b2')).toBe(true);
    expect(isQueued(q, 'ghost')).toBe(false);
  });

  it('waitingCount counts only non-active batches', () => {
    const active: QueueState = { batchIds: ['b1', 'b2', 'b3'], activeBatchId: 'b1' };
    expect(waitingCount(active)).toBe(2);

    const idle: QueueState = { batchIds: ['b1', 'b2'], activeBatchId: null };
    expect(waitingCount(idle)).toBe(2);

    expect(waitingCount(createQueueState())).toBe(0);
  });
});
