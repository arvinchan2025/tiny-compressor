import {
  reprocessSelected,
  retryFailed,
  restoreRetainedResults,
  deriveBatchStatus,
} from '@/lib/image-processing/workspace/reprocess';
import {
  createBatchSettings,
  effectiveFileSettings,
} from '@/lib/image-processing/workspace/settings';
import type {
  Batch,
  FileEntry,
  FileResult,
} from '@/lib/image-processing/workspace/types';

/**
 * A6 — Batch reprocessing tests (B4).
 *
 * Covers: same-settings retry, selected-only reprocessing, retained results,
 * failure-restore, status recompute, cancellation interplay, and input
 * immutability.
 */

function makeFile(id: string, name: string, size = 100): FileEntry {
  return {
    id,
    name,
    size,
    type: 'image/png',
    file: new File([new Uint8Array([1, 2, 3])], name, { type: 'image/png' }),
  };
}

function makeBatch(files: FileEntry[], results: FileResult[] = []): Batch {
  return {
    id: 'b1',
    toolId: 'compress',
    files,
    settings: createBatchSettings({ quality: 80 }),
    status: 'completed',
    results,
    createdAt: 1,
  };
}

function makeResult(
  fileId: string,
  status: FileResult['status'],
  snapshot: Record<string, unknown> = { quality: 80 }
): FileResult {
  return {
    id: `res_${fileId}`,
    fileId,
    status,
    originalSize: 100,
    settingsSnapshot: { ...snapshot },
  };
}

describe('deriveBatchStatus', () => {
  it('empty results → completed', () => {
    expect(deriveBatchStatus([])).toBe('completed');
  });

  it('all completed → completed', () => {
    expect(
      deriveBatchStatus([makeResult('f1', 'completed'), makeResult('f2', 'completed')])
    ).toBe('completed');
  });

  it('any cancelled → cancelled', () => {
    expect(
      deriveBatchStatus([makeResult('f1', 'completed'), makeResult('f2', 'cancelled')])
    ).toBe('cancelled');
  });

  it('none completed and at least one failed → fully-failed', () => {
    expect(
      deriveBatchStatus([makeResult('f1', 'failed'), makeResult('f2', 'failed')])
    ).toBe('fully-failed');
  });

  it('some completed and some failed → partially-failed', () => {
    expect(
      deriveBatchStatus([makeResult('f1', 'completed'), makeResult('f2', 'failed')])
    ).toBe('partially-failed');
  });
});

describe('reprocessSelected', () => {
  it('detaches only the selected results, keeps the rest and the files', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png'), makeFile('f2', 'b.png'), makeFile('f3', 'c.png')],
      [
        makeResult('f1', 'completed'),
        makeResult('f2', 'failed'),
        makeResult('f3', 'completed'),
      ]
    );

    const { batch: next, retained } = reprocessSelected(batch, ['f1', 'f2']);

    // Selected results removed from the runnable batch; f3 untouched.
    expect(next.results.map((r) => r.fileId)).toEqual(['f3']);
    expect(next.results[0]).toBe(batch.results[2]);
    // Files array is kept intact (runner treats selected files as fresh pending).
    expect(next.files.map((f) => f.id)).toEqual(['f1', 'f2', 'f3']);
    // Status is re-runnable.
    expect(next.status).toBe('queued');
    // Retained = the removed previous results, regardless of prior status.
    expect(retained.map((r) => r.fileId)).toEqual(['f1', 'f2']);
    expect(retained[0].status).toBe('completed');
    expect(retained[1].status).toBe('failed');
  });

  it('applies overridePatch as a per-file override for each selected file', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png'), makeFile('f2', 'b.png')],
      [makeResult('f1', 'completed'), makeResult('f2', 'completed')]
    );

    const { batch: next } = reprocessSelected(batch, ['f1', 'f2'], { quality: 10 });

    expect(effectiveFileSettings(next.settings, 'f1').quality).toBe(10);
    expect(effectiveFileSettings(next.settings, 'f2').quality).toBe(10);
    // Globals untouched.
    expect(next.settings.globals.quality).toBe(80);
  });

  it('overridePatch with undefined values is applied without error', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png')],
      [makeResult('f1', 'completed')]
    );

    const { batch: next } = reprocessSelected(batch, ['f1'], { quality: undefined });

    expect(next.settings.perFile.f1).toEqual({ quality: undefined });
    expect(effectiveFileSettings(next.settings, 'f1').quality).toBeUndefined();
  });

  it('fileIds not in the batch are ignored', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png')],
      [makeResult('f1', 'completed')]
    );

    const { batch: next, retained } = reprocessSelected(batch, ['ghost'], {
      quality: 10,
    });

    expect(retained).toEqual([]);
    expect(next.results.map((r) => r.fileId)).toEqual(['f1']);
    expect(next.settings.perFile.ghost).toBeUndefined();
    expect(next.status).toBe('queued');
  });

  it('empty selection removes nothing and retains nothing', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png')],
      [makeResult('f1', 'completed')]
    );

    const { batch: next, retained } = reprocessSelected(batch, []);

    expect(retained).toEqual([]);
    expect(next.results.map((r) => r.fileId)).toEqual(['f1']);
    expect(next.status).toBe('queued');
  });

  it('is immutable: does not mutate the input batch', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png'), makeFile('f2', 'b.png')],
      [makeResult('f1', 'completed'), makeResult('f2', 'failed')]
    );
    const before = JSON.stringify(batch);

    reprocessSelected(batch, ['f1'], { quality: 10 });

    expect(JSON.stringify(batch)).toBe(before);
  });
});

