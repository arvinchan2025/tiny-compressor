/**
 * Workspace store integration tests (TASK-8 Phase B).
 *
 * Exercises the zustand store end-to-end with the REAL queue / reprocess /
 * runBatch modules; only the image intake module
 * (`@/lib/image-processing/image-file`) is mocked. Timings are generous so
 * async runs settle deterministically.
 */

import {
  useWorkspaceStore,
  workspaceStoreSelectors,
} from '@/components/workspace/store';
import { createWorkspaceState } from '@/lib/image-processing/workspace/types';
import type { PendingFileProcess } from '@/lib/image-processing/workspace/batch';
import { createImageFile } from '@/lib/image-processing/image-file';

jest.mock('@/lib/image-processing/image-file', () => ({
  createImageFile: jest.fn(async (file: File) => {
    if (file.name === 'bad.png') {
      throw new Error('intake failed');
    }
    return {
      id: `mock_${file.name}`,
      name: file.name,
      size: file.size,
      type: file.type,
      data: file,
      preview: 'mock',
      metadata: {
        width: 10,
        height: 10,
        colorSpace: 'srgb',
        hasTransparency: false,
        colorDepth: 8,
        format: 'image/png',
        fileSize: 3,
        colorMode: 'rgb',
      },
    };
  }),
  getImageMetadata: jest.fn(async () => ({
    width: 10,
    height: 10,
    colorSpace: 'srgb',
    hasTransparency: false,
    colorDepth: 8,
    format: 'image/png',
    fileSize: 3,
    colorMode: 'rgb',
  })),
}));

const tick = (ms = 80) => new Promise((r) => setTimeout(r, ms));

const makeFile = (name: string): File =>
  new File([new Uint8Array([1, 2, 3])], name, { type: 'image/png' });

/** Execution order of processed files (module-level, reset per test). */
const executionOrder: string[] = [];

/** Fake processor: slow for 'slow' names, optional failure for 'fail.png'. */
function makeFake(opts: { fail?: boolean } = {}) {
  return async (item: PendingFileProcess) => {
    executionOrder.push(item.file.name);
    await new Promise((r) =>
      setTimeout(r, item.file.name.includes('slow') ? 80 : 5)
    );
    if (opts.fail && item.file.name === 'fail.png') {
      throw new Error('boom');
    }
    return {
      name: item.file.name,
      size: 10,
      type: 'image/png',
      data: new Blob(['x'], { type: 'image/png' }),
    };
  };
}

function resetStore(): void {
  useWorkspaceStore.setState({
    workspace: createWorkspaceState('session'),
    currentBatchByTool: {},
    activeRun: {},
    retainedByBatch: {},
    processFileByBatch: {},
    downloadedResultIds: [],
    reuseSourceByEntry: {},
  });
  executionOrder.length = 0;
}

/** Run a batch to completion through the real queue/runBatch flow. */
async function makeCompletedBatch(
  toolId: 'compress' | 'convert',
  names: string[],
  processFile: (item: PendingFileProcess) => Promise<{
    name: string;
    size: number;
    type: string;
    data: Blob;
  }> = makeFake()
): Promise<string> {
  const { batchId } = await useWorkspaceStore
    .getState()
    .addFiles(toolId, {}, names.map(makeFile));
  useWorkspaceStore.getState().startBatch(batchId, processFile);
  await tick();
  return batchId;
}

beforeEach(resetStore);

