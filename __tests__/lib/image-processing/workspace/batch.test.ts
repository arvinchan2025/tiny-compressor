import {
  runBatch,
  createCancellationSignal,
  type PendingFileProcess,
} from '@/lib/image-processing/workspace/batch';
import { createBatchSettings, setFileOverride } from '@/lib/image-processing/workspace/settings';
import type { Batch, FileEntry, FileResult } from '@/lib/image-processing/workspace/types';
import type { ImageMetadata } from '@/lib/image-processing/types';
import { headerFixtures } from '../helpers/image-header-fixtures';

/**
 * A4 — Batch processing runner tests.
 *
 * Covers: failure isolation, cancellation, result retention, effective-settings
 * resolution, empty batch, input immutability, and the ENFORCED R-15
 * pre-allocation security precondition (the runner validates dimensions before
 * delegating to `processFile`; a metadata-less over-limit file is rejected
 * without the `processFile` being invoked at all).
 */

const safeMeta: ImageMetadata = {
  width: 10,
  height: 10,
  colorSpace: 'srgb',
  hasTransparency: false,
  colorDepth: 8,
  format: 'image/png',
  fileSize: 100,
  colorMode: 'rgb',
};

function makeFile(id: string, name: string, size = 100, meta?: ImageMetadata): FileEntry {
  return {
    id,
    name,
    size,
    type: 'image/png',
    file: new File(['x'], name, { type: 'image/png' }),
    metadata: meta ?? safeMeta,
  };
}

function makeBatch(files: FileEntry[], toolId: Batch['toolId'] = 'compress'): Batch {
  return {
    id: 'b1',
    toolId,
    files,
    settings: createBatchSettings({ quality: 80 }),
    status: 'queued',
    results: [],
    createdAt: 1,
  };
}

async function makeSuccessBlob(): Promise<Blob> {
  return new Blob(['out'], { type: 'image/png' });
}

/** A processFile stub that resolves a fixed-size blob, optional per-file failure. */
function stubProcess(
  failIds: ReadonlySet<string> = new Set(),
  capturedSettings: PendingFileProcess[] = []
) {
  return async (item: PendingFileProcess) => {
    capturedSettings.push(item);
    if (failIds.has(item.fileId)) {
      throw new Error(`boom for ${item.fileId}`);
    }
    return makeSuccessBlob();
  };
}

describe('runBatch — success', () => {
  it('marks a fully-successful batch as completed and records real results', async () => {
    const batch = makeBatch([makeFile('f1', 'a.png'), makeFile('f2', 'b.png')]);
    const result = await runBatch(batch, { processFile: stubProcess() });

    expect(result.status).toBe('completed');
    expect(result.results).toHaveLength(2);
    expect(result.results.every((r) => r.status === 'completed')).toBe(true);
    expect(result.results[0].outputSize).toBeGreaterThan(0);
    expect(result.results[0].output).toBeDefined();
    expect(result.results[0].fileId).toBe('f1');
  });

  it('is immutable: does not mutate the input batch', async () => {
    const batch = makeBatch([makeFile('f1', 'a.png')]);
    const before = JSON.stringify(batch);
    await runBatch(batch, { processFile: stubProcess() });
    expect(JSON.stringify(batch)).toBe(before);
  });

  it('an empty batch completes with no results', async () => {
    const batch = makeBatch([]);
    const result = await runBatch(batch, { processFile: stubProcess() });
    expect(result.status).toBe('completed');
    expect(result.results).toEqual([]);
  });
});

describe('runBatch — failure isolation (D15/D16)', () => {
  it('a per-file failure is isolated: batch is partially-failed, successful results retained', async () => {
    const batch = makeBatch([makeFile('f1', 'a.png'), makeFile('f2', 'b.png')]);
    const result = await runBatch(batch, {
      processFile: stubProcess(new Set(['f2'])),
    });

    expect(result.status).toBe('partially-failed');

    const f1 = result.results.find((r) => r.fileId === 'f1');
    const f2 = result.results.find((r) => r.fileId === 'f2');

    expect(f1?.status).toBe('completed');
    expect(f1?.output).toBeDefined(); // retained
    expect(f2?.status).toBe('failed');
    expect(f2?.error?.message).toBe('boom for f2');
    expect(f2?.output).toBeUndefined();
  });

  it('a batch where every file fails is fully-failed', async () => {
    const batch = makeBatch([makeFile('f1', 'a.png'), makeFile('f2', 'b.png')]);
    const result = await runBatch(batch, {
      processFile: stubProcess(new Set(['f1', 'f2'])),
    });
    expect(result.status).toBe('fully-failed');
    expect(result.results.every((r) => r.status === 'failed')).toBe(true);
  });
});

