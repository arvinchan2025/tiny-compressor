/**
 * A5 — Workspace FIFO queue (pure, immutable).
 *
 * Pure functions over the frozen `QueueState` (product decisions D15/D16):
 *  - FIFO order in `batchIds`;
 *  - at most ONE active batch (`activeBatchId`);
 *  - terminal state of the active batch triggers the next waiting batch
 *    (auto-continue);
 *  - cancelling a waiting batch must not affect other batches;
 *  - cancelling the active batch preserves completed results and advances the
 *    queue (handled by the runner + `advanceAfterTerminal`).
 *
 * All functions are pure and immutable: they never mutate the input and return
 * a new object when a change occurs.
 */

import type { QueueState } from './types';

/**
 * Append a batch id to the END of the FIFO queue.
 *
 * Idempotent: if `batchId` is already queued, the same queue reference is
 * returned. Never touches `activeBatchId`.
 */
export function enqueueBatch(queue: QueueState, batchId: string): QueueState {
  if (queue.batchIds.includes(batchId)) {
    return queue;
  }
  return {
    batchIds: [...queue.batchIds, batchId],
    activeBatchId: queue.activeBatchId,
  };
}

/**
 * Promote the head of the queue to active, but only when idle.
 *
 * If `activeBatchId === null` and `batchIds` is non-empty, set
 * `activeBatchId = batchIds[0]`; otherwise return unchanged. This guarantees
 * the one-active invariant.
 */
export function promoteNext(queue: QueueState): QueueState {
  if (queue.activeBatchId === null && queue.batchIds.length > 0) {
    return {
      batchIds: queue.batchIds,
      activeBatchId: queue.batchIds[0] ?? null,
    };
  }
  return queue;
}

/**
 * Remove the current active batch and auto-continue to the next waiting batch.
 *
 * Removes `activeBatchId` from `batchIds` (if any) and then runs the
 * promote-next logic. If there is no active batch, returns unchanged.
 */
export function advanceAfterTerminal(queue: QueueState): QueueState {
  if (queue.activeBatchId === null) {
    return queue;
  }
  const batchIds = queue.batchIds.filter((id) => id !== queue.activeBatchId);
  return promoteNext({ batchIds, activeBatchId: null });
}

/**
 * Remove a WAITING batch from the queue (waiting-batch cancel).
 *
 * Removes `batchId` from `batchIds` ONLY if it is not the active batch; never
 * changes `activeBatchId`. If `batchId` is the active batch (or not queued),
 * returns unchanged — active cancellation is handled by the runner +
 * `advanceAfterTerminal`.
 */
export function dequeueWaiting(queue: QueueState, batchId: string): QueueState {
  if (queue.activeBatchId === batchId || !queue.batchIds.includes(batchId)) {
    return queue;
  }
  return {
    batchIds: queue.batchIds.filter((id) => id !== batchId),
    activeBatchId: queue.activeBatchId,
  };
}

/** Whether a batch id is currently queued (waiting or active). */
export function isQueued(queue: QueueState, batchId: string): boolean {
  return queue.batchIds.includes(batchId);
}

/** Number of waiting (non-active) batches in the queue. */
export function waitingCount(queue: QueueState): number {
  if (queue.activeBatchId === null) {
    return queue.batchIds.length;
  }
  return queue.batchIds.filter((id) => id !== queue.activeBatchId).length;
}