describe('workspace store', () => {
  it('addFiles creates a batch, adds valid files, does not auto-start', async () => {
    const { batchId, added, invalidCount } = await useWorkspaceStore
      .getState()
      .addFiles('compress', { quality: 80 }, [
        makeFile('a.png'),
        makeFile('b.png'),
      ]);
    const s = useWorkspaceStore.getState();
    const batch = s.workspace.batches[batchId];
    expect(added).toBe(2);
    expect(invalidCount).toBe(0);
    expect(batch.status).toBe('queued');
    expect(batch.files).toHaveLength(2);
    expect(s.workspace.queue.batchIds).toEqual([]);
    expect(s.workspace.queue.activeBatchId).toBeNull();
  });

  it('addFiles records intake failures with intakeErrors', async () => {
    const { batchId, added, invalidCount } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('bad.png'), makeFile('ok.png')]);
    const batch = useWorkspaceStore.getState().workspace.batches[batchId];
    expect(added).toBe(1);
    expect(invalidCount).toBe(1);
    expect(batch.files).toHaveLength(2);
    const bad = batch.files.find((f) => f.name === 'bad.png');
    expect(bad?.intakeErrors?.[0]?.code).toBe('INTAKE_FAILED');
  });

  it('startBatch is a no-op when the batch has only invalid files', async () => {
    const { batchId } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('bad.png')]);
    useWorkspaceStore.getState().startBatch(batchId, makeFake());
    const s = useWorkspaceStore.getState();
    expect(s.workspace.queue.batchIds).toEqual([]);
    expect(s.workspace.batches[batchId].status).toBe('queued');
  });

  it('startBatch runs the batch to completion', async () => {
    const { batchId } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('a.png'), makeFile('b.png')]);
    useWorkspaceStore.getState().startBatch(batchId, makeFake());
    await tick();
    const s = useWorkspaceStore.getState();
    const batch = s.workspace.batches[batchId];
    expect(batch.status).toBe('completed');
    expect(batch.results).toHaveLength(2);
    expect(
      batch.results.every((r) => r.status === 'completed' && r.output)
    ).toBe(true);
    expect(s.workspace.queue.activeBatchId).toBeNull();
  });

  it('auto-continues queued batches in FIFO order', async () => {
    const { batchId: b1 } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('a1.png'), makeFile('a2.png')]);
    const { batchId: b2 } = await useWorkspaceStore
      .getState()
      .addFiles('convert', {}, [makeFile('b1.png'), makeFile('b2.png')]);
    useWorkspaceStore.getState().startBatch(b1, makeFake());
    useWorkspaceStore.getState().startBatch(b2, makeFake());
    await tick(150);
    const s = useWorkspaceStore.getState();
    expect(s.workspace.batches[b1].status).toBe('completed');
    expect(s.workspace.batches[b2].status).toBe('completed');
    expect(executionOrder).toEqual(['a1.png', 'a2.png', 'b1.png', 'b2.png']);
  });

  it('cancelActive cancels the running batch, keeping completed results', async () => {
    const { batchId } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('a.png'), makeFile('slow.png')]);
    useWorkspaceStore.getState().startBatch(batchId, makeFake());
    // Flush microtasks so the first file's processFile is in-flight, then
    // cancel before the slow file starts (the runner only checks cancellation
    // before starting each file).
    await Promise.resolve();
    useWorkspaceStore.getState().cancelActive();
    await tick(120);
    const batch = useWorkspaceStore.getState().workspace.batches[batchId];
    expect(batch.status).toBe('cancelled');
    expect(batch.results.map((r) => r.status).sort()).toEqual([
      'cancelled',
      'completed',
    ]);
  });

  it('retryFailed re-runs failed files to completion', async () => {
    const { batchId } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('ok.png'), makeFile('fail.png')]);
    useWorkspaceStore.getState().startBatch(batchId, makeFake({ fail: true }));
    await tick();
    expect(
      useWorkspaceStore.getState().workspace.batches[batchId].status
    ).toBe('partially-failed');
    useWorkspaceStore.getState().retryFailed(batchId, makeFake());
    await tick(150);
    const batch = useWorkspaceStore.getState().workspace.batches[batchId];
    expect(batch.status).toBe('completed');
    expect(batch.results.every((r) => r.status === 'completed')).toBe(true);
  });

  it('reprocessSelected restores retained completed results on new failure', async () => {
    const { batchId } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('ok.png'), makeFile('fail.png')]);
    useWorkspaceStore.getState().startBatch(batchId, makeFake());
    await tick();
    const batch = useWorkspaceStore.getState().workspace.batches[batchId];
    expect(batch.status).toBe('completed');
    const failFileId = batch.files.find((f) => f.name === 'fail.png')!.id;
    useWorkspaceStore
      .getState()
      .reprocessSelected(batchId, [failFileId], {}, makeFake({ fail: true }));
    await tick(150);
    const after = useWorkspaceStore.getState().workspace.batches[batchId];
    const failResult = after.results.find((r) => r.fileId === failFileId);
    // restoreRetainedResults replaces the new failed result with the retained
    // completed one, so the file is back to 'completed'.
    expect(failResult?.status).toBe('completed');
    expect(after.status).toBe('completed');
  });

  it('clearBatch removes a running batch', async () => {
    const { batchId } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('slow.png')]);
    useWorkspaceStore.getState().startBatch(batchId, makeFake());
    await tick(20);
    useWorkspaceStore.getState().clearBatch(batchId);
    await tick(150);
    expect(
      useWorkspaceStore.getState().workspace.batches[batchId]
    ).toBeUndefined();
  });

  it('addFiles while a batch is running creates a fresh queued batch (D05)', async () => {
    const { batchId: b1 } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('slow.png')]);
    useWorkspaceStore.getState().startBatch(b1, makeFake());
    // Let the slow file start processing so b1 is definitely 'running'.
    await tick(20);
    expect(useWorkspaceStore.getState().workspace.batches[b1].status).toBe(
      'running'
    );

    const { batchId: b2, added } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('new.png')]);
    expect(b2).not.toBe(b1);
    expect(added).toBe(1);
    const s = useWorkspaceStore.getState();
    expect(s.workspace.batches[b2].status).toBe('queued');
    expect(s.workspace.batches[b2].files.map((f) => f.name)).toEqual([
      'new.png',
    ]);

    // Let the running batch settle; its final results contain ONLY its
    // original files (the appended file must not leak into it).
    await tick(150);
    const settled = useWorkspaceStore.getState().workspace.batches[b1];
    expect(settled.status).toBe('completed');
    expect(settled.files.map((f) => f.name)).toEqual(['slow.png']);
    expect(settled.results.map((r) => r.fileId)).toEqual(
      settled.files.map((f) => f.id)
    );

    // The new batch is untouched and still queued (D05: adding never
    // auto-processes).
    const after = useWorkspaceStore.getState().workspace.batches[b2];
    expect(after.status).toBe('queued');
    expect(after.files.map((f) => f.name)).toEqual(['new.png']);
  });

  it('clearBatch of the active batch promotes and runs the next waiting batch', async () => {
    const { batchId: b1 } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('slow.png')]);
    const { batchId: b2 } = await useWorkspaceStore
      .getState()
      .addFiles('convert', {}, [makeFile('a.png')]);
    useWorkspaceStore.getState().startBatch(b1, makeFake());
    useWorkspaceStore.getState().startBatch(b2, makeFake());
    await tick(20);
    expect(useWorkspaceStore.getState().workspace.queue.activeBatchId).toBe(
      b1
    );

    useWorkspaceStore.getState().clearBatch(b1);
    await tick(200);

    const s = useWorkspaceStore.getState();
    expect(s.workspace.batches[b1]).toBeUndefined();
    expect(s.workspace.batches[b2].status).toBe('completed');
    expect(s.workspace.queue.activeBatchId).toBeNull();
  });

  it('markDownloaded flips hasUndownloadedResults', async () => {
    const { batchId } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('a.png')]);
    useWorkspaceStore.getState().startBatch(batchId, makeFake());
    await tick();
    const s = useWorkspaceStore.getState();
    expect(workspaceStoreSelectors.hasUndownloadedResults(s, batchId)).toBe(
      true
    );
    const resultId = s.workspace.batches[batchId].results[0].id;
    useWorkspaceStore.getState().markDownloaded([resultId]);
    expect(
      workspaceStoreSelectors.hasUndownloadedResults(
        useWorkspaceStore.getState(),
        batchId
      )
    ).toBe(false);
  });

  it('dequeueWaiting removes a waiting batch without disturbing the active one', async () => {
    const { batchId: b1 } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('slow.png')]);
    const { batchId: b2 } = await useWorkspaceStore
      .getState()
      .addFiles('convert', {}, [makeFile('a.png')]);
    useWorkspaceStore.getState().startBatch(b1, makeFake());
    useWorkspaceStore.getState().startBatch(b2, makeFake());
    useWorkspaceStore.getState().dequeueWaiting(b2);
    expect(useWorkspaceStore.getState().workspace.queue.batchIds).toEqual([
      b1,
    ]);
    await tick(150);
    expect(
      useWorkspaceStore.getState().workspace.batches[b1].status
    ).toBe('completed');
  });

  it('createNewBatch keeps existing batches and does not copy per-file overrides', async () => {
    const { batchId: b1 } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('a.png')]);
    const fileId = useWorkspaceStore.getState().workspace.batches[b1].files[0]
      .id;
    useWorkspaceStore.getState().setFileOverride(b1, fileId, { quality: 10 });
    const b2 = useWorkspaceStore.getState().createNewBatch('compress', {});
    const s = useWorkspaceStore.getState();
    expect(s.workspace.batches[b1]).toBeDefined();
    expect(s.workspace.batches[b2].settings.perFile).toEqual({});
  });
});