describe('retryFailed', () => {
  it('auto-selects only failed files and retains their results', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png'), makeFile('f2', 'b.png'), makeFile('f3', 'c.png')],
      [
        makeResult('f1', 'completed'),
        makeResult('f2', 'failed', { quality: 30 }),
        makeResult('f3', 'failed', { quality: 50 }),
      ]
    );

    const { batch: next, retained } = retryFailed(batch);

    // Only failed results removed; completed result untouched.
    expect(next.results.map((r) => r.fileId)).toEqual(['f1']);
    expect(next.results[0]).toBe(batch.results[0]);
    expect(retained.map((r) => r.fileId)).toEqual(['f2', 'f3']);
    expect(next.status).toBe('queued');
  });

  it('applies EACH failed file own settingsSnapshot as its per-file override', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png'), makeFile('f2', 'b.png')],
      [
        makeResult('f1', 'failed', { quality: 30, maxDimension: 500 }),
        makeResult('f2', 'failed', { quality: 50 }),
      ]
    );

    const { batch: next } = retryFailed(batch);

    // Same settings as each failed attempt (snapshot may differ per file).
    expect(effectiveFileSettings(next.settings, 'f1')).toEqual({
      quality: 30,
      maxDimension: 500,
    });
    expect(effectiveFileSettings(next.settings, 'f2')).toEqual({ quality: 50 });
    // Globals untouched.
    expect(next.settings.globals.quality).toBe(80);
  });

  it('is a no-op (aside from status) when there are no failed results', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png')],
      [makeResult('f1', 'completed')]
    );

    const { batch: next, retained } = retryFailed(batch);

    expect(retained).toEqual([]);
    expect(next.results.map((r) => r.fileId)).toEqual(['f1']);
    expect(next.status).toBe('queued');
  });

  it('is immutable: does not mutate the input batch', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png'), makeFile('f2', 'b.png')],
      [makeResult('f1', 'completed'), makeResult('f2', 'failed')]
    );
    const before = JSON.stringify(batch);

    retryFailed(batch);

    expect(JSON.stringify(batch)).toBe(before);
  });
});

describe('restoreRetainedResults', () => {
  it('replaces a new failed result with the retained completed result', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png'), makeFile('f2', 'b.png')],
      [
        makeResult('f1', 'failed'),
        makeResult('f2', 'completed'),
      ]
    );
    const retained = [makeResult('f1', 'completed', { quality: 10 })];

    const next = restoreRetainedResults(batch, retained);

    const f1 = next.results.find((r) => r.fileId === 'f1');
    expect(f1?.status).toBe('completed');
    expect(f1?.settingsSnapshot).toEqual({ quality: 10 });
    // Untouched results keep their identity.
    expect(next.results.find((r) => r.fileId === 'f2')).toBe(batch.results[1]);
  });

  it('keeps the new result when the file succeeded again', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png')],
      [makeResult('f1', 'completed', { quality: 99 })]
    );
    const retained = [makeResult('f1', 'completed', { quality: 10 })];

    const next = restoreRetainedResults(batch, retained);

    expect(next.results[0]).toBe(batch.results[0]);
    expect(next.results[0].settingsSnapshot).toEqual({ quality: 99 });
  });

  it('never replaces a cancelled or completed result', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png'), makeFile('f2', 'b.png')],
      [makeResult('f1', 'cancelled'), makeResult('f2', 'completed')]
    );
    const retained = [makeResult('f1', 'completed'), makeResult('f2', 'completed')];

    const next = restoreRetainedResults(batch, retained);

    expect(next.results[0].status).toBe('cancelled');
    expect(next.results[1].status).toBe('completed');
  });

  it('ignores retained entries with no matching file', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png')],
      [makeResult('f1', 'failed')]
    );
    const retained = [makeResult('ghost', 'completed')];

    const next = restoreRetainedResults(batch, retained);

    expect(next.results[0].status).toBe('failed');
  });

  it('recomputes a truthful status after restore', () => {
    // f1 restored to completed, f2 stays failed → partially-failed.
    const batch = makeBatch(
      [makeFile('f1', 'a.png'), makeFile('f2', 'b.png')],
      [makeResult('f1', 'failed'), makeResult('f2', 'failed')]
    );
    const retained = [makeResult('f1', 'completed')];

    const next = restoreRetainedResults(batch, retained);

    expect(next.status).toBe('partially-failed');

    // All restored → completed.
    const all = restoreRetainedResults(batch, [
      makeResult('f1', 'completed'),
      makeResult('f2', 'completed'),
    ]);
    expect(all.status).toBe('completed');
  });

  it('is immutable: does not mutate the input batch', () => {
    const batch = makeBatch(
      [makeFile('f1', 'a.png')],
      [makeResult('f1', 'failed')]
    );
    const retained = [makeResult('f1', 'completed')];
    const before = JSON.stringify(batch);

    restoreRetainedResults(batch, retained);

    expect(JSON.stringify(batch)).toBe(before);
  });
});
