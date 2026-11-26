/**
 * TASK-8 Phase B — Workspace Zustand store (module-level singleton, D17).
 *
 * App-level in-session shared state for the Image Workspace. All frozen-shape
 * transitions are immutable; `version` is bumped on every batch replacement.
 *
 * The store owns the UI-only maps/arrays that sit alongside the frozen
 * `WorkspaceState`:
 *  - `currentBatchByTool`: the active batch id per tool (files are appended to
 *    the current batch for a tool).
 *  - `activeRun`: cancellation signals for in-flight batch runs.
 *  - `retainedByBatch`: previous results retained during reprocessing/retry.
 *  - `processFileByBatch`: the injected processing function per batch.
 *  - `downloadedResultIds`: result ids the user has already downloaded.
 */

import { create } from 'zustand';

import {
  type Batch,
  type FileEntry,
  type FileResult,
  type ToolId,
  type WorkspaceState,
  createWorkspaceState,
} from '@/lib/image-processing/workspace/types';
import {
  createBatchSettings,
  resetFileOverride as resetFileOverrideSettings,
  setFileOverride as setFileOverrideSettings,
  setGlobals as setGlobalsSettings,
} from '@/lib/image-processing/workspace/settings';
import {
  type CancellationSignal,
  type ProcessFile,
  createCancellationSignal,
  runBatch,
} from '@/lib/image-processing/workspace/batch';
import {
  advanceAfterTerminal,
  dequeueWaiting,
  enqueueBatch,
  isQueued,
  promoteNext,
} from '@/lib/image-processing/workspace/queue';
import {
  reprocessSelected,
  restoreRetainedResults,
  retryFailed,
} from '@/lib/image-processing/workspace/reprocess';
import {
  type ReuseAssetKind,
  type ReusableAsset,
  buildReuseIntakeSpecs,
  deriveReusableAssets,
} from '@/lib/image-processing/workspace/reuse';
import { createImageFile } from '@/lib/image-processing/image-file';

/** Terminal batch statuses (a batch in one of these cannot be (re)started). */
const TERMINAL_STATUSES: ReadonlySet<Batch['status']> = new Set([
  'completed',
  'partially-failed',
  'fully-failed',
  'cancelled',
]);

function isTerminal(status: Batch['status']): boolean {
  return TERMINAL_STATUSES.has(status);
}

/** Bump a batch's version (frozen-shape integrity). */
function nextVersion(batch: Batch): number {
  return (batch.version ?? 0) + 1;
}

/** Generate a unique file id (used for intake-failed entries). */
let fileIdCounter = 0;
function generateFileId(): string {
  fileIdCounter += 1;
  return `file_${Date.now()}_${Math.random().toString(36).slice(2, 9)}_${fileIdCounter}`;
}

/**
 * UI-only snapshot of where a reused entry came from (D20). Minimal display
 * data only — NO live reference to the source batch/entry, NO navigation.
 */
export interface ReuseSourceMarker {
  sourceBatchSeq: number;
  sourceAssetName: string;
  kind: ReuseAssetKind;
}

export interface WorkspaceStoreState {
  workspace: WorkspaceState;
  currentBatchByTool: Record<ToolId, string>;
  activeRun: Record<string, CancellationSignal>;
  retainedByBatch: Record<string, Record<string, FileResult>>;
  processFileByBatch: Record<string, ProcessFile>;
  downloadedResultIds: string[];
  /** UI-only source markers for entries added via `reuseAssets` (C1b). */
  reuseSourceByEntry: Record<string, ReuseSourceMarker>;
}

