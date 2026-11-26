/**
 * C1a — Workspace asset reuse tests (D21).
 *
 * Covers: eligible originals (intake-error originals excluded), eligible
 * completed outputs (failed/cancelled/pending/running and completed-without-
 * output excluded), D21 target-batch exclusion, snapshot immutability,
 * transitive/duplicate reuse, empty workspace, `batchDisplaySeq` ordering, and
 * `buildReuseIntakeSpecs` File/Blob semantics (shared File for originals,
 * `new File([blob], outputName, { type })` for outputs without copying bytes).
 */

import {
  batchDisplaySeq,
  buildReuseIntakeSpecs,
  deriveReusableAssets,
} from '@/lib/image-processing/workspace/reuse';
import type { ReusableAsset } from '@/lib/image-processing/workspace/reuse';
import { createWorkspaceState } from '@/lib/image-processing/workspace/types';
import type {
  Batch,
  FileEntry,
  FileResult,
  WorkspaceState,
} from '@/lib/image-processing/workspace/types';
import { createBatchSettings } from '@/lib/image-processing/workspace/settings';

function makeEntry(
  id: string,
  name: string,
  opts: { intakeErrors?: boolean } = {}
): FileEntry {
  return {
    id,
    name,
    size: 100,
    type: 'image/png',
    file: new File([new Uint8Array([1, 2, 3])], name, { type: 'image/png' }),
    ...(opts.intakeErrors
      ? { intakeErrors: [{ code: 'INTAKE_FAILED', message: 'intake failed' }] }
      : {}),
  };
}

function makeResult(
  id: string,
  fileId: string,
  status: FileResult['status'],
  output?: { name: string; size: number; type: string; data: Blob }
): FileResult {
  return {
    id,
    fileId,
    status,
    originalSize: 100,
    settingsSnapshot: {},
    ...(output ? { output, outputSize: output.size } : {}),
  };
}

function makeBatch(
  id: string,
  createdAt: number,
  files: FileEntry[],
  results: FileResult[] = []
): Batch {
  return {
    id,
    toolId: 'compress',
    files,
    settings: createBatchSettings({ quality: 80 }),
    status: 'completed',
    results,
    createdAt,
  };
}

function makeWorkspace(batches: Batch[]): WorkspaceState {
  const state = createWorkspaceState('session');
  for (const batch of batches) {
    state.batches[batch.id] = batch;
  }
  return state;
}

/** First Blob part stored in the jest.setup MockFile/MockBlob `_chunks`. */
function firstChunk(file: File): unknown {
  return (file as unknown as { _chunks: unknown[] })._chunks[0];
}

describe('batchDisplaySeq', () => {
  it('returns 1-based display sequence ordered by createdAt ascending', () => {
    const state = makeWorkspace([
      makeBatch('b1', 300, []),
      makeBatch('b2', 100, []),
      makeBatch('b3', 200, []),
    ]);
    expect(batchDisplaySeq(state.batches, 'b2')).toBe(1);
    expect(batchDisplaySeq(state.batches, 'b3')).toBe(2);
    expect(batchDisplaySeq(state.batches, 'b1')).toBe(3);
  });

  it('returns 0 for a missing batch id', () => {
    const state = makeWorkspace([makeBatch('b1', 100, [])]);
    expect(batchDisplaySeq(state.batches, 'ghost')).toBe(0);
  });

  it('is stable for equal createdAt (insertion order preserved)', () => {
    const state = makeWorkspace([
      makeBatch('b1', 100, []),
      makeBatch('b2', 100, []),
    ]);
    expect(batchDisplaySeq(state.batches, 'b1')).toBe(1);
    expect(batchDisplaySeq(state.batches, 'b2')).toBe(2);
  });
});

