/**
 * A6 — Batch reprocessing (B4).
 *
 * Pure functions over the frozen `Batch`/`FileResult`/`BatchSettingsModel`.
 * Product rules:
 *  - Retry Failed uses the same settings as the failed attempt (via
 *    `settingsSnapshot`);
 *  - reprocess-selected can use changed settings;
 *  - ONLY selected files are reprocessed;
 *  - old success retained during reprocessing;
 *  - a NEW failure does not erase the previous successful result;
 *  - missing originals trigger reselection (UI concern; this module never
 *    substitutes another file's data).
 *
 * Because the frozen runner re-runs only files whose result.status ===
 * 'pending', reprocessing = resetting the selected files' results to pending
 * (and applying per-file overrides), while returning the OLD results of those
 * files as "retained" so the UI can show them during the run and restore them
 * if the new attempt fails.
 */

import type { Batch, BatchStatus, FileResult } from './types';
import { setFileOverride } from './settings';

/** Result of preparing a reprocessing run. */
export interface ReprocessPrep {
  /** The new batch to run (selected results detached, status 'queued'). */
  batch: Batch;
  /** The previous results of the reprocessed files (for UI + restore). */
  retained: FileResult[];
}

/**
 * Derive a truthful `BatchStatus` from final result counts.
 *
 * Mirrors the runner's derivation rule: any cancelled → 'cancelled'; all
 * completed → 'completed'; none completed and at least one failed →
 * 'fully-failed'; some completed and some failed → 'partially-failed'; empty →
 * 'completed'.
 */
export function deriveBatchStatus(results: FileResult[]): BatchStatus {
  if (results.length === 0) {
    return 'completed';
  }
  if (results.some((r) => r.status === 'cancelled')) {
    return 'cancelled';
  }
  const completed = results.filter((r) => r.status === 'completed').length;
  if (completed === results.length) {
    return 'completed';
  }
  if (completed === 0) {
    return 'fully-failed';
  }
  return 'partially-failed';
}

/**
 * Prepare a reprocessing run for the selected files.
 *
 * - Keeps the batch's globals and all non-selected results untouched.
 * - Detaches the selected files' prior results (the new `results` array
 *   excludes them, so the runner treats those files as fresh pending) while
 *   the batch still keeps the files in `files`.
 * - When `overridePatch` is provided, applies it as a per-file override for
 *   each selected file via `setFileOverride`.
 * - Sets `status` to 'queued' (a re-runnable state).
 * - `retained` = the removed previous results of the selected files (all of
 *   them, regardless of prior status).
 *
 * Immutable: returns a NEW batch; the input is never mutated. File ids not
 * present in the batch are ignored.
 */
export function reprocessSelected(
  batch: Batch,
  fileIds: string[],
  overridePatch?: Record<string, unknown>
): ReprocessPrep {
  const present = new Set(batch.files.map((f) => f.id));
  const selected = new Set(fileIds.filter((id) => present.has(id)));

  const retained: FileResult[] = [];
  const results: FileResult[] = [];

  for (const result of batch.results) {
    if (selected.has(result.fileId)) {
      retained.push(result);
    } else {
      results.push(result);
    }
  }

  let settings = batch.settings;
  if (overridePatch) {
    for (const fileId of selected) {
      settings = setFileOverride(settings, fileId, overridePatch);
    }
  }

  return {
    batch: {
      ...batch,
      settings,
      status: 'queued',
      results,
    },
    retained,
  };
}

/**
 * Prepare a retry of all failed files.
 *
 * Equivalent to `reprocessSelected` but auto-selects the files whose result
 * status is 'failed' and applies EACH failed file's own `settingsSnapshot` as
 * its per-file override (same settings as the failed attempt; the snapshot may
 * differ per file). `retained` = the failed results removed.
 *
 * Immutable: returns a NEW batch; the input is never mutated.
 */
export function retryFailed(batch: Batch): ReprocessPrep {
  const present = new Set(batch.files.map((f) => f.id));
  const failed = batch.results.filter(
    (r) => r.status === 'failed' && present.has(r.fileId)
  );

  let settings = batch.settings;
  for (const result of failed) {
    settings = setFileOverride(settings, result.fileId, result.settingsSnapshot);
  }

  const failedSet = new Set(failed.map((r) => r.fileId));
  const results = batch.results.filter((r) => !failedSet.has(r.fileId));

  return {
    batch: {
      ...batch,
      settings,
      status: 'queued',
      results,
    },
    retained: failed,
  };
}

/**
 * Restore retained results after a re-run has resolved.
 *
 * For each file whose NEW result has `status === 'failed'`, if `retained`
 * contains a previous result for that same fileId with `status ===
 * 'completed'`, replace the new failed result with that retained completed
 * result (a new failure does not erase the previous success). All other
 * results are left untouched — only 'failed' is ever replaced, never
 * 'cancelled' or 'completed'. The batch `status` is recomputed truthfully from
 * the final result counts.
 *
 * Immutable: returns a NEW batch; the input is never mutated.
 */
export function restoreRetainedResults(
  batch: Batch,
  retained: readonly FileResult[]
): Batch {
  const retainedByFile = new Map<string, FileResult>();
  for (const result of retained) {
    if (result.status === 'completed') {
      retainedByFile.set(result.fileId, result);
    }
  }

  const results = batch.results.map((result) => {
    if (result.status === 'failed') {
      const previous = retainedByFile.get(result.fileId);
      if (previous) {
        return previous;
      }
    }
    return result;
  });

  return {
    ...batch,
    status: deriveBatchStatus(results),
    results,
  };
}