describe('runBatch — cancellation', () => {
  it('cancellation stops remaining work, marks remainder cancelled, retains done results', async () => {
    const batch = makeBatch([makeFile('f1', 'a.png'), makeFile('f2', 'b.png'), makeFile('f3', 'c.png')]);

    const signal = createCancellationSignal();
    let calls = 0;
    const cancelAfterFirst = async (): Promise<Blob> => {
      calls += 1;
      signal.cancel('user stopped');
      return makeSuccessBlob();
    };

    const result = await runBatch(batch, { processFile: cancelAfterFirst, cancellation: signal });

    // First file completed before the cancel signal was observed.
    expect(result.results[0].status).toBe('completed');
    // Remaining files cancelled, none processed past the cancel.
    expect(calls).toBe(1);
    expect(result.results.filter((r) => r.status === 'cancelled')).toHaveLength(2);
    expect(result.status).toBe('cancelled');
  });
});

describe('runBatch — effective settings resolution (A2 integration)', () => {
  it('uses per-file overrides while others inherit globals', async () => {
    let batch = makeBatch([makeFile('f1', 'a.png'), makeFile('f2', 'b.png')]);
    batch = {
      ...batch,
      settings: setFileOverride(batch.settings, 'f1', { quality: 10 }),
    };

    const captured: PendingFileProcess[] = [];
    await runBatch(batch, { processFile: stubProcess(new Set(), captured) });

    const byId = new Map(captured.map((c) => [c.fileId, c.settings]));
    expect(byId.get('f1')?.quality).toBe(10);
    expect(byId.get('f2')?.quality).toBe(80);
  });

  it('records a settingsSnapshot on each result', async () => {
    const batch = makeBatch([makeFile('f1', 'a.png')]);
    const result = await runBatch(batch, { processFile: stubProcess() });
    expect((result.results[0] as FileResult).settingsSnapshot).toEqual({ quality: 80 });
  });
});

describe('runBatch — ENFORCED R-15 pre-allocation security precondition', () => {
  function makeHeaderFile(header: Uint8Array, name = 'a.png'): File {
    return new File([header as unknown as BlobPart], name, { type: 'image/png' });
  }

  it('rejects a metadata-less over-limit file BEFORE processFile is invoked', async () => {
    // Real PNG header with an over-limit area (16384 * 10000 = 163.8M px > cap).
    const fileEntry: FileEntry = {
      id: 'f1',
      name: 'a.png',
      size: 100,
      type: 'image/png',
      file: makeHeaderFile(headerFixtures.png(16384, 10000)),
      // metadata ABSENT — forces the runner to read dimensions from the header.
    };
    const batch = makeBatch([fileEntry]);

    const processFile = jest.fn(async () => makeSuccessBlob());
    const result = await runBatch(batch, { processFile });

    // Security gate fired first: the injected processor must never run for an
    // over-limit file, and the file is recorded as failed (isolation preserved).
    expect(processFile).not.toHaveBeenCalled();
    expect(result.status).toBe('fully-failed');
    const r = result.results[0];
    expect(r.status).toBe('failed');
    expect(r.error?.message).toContain('exceed the safe limit');
  });

  it('passes validated metadata to processFile for a safe file', async () => {
    const fileEntry: FileEntry = {
      id: 'f1',
      name: 'a.png',
      size: 100,
      type: 'image/png',
      file: makeHeaderFile(headerFixtures.png(100, 100)),
      // metadata ABSENT — runner reads + validates dimensions from the header.
    };

    const captured: PendingFileProcess[] = [];
    const processFile = async (item: PendingFileProcess) => {
      captured.push(item);
      return makeSuccessBlob();
    };

    const batch = makeBatch([fileEntry]);
    await runBatch(batch, { processFile });

    expect(captured).toHaveLength(1);
    expect(captured[0].metadata?.width).toBe(100);
    expect(captured[0].metadata?.height).toBe(100);
  });
});
