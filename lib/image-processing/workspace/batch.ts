/**
 * A4 — Batch processing runner.
 *
 * Drives a single Batch through its per-file lifecycle (product decisions
 * D05/D15/D16):
 *  - failure isolation: a per-file processing error does NOT fail the batch;
 *  - cancellation: a cancellation signal stops remaining work, keeps results
 *    produced so far, and marks the rest as cancelled;
 *  - result retention: successful results are retained on partial failure or
 *    cancel;
 *  - real results: each file produces a `FileResult` and a final
 *    `BatchStatus`.
 *
 * The actual image processing is injected via `processFile`. The runner
 * resolves each file's EFFECTIVE settings through the A2 settings engine, so
 * per-file overrides are honoured while globals apply to inheriting files.
 *
 * Considered a real ("enabled") runner only after the A3 security gate
 * (pixel-buffer pre-allocation safety) passed independent review. The runner
 * ENFORCES the R-15 pre-allocation security precondition itself, executable
 * and verifiable, BEFORE delegating to the injected `processFile`. It does NOT
 * rely on `processFile` implementing the check. If `processFile` is ever
 * invoked, the runner has already validated the file's dimensions via
 * `readSafeDimensions` (metadata when present, otherwise a safe dimension read
 * that rejects over-limit images before any full pixel buffer is allocated).
 */

import type {
  Batch,
  BatchStatus,
  FileEntry,
  FileResult,
  ToolId,
} from './types';
import type { ProcessingError, ImageMetadata } from '../types';
import { effectiveFileSettings } from './settings';
import { readSafeDimensions } from '../safe-processing';

/** A single work item resolved for processing. */
export interface PendingFileProcess {
  fileId: string;
  file: FileEntry;
  /** Effective settings = globals merged with the file's overrides (A2). */
  settings: Record<string, unknown>;
  /**
   * Validated dimensions for this file (R-15). Populated by the runner BEFORE
   * `processFile` is called. Guarantees the file passed the pre-allocation
   * security check.
   */
  metadata?: ImageMetadata;
}

/** Injection hook that actually processes one file to an output Blob. */
export type ProcessFile = (
  item: PendingFileProcess,
  ctx: { batchId: string; toolId: ToolId }
) => Promise<Blob | { name: string; size: number; type: string; data: Blob }>;

/** Cancellation signal (lightweight AbortSignal-compatible subset). */
export interface CancellationSignal {
  isCancelled(): boolean;
  /** Reason when the run was externally cancelled (may be undefined). */
  reason?: string | undefined;
}

export interface RunBatchOptions {
  processFile: ProcessFile;
  cancellation?: CancellationSignal;
}

function makeResult(
  file: FileEntry,
  status: FileResult['status'],
  settings: Record<string, unknown>,
  extra?: Partial<FileResult>
): FileResult {
  return {
    id: `res_${file.id}`,
    fileId: file.id,
    status,
    originalSize: file.size,
    settingsSnapshot: { ...settings },
    ...extra,
  };
}

function deriveBatchStatus(counts: {
  total: number;
  succeeded: number;
  failed: number;
  cancelled: number;
}): BatchStatus {
  if (counts.total === 0) {
    return 'completed';
  }
  if (counts.cancelled > 0) {
    // Any cancelled work lands the batch in cancelled state.
    return 'cancelled';
  }
  if (counts.succeeded === counts.total) {
    return 'completed';
  }
  if (counts.succeeded === 0) {
    return 'fully-failed';
  }
  return 'partially-failed';
}

/**
 * Run one batch to a terminal state. Immutable: returns a NEW Batch with the
 * updated `status` and `results`; the input batch is not mutated.
 */
export async function runBatch(
  batch: Batch,
  options: RunBatchOptions
): Promise<Batch> {
  const { processFile, cancellation } = options;
  const wasCancelled =
    typeof cancellation?.isCancelled === 'function'
      ? () => cancellation!.isCancelled()
      : () => false;

  const results: FileResult[] = [];
  let succeeded = 0;
  let failed = 0;
  let cancelledCount = 0;

  for (const file of batch.files) {
    // A file already marked non-pending (e.g. reused from a prior run) is
    // skipped and retained as-is.
    const prior = batch.results.find((r) => r.fileId === file.id);
    if (prior && prior.status !== 'pending') {
      results.push(prior);
      if (prior.status === 'completed') succeeded += 1;
      else if (prior.status === 'failed') failed += 1;
      else if (prior.status === 'cancelled') cancelledCount += 1;
      continue;
    }

    if (wasCancelled()) {
      cancelledCount += 1;
      results.push(
        makeResult(file, 'cancelled', effectiveFileSettings(batch.settings, file.id))
      );
      continue;
    }

    const settings = effectiveFileSettings(batch.settings, file.id);
    const start = Date.now();

    try {
      // A3 (R-15): ENFORCED, executable security precondition. Validate the
      // file's dimensions (and total pixel count) BEFORE delegating to
      // `processFile`, so no full pixel buffer is allocated for over-limit
      // images even if `processFile` itself is not guarded. Metadata is used
      // when present; otherwise a safe dimension read rejects over-limit
      // images before any application-side full buffer is allocated.
      const safeMetadata = await readSafeDimensions(
        file.file,
        file.name,
        file.metadata
      );

      const output = await processFile(
        { fileId: file.id, file, settings, metadata: safeMetadata },
        { batchId: batch.id, toolId: batch.toolId }
      );

      const normalized =
        'data' in output
          ? output
          : {
              name: file.name,
              size: output.size,
              type: output.type,
              data: output,
            };

      succeeded += 1;
      results.push(
        makeResult(file, 'completed', settings, {
          output: {
            name: normalized.name,
            size: normalized.size,
            type: normalized.type,
            data: normalized.data,
          },
          outputSize: normalized.size,
          processingTime: Date.now() - start,
        })
      );
    } catch (error) {
      failed += 1;
      const message =
        error instanceof Error ? error.message : 'Unknown error';
      const processingError: ProcessingError = {
        code: 'PROCESSING_FAILED',
        message,
        file: file.name,
      };
      results.push(
        makeResult(file, 'failed', settings, {
          error: processingError,
          processingTime: Date.now() - start,
        })
      );
    }
  }

  const status = deriveBatchStatus({
    total: batch.files.length,
    succeeded,
    failed,
    cancelled: cancelledCount,
  });

  return {
    ...batch,
    status,
    results,
  };
}

/** Convenience: a cancellation flag object. */
export function createCancellationSignal(): CancellationSignal & {
  cancel: (reason?: string) => void;
} {
  const state = { cancelled: false, reason: undefined as string | undefined };
  return {
    isCancelled: () => state.cancelled,
    get reason() {
      return state.reason;
    },
    cancel: (reason?: string) => {
      state.cancelled = true;
      state.reason = reason;
    },
  };
}