export interface WorkspaceStoreActions {
  createNewBatch(
    toolId: ToolId,
    defaultGlobals: Record<string, unknown>
  ): string;
  addFiles(
    toolId: ToolId,
    defaultGlobals: Record<string, unknown>,
    files: File[]
  ): Promise<{ batchId: string; added: number; invalidCount: number }>;
  reuseAssets(
    toolId: ToolId,
    defaultGlobals: Record<string, unknown>,
    assets: ReusableAsset[]
  ): Promise<{ batchId: string; added: number; invalidCount: number }>;
  removeFile(batchId: string, fileId: string): void;
  setGlobals(batchId: string, patch: Record<string, unknown>): void;
  setFileOverride(
    batchId: string,
    fileId: string,
    patch: Record<string, unknown>
  ): void;
  resetFileOverride(
    batchId: string,
    fileId: string,
    keys?: readonly string[]
  ): void;
  startBatch(batchId: string, processFile: ProcessFile): void;
  retryFailed(batchId: string, processFile: ProcessFile): void;
  reprocessSelected(
    batchId: string,
    fileIds: string[],
    overridePatch: Record<string, unknown> | undefined,
    processFile: ProcessFile
  ): void;
  cancelActive(): void;
  dequeueWaiting(batchId: string): void;
  clearBatch(batchId: string): void;
  clearWorkspace(): void;
  markDownloaded(resultIds: string[]): void;
  /** Internal: drive one batch to a terminal state. Not for direct UI use. */
  __run(batchId: string): Promise<void>;
}

export type WorkspaceStore = WorkspaceStoreState & WorkspaceStoreActions;