describe('deriveReusableAssets', () => {
  it('includes eligible originals and excludes intake-error originals', () => {
    const good = makeEntry('f1', 'good.png');
    const bad = makeEntry('f2', 'bad.png', { intakeErrors: true });
    const state = makeWorkspace([
      makeBatch('source', 100, [good, bad]),
      makeBatch('target', 200, []),
    ]);

    const assets = deriveReusableAssets(state, 'target');

    expect(assets).toHaveLength(1);
    const asset = assets[0]!;
    expect(asset.kind).toBe('original');
    expect(asset.id).toBe('reuse_source_f1_original');
    expect(asset.sourceBatchId).toBe('source');
    expect(asset.sourceBatchSeq).toBe(1);
    expect(asset.name).toBe('good.png');
    expect(asset.size).toBe(100);
    expect(asset.type).toBe('image/png');
    expect(asset.file).toBe(good.file); // shared reference, no copy
    expect(asset.sourceEntryId).toBe('f1');
    expect(asset.sourceResultId).toBeUndefined();
    expect(asset.blob).toBeUndefined();
    expect(asset.outputName).toBeUndefined();
  });

  it('includes only completed outputs with output present', () => {
    const outputBlob = new Blob(['x'], { type: 'image/png' });
    const results: FileResult[] = [
      makeResult('r1', 'f1', 'completed', {
        name: 'out1.png',
        size: 10,
        type: 'image/png',
        data: outputBlob,
      }),
      makeResult('r2', 'f2', 'completed'), // completed WITHOUT output
      makeResult('r3', 'f3', 'failed'),
      makeResult('r4', 'f4', 'cancelled'),
      makeResult('r5', 'f5', 'pending'),
      makeResult('r6', 'f6', 'running'),
    ];
    const state = makeWorkspace([
      makeBatch('source', 100, [], results),
      makeBatch('target', 200, []),
    ]);

    const assets = deriveReusableAssets(state, 'target');

    expect(assets).toHaveLength(1);
    const asset = assets[0]!;
    expect(asset.kind).toBe('output');
    expect(asset.id).toBe('reuse_source_r1_output');
    expect(asset.sourceBatchSeq).toBe(1);
    expect(asset.name).toBe('out1.png');
    expect(asset.size).toBe(10);
    expect(asset.type).toBe('image/png');
    expect(asset.blob).toBe(outputBlob);
    expect(asset.sourceResultId).toBe('r1');
    expect(asset.outputName).toBe('out1.png');
    expect(asset.file).toBeUndefined();
    expect(asset.sourceEntryId).toBeUndefined();
  });

  it('D21: excludes the target batch own assets', () => {
    const state = makeWorkspace([
      makeBatch('target', 100, [makeEntry('f1', 'own.png')], [
        makeResult('r1', 'f1', 'completed', {
          name: 'own-out.png',
          size: 5,
          type: 'image/png',
          data: new Blob(['y'], { type: 'image/png' }),
        }),
      ]),
      makeBatch('other', 200, [makeEntry('f2', 'other.png')]),
    ]);

    const assets = deriveReusableAssets(state, 'target');

    expect(assets).toHaveLength(1);
    expect(assets[0]!.sourceBatchId).toBe('other');
    expect(assets[0]!.name).toBe('other.png');
  });

  it('is immutable: does not mutate the source entries/results', () => {
    const state = makeWorkspace([
      makeBatch('source', 100, [makeEntry('f1', 'a.png')], [
        makeResult('r1', 'f1', 'completed', {
          name: 'a-out.png',
          size: 5,
          type: 'image/png',
          data: new Blob(['y'], { type: 'image/png' }),
        }),
      ]),
      makeBatch('target', 200, []),
    ]);
    const before = JSON.stringify(state);

    deriveReusableAssets(state, 'target');

    expect(JSON.stringify(state)).toBe(before);
  });

  it('allows duplicate/transitive reuse: each asset maps to one spec, no dedupe', () => {
    const state = makeWorkspace([
      makeBatch('b1', 100, [makeEntry('f1', 'a.png')], [
        makeResult('r1', 'f1', 'completed', {
          name: 'a-out.png',
          size: 5,
          type: 'image/png',
          data: new Blob(['y'], { type: 'image/png' }),
        }),
      ]),
      makeBatch('b2', 200, [makeEntry('f2', 'b.png')]),
      makeBatch('target', 300, []),
    ]);

    const assets = deriveReusableAssets(state, 'target');

    // b1: original + its completed output are TWO separate assets; b2: original.
    expect(assets.map((a) => a.id)).toEqual([
      'reuse_b1_f1_original',
      'reuse_b1_r1_output',
      'reuse_b2_f2_original',
    ]);
  });

  it('empty workspace yields empty assets', () => {
    const state = createWorkspaceState('session');
    expect(deriveReusableAssets(state, 'target')).toEqual([]);
  });

  it('orders by source batch display seq, then insertion order', () => {
    const state = makeWorkspace([
      makeBatch('late', 300, [makeEntry('f1', 'late.png')]),
      makeBatch('early', 100, [makeEntry('f2', 'early.png')]),
      makeBatch('mid', 200, [makeEntry('f3', 'mid.png')]),
      makeBatch('target', 400, []),
    ]);

    const assets = deriveReusableAssets(state, 'target');

    expect(assets.map((a) => a.name)).toEqual([
      'early.png',
      'mid.png',
      'late.png',
    ]);
    expect(assets.map((a) => a.sourceBatchSeq)).toEqual([1, 2, 3]);
  });
});