describe('workspace store reuse (C1b)', () => {
  it('D19: createImageFile is always invoked with { preview: false } — no object-URL leaks', async () => {
    const createSpy = URL.createObjectURL as jest.Mock;
    const revokeSpy = URL.revokeObjectURL as jest.Mock;
    createSpy.mockClear();
    revokeSpy.mockClear();
    const mock = createImageFile as jest.Mock;
    mock.mockClear();

    // addFiles: success + failure.
    await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('a.png'), makeFile('bad.png')]);

    // reuseAssets: success for an original, success for an output, and a
    // failure for an output that no longer validates ('bad.png').
    const src1 = await makeCompletedBatch('compress', ['a.png']);
    const { batchId: src2 } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('b.png')]);
    useWorkspaceStore.getState().startBatch(src2, async () => ({
      name: 'bad.png',
      size: 3,
      type: 'image/png',
      data: new Blob(['x'], { type: 'image/png' }),
    }));
    await tick();
    const assets = workspaceStoreSelectors.reusableAssets(
      useWorkspaceStore.getState(),
      ''
    );
    const output = assets.find(
      (a) => a.kind === 'output' && a.name === 'a.png'
    )!;
    const original = assets.find(
      (a) => a.kind === 'original' && a.name === 'b.png'
    )!;
    const badOutput = assets.find(
      (a) => a.kind === 'output' && a.name === 'bad.png'
    )!;
    await useWorkspaceStore
      .getState()
      .reuseAssets('convert', {}, [output, original, badOutput]);

    // Every createImageFile call must pass `{ preview: false }`.
    const calls = mock.mock.calls;
    expect(calls.length).toBeGreaterThan(0);
    for (const call of calls) {
      expect(call[1]).toEqual({ preview: false });
    }

    // In this mocked harness the real URL functions are never invoked because
    // createImageFile is mocked — the meaningful leak guard is the
    // `{ preview: false }` argument asserted above. The counters additionally
    // assert the store itself never creates/revokes object URLs (balanced).
    expect(createSpy).toHaveBeenCalledTimes(0);
    expect(revokeSpy).toHaveBeenCalledTimes(0);
    expect(createSpy.mock.calls.length).toBe(revokeSpy.mock.calls.length);
  });

  it('reuseAssets: completed outputs become Files wrapping the result Blob; originals share the File reference', async () => {
    // Custom processor so the output Blob carries a Uint8Array part (the test
    // harness's MockBlob needs byte parts for arrayBuffer() — TextEncoder is
    // not defined in this jsdom environment). Distinct source names keep the
    // mocked entry ids unique (the mock derives ids from file names).
    const src1 = await makeCompletedBatch('compress', ['a.png'], async () => ({
      name: 'a.png',
      size: 1,
      type: 'image/png',
      data: new Blob([new Uint8Array([120])], { type: 'image/png' }),
    }));
    const src2 = await makeCompletedBatch('compress', ['b.png']);
    const assets = workspaceStoreSelectors.reusableAssets(
      useWorkspaceStore.getState(),
      ''
    );
    const output = assets.find(
      (a) => a.kind === 'output' && a.name === 'a.png'
    )!;
    const original = assets.find(
      (a) => a.kind === 'original' && a.name === 'b.png'
    )!;

    const { batchId: target, added, invalidCount } = await useWorkspaceStore
      .getState()
      .reuseAssets('convert', {}, [output, original]);
    expect(added).toBe(2);
    expect(invalidCount).toBe(0);

    const batch = useWorkspaceStore.getState().workspace.batches[target];
    expect(batch.files).toHaveLength(2);

    // Original: shared File reference (D13 — no copy).
    const origEntry = batch.files.find((f) => f.name === 'b.png')!;
    expect(origEntry.type).toBe('image/png');
    expect(origEntry.file).toBe(original.file);

    // Output: a File wrapping the result Blob (name/type/size/content).
    const outEntry = batch.files.find((f) => f.name === 'a.png')!;
    expect(outEntry.type).toBe('image/png');
    expect(outEntry.file).toBeInstanceOf(File);
    const resultBlob = useWorkspaceStore.getState().workspace.batches[src1]
      .results[0].output!.data;
    expect(outEntry.file.size).toBe(resultBlob.size);
    const fileBytes = new Uint8Array(await outEntry.file.arrayBuffer());
    const blobBytes = new Uint8Array(await resultBlob.arrayBuffer());
    expect(fileBytes).toEqual(blobBytes);

    // Source markers recorded for both entries (src1 seq 1, src2 seq 2).
    const markers = useWorkspaceStore.getState().reuseSourceByEntry;
    expect(markers[origEntry.id]).toEqual({
      sourceBatchSeq: 2,
      sourceAssetName: 'b.png',
      kind: 'original',
    });
    expect(markers[outEntry.id]).toEqual({
      sourceBatchSeq: 1,
      sourceAssetName: 'a.png',
      kind: 'output',
    });
  });

  it('D21: deriveReusableAssets excludes the target batch own assets', async () => {
    const src = await makeCompletedBatch('compress', ['a.png']);
    const { batchId: target } = await useWorkspaceStore
      .getState()
      .addFiles('convert', {}, [makeFile('b.png')]);
    const assets = workspaceStoreSelectors.reusableAssets(
      useWorkspaceStore.getState(),
      target
    );
    expect(assets.some((a) => a.sourceBatchId === target)).toBe(false);
    expect(assets.some((a) => a.sourceBatchId === src)).toBe(true);
    // The target's own valid original is not listed.
    expect(assets.some((a) => a.name === 'b.png')).toBe(false);
  });

  it('D12/D13: clearing the source batch leaves reused entries intact and processable', async () => {
    const src = await makeCompletedBatch('compress', ['a.png']);
    const assets = workspaceStoreSelectors.reusableAssets(
      useWorkspaceStore.getState(),
      ''
    );
    const output = assets.find((a) => a.kind === 'output')!;
    const { batchId: target } = await useWorkspaceStore
      .getState()
      .reuseAssets('convert', {}, [output]);
    expect(
      useWorkspaceStore.getState().workspace.batches[target].files
    ).toHaveLength(1);

    // Clear the SOURCE batch — reused entries in the target must be unaffected.
    useWorkspaceStore.getState().clearBatch(src);
    expect(useWorkspaceStore.getState().workspace.batches[src]).toBeUndefined();
    const targetBatch = useWorkspaceStore.getState().workspace.batches[target];
    expect(targetBatch.files).toHaveLength(1);
    expect(targetBatch.files[0].name).toBe('a.png');

    // Downstream processing + downloadability still work after the source is
    // gone (the reused entry carries its own content snapshot).
    useWorkspaceStore.getState().startBatch(target, makeFake());
    await tick();
    const after = useWorkspaceStore.getState().workspace.batches[target];
    expect(after.status).toBe('completed');
    expect(after.results).toHaveLength(1);
    expect(after.results[0].status).toBe('completed');
    expect(after.results[0].output).toBeDefined();
  });

  it('F1 parity: reuseAssets while the current batch is running creates a fresh queued batch', async () => {
    const src = await makeCompletedBatch('compress', ['a.png']);
    const { batchId: b1 } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('slow.png')]);
    useWorkspaceStore.getState().startBatch(b1, makeFake());
    await tick(20);
    expect(useWorkspaceStore.getState().workspace.batches[b1].status).toBe(
      'running'
    );

    const assets = workspaceStoreSelectors.reusableAssets(
      useWorkspaceStore.getState(),
      ''
    );
    const original = assets.find((a) => a.kind === 'original')!;
    const output = assets.find((a) => a.kind === 'output')!;

    // Running current batch → fresh queued batch.
    const { batchId: b2, added } = await useWorkspaceStore
      .getState()
      .reuseAssets('compress', {}, [original]);
    expect(b2).not.toBe(b1);
    expect(added).toBe(1);
    let s = useWorkspaceStore.getState();
    expect(s.workspace.batches[b2].status).toBe('queued');
    expect(s.workspace.batches[b2].files).toHaveLength(1);

    // Only the 'queued' current batch accepts appends: a second reuse appends.
    const { batchId: b3, added: added2 } = await useWorkspaceStore
      .getState()
      .reuseAssets('compress', {}, [output]);
    expect(b3).toBe(b2);
    expect(added2).toBe(1);
    expect(useWorkspaceStore.getState().workspace.batches[b2].files).toHaveLength(
      2
    );

    // D05: reuse never auto-processes — b2 stays queued after b1 settles.
    await tick(150);
    s = useWorkspaceStore.getState();
    expect(s.workspace.batches[b1].status).toBe('completed');
    expect(s.workspace.batches[b1].files.map((f) => f.name)).toEqual([
      'slow.png',
    ]);
    expect(s.workspace.batches[b2].status).toBe('queued');
  });

  it('reuseAssets inherits the target batch settings (no per-file override)', async () => {
    const src = await makeCompletedBatch('compress', ['a.png']);
    const { batchId: target } = await useWorkspaceStore
      .getState()
      .addFiles('convert', {}, [makeFile('b.png')]);
    useWorkspaceStore.getState().setGlobals(target, { quality: 42 });

    const assets = workspaceStoreSelectors.reusableAssets(
      useWorkspaceStore.getState(),
      target
    );
    const output = assets.find((a) => a.kind === 'output')!;
    const { batchId: target2 } = await useWorkspaceStore
      .getState()
      .reuseAssets('convert', {}, [output]);
    expect(target2).toBe(target);

    const batch = useWorkspaceStore.getState().workspace.batches[target];
    const newEntry = batch.files.find((f) => f.name === 'a.png')!;
    expect(batch.settings.perFile[newEntry.id]).toBeUndefined();
    expect(batch.settings.globals).toEqual({ quality: 42 });
  });

  it('reuseAssets forwards defaultGlobals to a fresh batch when the current batch is terminal', async () => {
    const src = await makeCompletedBatch('compress', ['a.png']);
    // The current compress batch is terminal (completed) → reuseAssets creates
    // a FRESH batch seeded with the provided defaultGlobals (mirrors addFiles).
    const assets = workspaceStoreSelectors.reusableAssets(
      useWorkspaceStore.getState(),
      ''
    );
    const original = assets.find((a) => a.kind === 'original')!;
    const { batchId, added } = await useWorkspaceStore
      .getState()
      .reuseAssets('compress', { quality: 80 }, [original]);
    expect(batchId).not.toBe(src);
    expect(added).toBe(1);
    const batch = useWorkspaceStore.getState().workspace.batches[batchId];
    expect(batch.status).toBe('queued');
    expect(batch.settings.globals).toEqual({ quality: 80 });
  });

  it('D22: an output that fails re-intake becomes an invalid entry excluded from processing', async () => {
    const { batchId: src } = await useWorkspaceStore
      .getState()
      .addFiles('compress', {}, [makeFile('ok.png')]);
    useWorkspaceStore.getState().startBatch(src, async () => ({
      name: 'bad.png',
      size: 3,
      type: 'image/png',
      data: new Blob(['x'], { type: 'image/png' }),
    }));
    await tick();
    const assets = workspaceStoreSelectors.reusableAssets(
      useWorkspaceStore.getState(),
      ''
    );
    const badOutput = assets.find((a) => a.kind === 'output')!;
    expect(badOutput.name).toBe('bad.png');

    const { batchId: target, added, invalidCount } = await useWorkspaceStore
      .getState()
      .reuseAssets('convert', {}, [badOutput]);
    expect(added).toBe(0);
    expect(invalidCount).toBe(1);
    const batch = useWorkspaceStore.getState().workspace.batches[target];
    const entry = batch.files[0];
    expect(entry.intakeErrors?.[0]?.code).toBe('INTAKE_FAILED');
    expect(workspaceStoreSelectors.hasValidFiles(batch)).toBe(false);

    // startBatch is a no-op for a batch with only invalid files.
    useWorkspaceStore.getState().startBatch(target, makeFake());
    await tick();
    const after = useWorkspaceStore.getState().workspace.batches[target];
    expect(after.status).toBe('queued');
    expect(after.results).toHaveLength(0);
  });

  it('C2: clearWorkspace/clearBatch/removeFile clean up reuseSourceByEntry', async () => {
    const src1 = await makeCompletedBatch('compress', ['a.png']);
    const src2 = await makeCompletedBatch('compress', ['b.png']);
    const assets = workspaceStoreSelectors.reusableAssets(
      useWorkspaceStore.getState(),
      ''
    );
    const origA = assets.find(
      (a) => a.kind === 'original' && a.name === 'a.png'
    )!;
    const outB = assets.find(
      (a) => a.kind === 'output' && a.name === 'b.png'
    )!;

    const { batchId: target } = await useWorkspaceStore
      .getState()
      .reuseAssets('convert', {}, [origA, outB]);
    let s = useWorkspaceStore.getState();
    expect(Object.keys(s.reuseSourceByEntry)).toHaveLength(2);

    // removeFile removes the single entry's marker.
    const firstId = s.workspace.batches[target].files[0].id;
    useWorkspaceStore.getState().removeFile(target, firstId);
    s = useWorkspaceStore.getState();
    expect(s.reuseSourceByEntry[firstId]).toBeUndefined();
    expect(Object.keys(s.reuseSourceByEntry)).toHaveLength(1);

    // clearBatch removes only that batch's markers. Reuse into 'compress'
    // (whose current batch is terminal) so a FRESH target2 batch is created
    // rather than appending to the still-queued 'convert' target.
    const { batchId: target2 } = await useWorkspaceStore
      .getState()
      .reuseAssets('compress', {}, [origA]);
    expect(Object.keys(useWorkspaceStore.getState().reuseSourceByEntry)).toHaveLength(
      2
    );
    useWorkspaceStore.getState().clearBatch(target);
    s = useWorkspaceStore.getState();
    expect(Object.keys(s.reuseSourceByEntry)).toHaveLength(1);
    const target2EntryId = s.workspace.batches[target2].files[0].id;
    expect(s.reuseSourceByEntry[target2EntryId]).toBeDefined();

    // clearWorkspace resets the map.
    useWorkspaceStore.getState().clearWorkspace();
    expect(useWorkspaceStore.getState().reuseSourceByEntry).toEqual({});
  });
});