export const useWorkspaceStore = create<WorkspaceStore>()((set, get) => {
  /** Replace one batch immutably, bumping its version. */
  function replaceBatch(batchId: string, batch: Batch): void {
    set((s) => {
      const current = s.workspace.batches[batchId];
      if (!current) {
        return s;
      }
      return {
        workspace: {
          ...s.workspace,
          batches: {
            ...s.workspace.batches,
            [batchId]: { ...batch, version: nextVersion(current) },
          },
        },
      };
    });
  }

  /** Enqueue + promote a batch and start it if it became active. */
  function enqueueAndMaybeRun(batchId: string): void {
    let queue = enqueueBatch(get().workspace.queue, batchId);
    queue = promoteNext(queue);
    set((s) => ({ workspace: { ...s.workspace, queue } }));
    if (queue.activeBatchId === batchId) {
      void get().__run(batchId);
    }
  }

  /** Internal run driver (see spec). */
  async function __run(batchId: string): Promise<void> {
    const initial = get().workspace.batches[batchId];
    if (!initial || get().activeRun[batchId]) {
      return;
    }

    // Mark running (version+1).
    replaceBatch(batchId, { ...initial, status: 'running' });

    const signal = createCancellationSignal();
    set((s) => ({ activeRun: { ...s.activeRun, [batchId]: signal } }));

    const processFile = get().processFileByBatch[batchId];
    if (!processFile) {
      // Defensive: no processor registered — clean up and bail.
      set((s) => {
        const activeRun = { ...s.activeRun };
        delete activeRun[batchId];
        return { activeRun };
      });
      return;
    }

    const runningBatch = get().workspace.batches[batchId];
    if (!runningBatch) {
      return;
    }

    try {
      let finished = await runBatch(runningBatch, {
        processFile,
        cancellation: signal,
      });

      // Restore retained results (reprocessing/retry) if any were held.
      const retained = get().retainedByBatch[batchId];
      if (retained) {
        finished = restoreRetainedResults(finished, Object.values(retained));
        set((s) => {
          const retainedByBatch = { ...s.retainedByBatch };
          delete retainedByBatch[batchId];
          return { retainedByBatch };
        });
      }

      // A settling cancelled run must never re-insert a removed batch.
      if (get().workspace.batches[batchId]) {
        replaceBatch(batchId, finished);
      }
    } catch (error) {
      // Unexpected runner failure (per-file failures are handled inside
      // runBatch). Surface it and mark the batch failed so the UI is not left
      // stuck in 'running'; the finally block clears the run and advances.
      console.error(
        `Workspace batch ${batchId} run failed unexpectedly`,
        error
      );
      if (get().workspace.batches[batchId]) {
        replaceBatch(batchId, {
          ...get().workspace.batches[batchId]!,
          status: 'fully-failed',
        });
      }
    } finally {
      // ALWAYS clear the in-flight marker, even on an unexpected throw.
      set((s) => {
        const activeRun = { ...s.activeRun };
        delete activeRun[batchId];
        return { activeRun };
      });

      // Auto-continue to the next queued batch (cross-tool via its own
      // processor). Only when this batch still exists: a settling run for a
      // CLEARED batch must not touch the queue — clearBatch already promoted
      // and started the next batch (F2), and advanceAfterTerminal would
      // otherwise drop the newly promoted active batch.
      if (get().workspace.batches[batchId]) {
        const queue = advanceAfterTerminal(get().workspace.queue);
        set((s) => ({ workspace: { ...s.workspace, queue } }));
        const nextId = queue.activeBatchId;
        if (nextId) {
          const next = get().workspace.batches[nextId];
          if (next && next.status === 'queued') {
            void get().__run(nextId);
          }
        }
      }
    }
  }

  return {
    workspace: createWorkspaceState('session'),
    currentBatchByTool: {} as Record<ToolId, string>,
    activeRun: {},
    retainedByBatch: {},
    processFileByBatch: {},
    downloadedResultIds: [] as string[],
    reuseSourceByEntry: {},

    createNewBatch: (toolId, defaultGlobals) => {
      const id = `b_${toolId}_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 7)}`;
      const batch: Batch = {
        id,
        toolId,
        files: [],
        settings: createBatchSettings(defaultGlobals),
        status: 'queued',
        results: [],
        createdAt: Date.now(),
        version: 1,
      };
      set((s) => ({
        workspace: {
          ...s.workspace,
          batches: { ...s.workspace.batches, [id]: batch },
        },
        currentBatchByTool: { ...s.currentBatchByTool, [toolId]: id },
      }));
      return id;
    },

    addFiles: async (toolId, defaultGlobals, files) => {
      let batchId = get().currentBatchByTool[toolId];
      let batch = batchId ? get().workspace.batches[batchId] : undefined;
      // D05: adding files never auto-processes. Files added while a batch is
      // RUNNING must NOT be appended to it — the runner captured a snapshot of
      // the batch before the run and would overwrite the appended files when
      // it settles. They belong to a fresh queued batch ready for a manual
      // start. Only a 'queued' batch accepts appends; terminal or missing
      // batches also get a fresh one.
      if (!batch || batch.status !== 'queued') {
        batchId = get().createNewBatch(toolId, defaultGlobals);
        batch = get().workspace.batches[batchId];
      }
      if (!batchId || !batch) {
        // Unreachable in practice; keep the return type honest.
        return { batchId: '', added: 0, invalidCount: files.length };
      }

      const entries: FileEntry[] = [];
      let added = 0;
      let invalidCount = 0;

      for (const file of files) {
        try {
          // C2/D19: the workspace never wants preview object URLs — always
          // intake with `{ preview: false }` so no URL is created at all.
          const imageFile = await createImageFile(file, { preview: false });
          entries.push({
            id: imageFile.id,
            file,
            name: file.name,
            size: file.size,
            type: file.type,
            ...(imageFile.metadata !== undefined
              ? { metadata: imageFile.metadata }
              : {}),
          });
          added += 1;
        } catch (error) {
          entries.push({
            id: generateFileId(),
            file,
            name: file.name,
            size: file.size,
            type: file.type,
            intakeErrors: [
              {
                code: 'INTAKE_FAILED',
                message:
                  error instanceof Error ? error.message : String(error),
                file: file.name,
              },
            ],
          });
          invalidCount += 1;
        }
      }

      set((s) => {
        const current = s.workspace.batches[batchId];
        if (!current) {
          return s;
        }
        return {
          workspace: {
            ...s.workspace,
            batches: {
              ...s.workspace.batches,
              [batchId]: {
                ...current,
                files: [...current.files, ...entries],
                version: nextVersion(current),
              },
            },
          },
        };
      });

      return { batchId, added, invalidCount };
    },

    reuseAssets: async (toolId, defaultGlobals, assets) => {
      let batchId = get().currentBatchByTool[toolId];
      let batch = batchId ? get().workspace.batches[batchId] : undefined;
      // F1 parity with addFiles: only a 'queued' current batch accepts
      // appends; running/terminal/missing batches get a fresh queued batch.
      // Adding never auto-processes (D05) — processing stays in runBatch only.
      if (!batch || batch.status !== 'queued') {
        batchId = get().createNewBatch(toolId, defaultGlobals);
        batch = get().workspace.batches[batchId];
      }
      if (!batchId || !batch) {
        // Unreachable in practice; keep the return type honest.
        return { batchId: '', added: 0, invalidCount: assets.length };
      }

      const specs = buildReuseIntakeSpecs(assets);
      const entries: FileEntry[] = [];
      const markers: Record<string, ReuseSourceMarker> = {};
      let added = 0;
      let invalidCount = 0;

      for (const spec of specs) {
        try {
          // D22: re-validate BOTH originals and outputs through the guarded
          // intake. `{ preview: false }` — the workspace never wants preview
          // object URLs (C2/D19). Source batches/results are NEVER mutated
          // (D12/D13): originals share the source File reference, outputs wrap
          // the result Blob without copying bytes.
          const imageFile = await createImageFile(spec.file, {
            preview: false,
          });
          const entryId = imageFile.id;
          entries.push({
            id: entryId,
            file: spec.file,
            name: spec.name,
            size: spec.file.size,
            type: spec.type,
            ...(imageFile.metadata !== undefined
              ? { metadata: imageFile.metadata }
              : {}),
          });
          markers[entryId] = spec.marker;
          added += 1;
        } catch (error) {
          // Intake-failed entries are captured as invalid and never
          // auto-processed (same shape as addFiles' catch branch).
          entries.push({
            id: generateFileId(),
            file: spec.file,
            name: spec.name,
            size: spec.file.size,
            type: spec.type,
            intakeErrors: [
              {
                code: 'INTAKE_FAILED',
                message:
                  error instanceof Error ? error.message : String(error),
                file: spec.name,
              },
            ],
          });
          invalidCount += 1;
        }
      }

      set((s) => {
        const current = s.workspace.batches[batchId];
        if (!current) {
          return s;
        }
        return {
          workspace: {
            ...s.workspace,
            batches: {
              ...s.workspace.batches,
              [batchId]: {
                ...current,
                files: [...current.files, ...entries],
                version: nextVersion(current),
              },
            },
          },
          reuseSourceByEntry: { ...s.reuseSourceByEntry, ...markers },
        };
      });

      return { batchId, added, invalidCount };
    },

    removeFile: (batchId, fileId) => {
      set((s) => {
        const current = s.workspace.batches[batchId];
        if (!current) {
          return s;
        }
        const perFile = { ...current.settings.perFile };
        delete perFile[fileId];
        // C2: drop the source marker for the removed entry.
        const reuseSourceByEntry = { ...s.reuseSourceByEntry };
        delete reuseSourceByEntry[fileId];
        return {
          workspace: {
            ...s.workspace,
            batches: {
              ...s.workspace.batches,
              [batchId]: {
                ...current,
                files: current.files.filter((f) => f.id !== fileId),
                settings: { ...current.settings, perFile },
                results: current.results.filter((r) => r.fileId !== fileId),
                version: nextVersion(current),
              },
            },
          },
          reuseSourceByEntry,
        };
      });
    },

    setGlobals: (batchId, patch) => {
      set((s) => {
        const current = s.workspace.batches[batchId];
        if (!current) {
          return s;
        }
        return {
          workspace: {
            ...s.workspace,
            batches: {
              ...s.workspace.batches,
              [batchId]: {
                ...current,
                settings: setGlobalsSettings(current.settings, patch),
                version: nextVersion(current),
              },
            },
          },
        };
      });
    },

    setFileOverride: (batchId, fileId, patch) => {
      set((s) => {
        const current = s.workspace.batches[batchId];
        if (!current) {
          return s;
        }
        return {
          workspace: {
            ...s.workspace,
            batches: {
              ...s.workspace.batches,
              [batchId]: {
                ...current,
                settings: setFileOverrideSettings(
                  current.settings,
                  fileId,
                  patch
                ),
                version: nextVersion(current),
              },
            },
          },
        };
      });
    },

    resetFileOverride: (batchId, fileId, keys) => {
      set((s) => {
        const current = s.workspace.batches[batchId];
        if (!current) {
          return s;
        }
        return {
          workspace: {
            ...s.workspace,
            batches: {
              ...s.workspace.batches,
              [batchId]: {
                ...current,
                settings: resetFileOverrideSettings(
                  current.settings,
                  fileId,
                  keys
                ),
                version: nextVersion(current),
              },
            },
          },
        };
      });
    },

    startBatch: (batchId, processFile) => {
      const batch = get().workspace.batches[batchId];
      if (!batch) {
        return;
      }
      if (batch.status === 'running' || isTerminal(batch.status)) {
        return;
      }
      if (!hasValidFiles(batch)) {
        return;
      }
      set((s) => ({
        processFileByBatch: {
          ...s.processFileByBatch,
          [batchId]: processFile,
        },
      }));
      enqueueAndMaybeRun(batchId);
    },

    retryFailed: (batchId, processFile) => {
      const batch = get().workspace.batches[batchId];
      if (!batch) {
        return;
      }
      if (batch.status === 'running') {
        return;
      }
      const prep = retryFailed(batch);
      const retained: Record<string, FileResult> = {};
      for (const result of prep.retained) {
        retained[result.fileId] = result;
      }
      set((s) => ({
        retainedByBatch: { ...s.retainedByBatch, [batchId]: retained },
        processFileByBatch: {
          ...s.processFileByBatch,
          [batchId]: processFile,
        },
      }));
      replaceBatch(batchId, prep.batch);
      enqueueAndMaybeRun(batchId);
    },

    reprocessSelected: (batchId, fileIds, overridePatch, processFile) => {
      const batch = get().workspace.batches[batchId];
      if (!batch) {
        return;
      }
      if (batch.status === 'running') {
        return;
      }
      const prep = reprocessSelected(batch, fileIds, overridePatch);
      const retained: Record<string, FileResult> = {};
      for (const result of prep.retained) {
        retained[result.fileId] = result;
      }
      set((s) => ({
        retainedByBatch: { ...s.retainedByBatch, [batchId]: retained },
        processFileByBatch: {
          ...s.processFileByBatch,
          [batchId]: processFile,
        },
      }));
      replaceBatch(batchId, prep.batch);
      enqueueAndMaybeRun(batchId);
    },

    cancelActive: () => {
      const activeBatchId = get().workspace.queue.activeBatchId;
      if (activeBatchId) {
        const signal = get().activeRun[activeBatchId];
        if (signal) {
          // Signals stored here always come from `createCancellationSignal`,
          // which extends the frozen `CancellationSignal` with `cancel`.
          (
            signal as CancellationSignal & {
              cancel: (reason?: string) => void;
            }
          ).cancel();
        }
      }
    },

    dequeueWaiting: (batchId) => {
      const queue = get().workspace.queue;
      if (isQueued(queue, batchId) && batchId !== queue.activeBatchId) {
        set((s) => ({
          workspace: {
            ...s.workspace,
            queue: dequeueWaiting(s.workspace.queue, batchId),
          },
          processFileByBatch: (() => {
            const next = { ...s.processFileByBatch };
            delete next[batchId];
            return next;
          })(),
          retainedByBatch: (() => {
            const next = { ...s.retainedByBatch };
            delete next[batchId];
            return next;
          })(),
        }));
      }
    },

    clearBatch: (batchId) => {
      const wasActive = get().workspace.queue.activeBatchId === batchId;
      if (wasActive) {
        get().cancelActive();
      }
      let promotedId: string | null = null;
      set((s) => {
        const batches = { ...s.workspace.batches };
        // Capture the cleared batch's file ids so their source markers are
        // removed too (C2).
        const clearedFileIds = batches[batchId]?.files.map((f) => f.id) ?? [];
        delete batches[batchId];

        const currentBatchByTool = { ...s.currentBatchByTool };
        for (const [toolId, id] of Object.entries(currentBatchByTool)) {
          if (id === batchId) {
            delete currentBatchByTool[toolId as ToolId];
          }
        }

        const activeRun = { ...s.activeRun };
        delete activeRun[batchId];

        const retainedByBatch = { ...s.retainedByBatch };
        delete retainedByBatch[batchId];

        const processFileByBatch = { ...s.processFileByBatch };
        delete processFileByBatch[batchId];

        const reuseSourceByEntry = { ...s.reuseSourceByEntry };
        for (const fileId of clearedFileIds) {
          delete reuseSourceByEntry[fileId];
        }

        // If the cleared batch was the ACTIVE one, the queue would otherwise
        // stall: the settling cancelled run sees the batch removed and must
        // not advance the queue (see __run). Promote the next waiting batch
        // here so it runs to completion.
        const queue = promoteNext({
          batchIds: s.workspace.queue.batchIds.filter((id) => id !== batchId),
          activeBatchId:
            s.workspace.queue.activeBatchId === batchId
              ? null
              : s.workspace.queue.activeBatchId,
        });
        promotedId = queue.activeBatchId;

        return {
          workspace: { ...s.workspace, batches, queue },
          currentBatchByTool,
          activeRun,
          retainedByBatch,
          processFileByBatch,
          reuseSourceByEntry,
        };
      });
      // Start the promoted batch (only when we cleared the active one and a
      // waiting batch was promoted).
      if (wasActive && promotedId !== null) {
        const next = get().workspace.batches[promotedId];
        if (next && next.status === 'queued') {
          void get().__run(promotedId);
        }
      }
    },

    clearWorkspace: () => {
      get().cancelActive();
      set(() => ({
        workspace: createWorkspaceState('session'),
        currentBatchByTool: {} as Record<ToolId, string>,
        activeRun: {},
        retainedByBatch: {},
        processFileByBatch: {},
        downloadedResultIds: [] as string[],
        reuseSourceByEntry: {},
      }));
    },

    markDownloaded: (resultIds) => {
      set((s) => ({
        downloadedResultIds: [
          ...new Set([...s.downloadedResultIds, ...resultIds]),
        ],
      }));
    },

    __run,
  };
});

