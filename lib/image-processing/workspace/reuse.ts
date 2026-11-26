/**
 * C1a — Workspace asset reuse (D21).
 *
 * Pure functions over the frozen `WorkspaceState`/`Batch`/`FileEntry`/
 * `FileResult` shapes. No store imports, no React, no DOM — safe to unit test
 * and to call from any consumer.
 *
 * Product rules (D21):
 *  - only assets from OTHER batches are reusable (the target batch's own
 *    assets are excluded);
 *  - originals are reusable when the FileEntry has no intakeErrors;
 *  - outputs are reusable ONLY when `FileResult.status === 'completed'` AND
 *    `output` is present;
 *  - duplicate / transitive reuse is allowed (each selected asset maps to one
 *    spec; no dedupe);
 *  - snapshot semantics (D13): the returned specs carry the content selected
 *    now.
 *
 * All functions are pure and immutable: they never mutate the input and build
 * fresh plain objects.
 */

import type { Batch, WorkspaceState } from './types';

/** The kind of a reusable asset. */
export type ReuseAssetKind = 'original' | 'output';

/** A single reusable asset derived from a source batch. */
export interface ReusableAsset {
  /**
   * Unique per proposal
   * (e.g. `reuse_${sourceBatchId}_${sourceEntryId|sourceResultId}_${kind}`).
   */
  id: string;
  sourceBatchId: string;
  /** 1-based display sequence of the source batch (by createdAt among all batches). */
  sourceBatchSeq: number;
  kind: ReuseAssetKind;
  /** Display asset name. */
  name: string;
  size: number;
  type: string;
  /** Present for originals (shared reference, NO copy). */
  file?: File;
  /** Present for outputs. */
  blob?: Blob;
  /** Originals only. */
  sourceEntryId?: string;
  /** Outputs only. */
  sourceResultId?: string;
  /** Outputs only: File name to use when wrapping the Blob. */
  outputName?: string;
}

/**
 * 1-based index of the batch when batches are sorted ascending by `createdAt`;
 * 0 if the batch id is missing.
 */
export function batchDisplaySeq(
  batches: Record<string, Batch>,
  batchId: string
): number {
  const ids = Object.keys(batches).sort((a, b) => {
    const ta = batches[a]?.createdAt ?? 0;
    const tb = batches[b]?.createdAt ?? 0;
    return ta - tb;
  });
  const index = ids.indexOf(batchId);
  return index === -1 ? 0 : index + 1;
}

/**
 * Derive the reusable assets for a target batch (D21).
 *
 * - EXCLUDES the target batch's own assets (only OTHER batches).
 * - Originals reusable: FileEntry without intakeErrors (absent or empty).
 * - Outputs reusable ONLY when `FileResult.status === 'completed'` AND
 *   `output` is present.
 * - Does NOT mutate the source entries/results — builds fresh plain objects
 *   (immutability, D13).
 * - Ordering: by source batch display seq, then by original insertion order
 *   (stable, for picker grouping).
 */
export function deriveReusableAssets(
  state: WorkspaceState,
  targetBatchId: string
): ReusableAsset[] {
  const assets: ReusableAsset[] = [];

  const batchIds = Object.keys(state.batches).sort((a, b) => {
    const ta = state.batches[a]?.createdAt ?? 0;
    const tb = state.batches[b]?.createdAt ?? 0;
    return ta - tb;
  });

  for (const batchId of batchIds) {
    if (batchId === targetBatchId) {
      continue; // D21: exclude the target batch's own assets.
    }
    const batch = state.batches[batchId];
    if (!batch) {
      continue;
    }
    const seq = batchDisplaySeq(state.batches, batchId);

    // Originals: FileEntry without intakeErrors.
    for (const entry of batch.files) {
      if (entry.intakeErrors && entry.intakeErrors.length > 0) {
        continue;
      }
      assets.push({
        id: `reuse_${batchId}_${entry.id}_original`,
        sourceBatchId: batchId,
        sourceBatchSeq: seq,
        kind: 'original',
        name: entry.name,
        size: entry.size,
        type: entry.type,
        file: entry.file,
        sourceEntryId: entry.id,
      });
    }

    // Outputs: completed results with an output present.
    for (const result of batch.results) {
      if (result.status !== 'completed' || !result.output) {
        continue;
      }
      assets.push({
        id: `reuse_${batchId}_${result.id}_output`,
        sourceBatchId: batchId,
        sourceBatchSeq: seq,
        kind: 'output',
        name: result.output.name,
        size: result.output.size,
        type: result.output.type,
        blob: result.output.data,
        sourceResultId: result.id,
        outputName: result.output.name,
      });
    }
  }

  return assets;
}

/** A concrete intake spec for one selected reusable asset. */
export interface ReuseIntakeSpec {
  kind: ReuseAssetKind;
  /** Final entry name. */
  name: string;
  type: string;
  /**
   * Original: the shared source File; output: `new File([blob], outputName,
   * { type })` (NO byte copy — reference only).
   */
  file: File;
  marker: {
    sourceBatchSeq: number;
    sourceAssetName: string;
    kind: ReuseAssetKind;
  };
}

/**
 * Build intake specs for the selected assets.
 *
 * Snapshot semantics (D13): the returned specs carry the content selected now.
 * Each selected asset maps to one spec (duplicate / transitive reuse allowed;
 * no dedupe). Originals share the source File reference; outputs wrap the
 * output Blob in a `File` WITHOUT copying bytes.
 */
export function buildReuseIntakeSpecs(
  assets: ReusableAsset[]
): ReuseIntakeSpec[] {
  return assets.map((asset) => {
    if (asset.kind === 'original') {
      return {
        kind: 'original',
        name: asset.name,
        type: asset.type,
        // Contract: originals always carry `file` (set by deriveReusableAssets).
        file: asset.file!,
        marker: {
          sourceBatchSeq: asset.sourceBatchSeq,
          sourceAssetName: asset.name,
          kind: 'original',
        },
      };
    }
    // Contract: outputs always carry `blob` and `outputName`.
    const outputName = asset.outputName ?? asset.name;
    return {
      kind: 'output',
      name: outputName,
      type: asset.type,
      file: new File([asset.blob!], outputName, { type: asset.type }),
      marker: {
        sourceBatchSeq: asset.sourceBatchSeq,
        sourceAssetName: asset.name,
        kind: 'output',
      },
    };
  });
}