describe('buildReuseIntakeSpecs', () => {
  it('originals: shares the source File reference (no copy)', () => {
    const entry = makeEntry('f1', 'a.png');
    const asset: ReusableAsset = {
      id: 'reuse_b1_f1_original',
      sourceBatchId: 'b1',
      sourceBatchSeq: 1,
      kind: 'original',
      name: 'a.png',
      size: 100,
      type: 'image/png',
      file: entry.file,
      sourceEntryId: 'f1',
    };

    const [spec] = buildReuseIntakeSpecs([asset]);

    expect(spec.kind).toBe('original');
    expect(spec.name).toBe('a.png');
    expect(spec.type).toBe('image/png');
    expect(spec.file).toBe(entry.file); // same reference
    expect(spec.marker).toEqual({
      sourceBatchSeq: 1,
      sourceAssetName: 'a.png',
      kind: 'original',
    });
  });

  it('outputs: wraps the Blob in a File without copying bytes, using outputName/type', () => {
    const blob = new Blob(['output-bytes'], { type: 'image/webp' });
    const asset: ReusableAsset = {
      id: 'reuse_b1_r1_output',
      sourceBatchId: 'b1',
      sourceBatchSeq: 2,
      kind: 'output',
      name: 'out.webp',
      size: 12,
      type: 'image/webp',
      blob,
      sourceResultId: 'r1',
      outputName: 'out.webp',
    };

    const [spec] = buildReuseIntakeSpecs([asset]);

    expect(spec.kind).toBe('output');
    expect(spec.name).toBe('out.webp');
    expect(spec.type).toBe('image/webp');
    expect(spec.file).toBeInstanceOf(File);
    expect(spec.file.name).toBe('out.webp');
    expect(spec.file.type).toBe('image/webp');
    // NO byte copy: the constructed File references the same Blob.
    expect(firstChunk(spec.file)).toBe(blob);
    expect(spec.marker).toEqual({
      sourceBatchSeq: 2,
      sourceAssetName: 'out.webp',
      kind: 'output',
    });
  });

  it('maps every asset to one spec (no dedupe)', () => {
    const blob = new Blob(['x'], { type: 'image/png' });
    const assets: ReusableAsset[] = [
      {
        id: 'a1',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'original',
        name: 'a.png',
        size: 1,
        type: 'image/png',
        file: new File(['a'], 'a.png', { type: 'image/png' }),
      },
      {
        id: 'a2',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'original',
        name: 'a.png',
        size: 1,
        type: 'image/png',
        file: new File(['a'], 'a.png', { type: 'image/png' }),
      },
      {
        id: 'a3',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'output',
        name: 'a-out.png',
        size: 1,
        type: 'image/png',
        blob,
        sourceResultId: 'r1',
        outputName: 'a-out.png',
      },
    ];

    const specs = buildReuseIntakeSpecs(assets);

    expect(specs).toHaveLength(3);
    expect(specs.map((s) => s.kind)).toEqual([
      'original',
      'original',
      'output',
    ]);
    // Duplicate originals are NOT deduped — each maps to its own spec.
    expect(specs[0]!.file).toBe(assets[0]!.file);
    expect(specs[1]!.file).toBe(assets[1]!.file);
    expect(firstChunk(specs[2]!.file)).toBe(blob);
  });

  it('empty assets yield empty specs', () => {
    expect(buildReuseIntakeSpecs([])).toEqual([]);
  });
});