/* ------------------------------------------------------------------ */
/* Selectors (plain functions over the store state)                    */
/* ------------------------------------------------------------------ */

export function getBatch(
  s: WorkspaceStoreState,
  batchId: string
): Batch | undefined {
  return s.workspace.batches[batchId];
}

export function activeBatchId(s: WorkspaceStoreState): string | null {
  return s.workspace.queue.activeBatchId;
}

export function waitingBatchIds(s: WorkspaceStoreState): string[] {
  return s.workspace.queue.batchIds.filter(
    (id) => id !== s.workspace.queue.activeBatchId
  );
}

export function hasValidFiles(b: Batch): boolean {
  return b.files.some((f) => !(f.intakeErrors && f.intakeErrors.length > 0));
}

export function hasUndownloadedResults(
  s: WorkspaceStoreState,
  batchId: string
): boolean {
  const batch = s.workspace.batches[batchId];
  if (!batch) {
    return false;
  }
  return batch.results.some(
    (r) =>
      r.status === 'completed' &&
      r.output !== undefined &&
      !s.downloadedResultIds.includes(r.id)
  );
}

export function hasAnyUndownloadedResults(s: WorkspaceStoreState): boolean {
  return Object.values(s.workspace.batches).some((b) =>
    hasUndownloadedResults(s, b.id)
  );
}

/**
 * Reusable assets for a target batch (C1b). Delegates to the pure
 * `deriveReusableAssets` derivation (D21: the target batch's own assets are
 * excluded). Throws-safe for a missing batch — the derivation returns an empty
 * list.
 */
export function reusableAssets(
  s: WorkspaceStoreState,
  batchId: string
): ReusableAsset[] {
  return deriveReusableAssets(s.workspace, batchId);
}

export const workspaceStoreSelectors = {
  getBatch,
  activeBatchId,
  waitingBatchIds,
  hasValidFiles,
  hasUndownloadedResults,
  hasAnyUndownloadedResults,
  reusableAssets,
};
