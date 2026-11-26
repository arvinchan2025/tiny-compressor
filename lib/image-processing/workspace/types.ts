/**
 * A1 — Workspace shared contracts (frozen at end of Phase A).
 *
 * These types are the single source of truth for the Image Workspace:
 * Workspace, Batch, File, Result, Settings, Queue. Per the Implementation
 * Plan §6 / Agent Work Breakdown §8, these shared contracts are frozen at the
 * end of Phase A. After the freeze, any change to them requires Project
 * Director integration coordination and independent Code Reviewer review.
 *
 * Design notes:
 * - Settings are modelled as generic `Record<string, unknown>` so the toggle
 *   is tool-agnostic (Compress / Convert / Resize each expose their own keys,
 *   e.g. `quality`, `maxDimension`). The typed option normalization happens at
 *   the processing boundary (see `options.ts`), not in the shared model.
 * - The queue is modelled as an ordered list of batch ids plus a single active
 *   batch (workspace FIFO, product decision D15/D16).
 */

import type { ImageMetadata, ProcessingError } from '../types';

/** The primary tool of a batch. */
export type ToolId = 'compress' | 'convert' | 'resize' | 'optimize';

/** A single file within a batch. */
export interface FileEntry {
  id: string;
  /** The underlying browser File. */
  file: File;
  name: string;
  size: number;
  type: string;
  /** Metadata captured at intake (may be absent if not yet analyzed). */
  metadata?: ImageMetadata;
  /** Errors reported during intake/validation. */
  intakeErrors?: ProcessingError[];
}

/** Per-file lifecycle status. */
export type FileStatus =
  | 'pending'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled';

/** A processed file's result. */
export interface FileResult {
  id: string;
  fileId: string;
  status: FileStatus;
  /** Populated when `status` is 'completed'. */
  output?: {
    name: string;
    size: number;
    type: string;
    data: Blob;
  };
  originalSize: number;
  /** Populated when `status` is 'completed'. */
  outputSize?: number;
  error?: ProcessingError;
  processingTime?: number;
  /** Snapshot of the settings used for this file (for truthful "Download Requested" reporting). */
  settingsSnapshot: Record<string, unknown>;
}

/**
 * Batch settings model.
 *
 * - `globals`: the current global defaults for the batch's tool.
 * - `perFile`: per-file overrides, keyed by FileEntry id.
 */
export interface BatchSettingsModel {
  globals: Record<string, unknown>;
  perFile: Record<string, Record<string, unknown>>;
}

/** Batch lifecycle status (product decisions D15/D16). */
export type BatchStatus =
  | 'queued'
  | 'running'
  | 'completed'
  | 'partially-failed'
  | 'fully-failed'
  | 'cancelled';

/** A batch owned by a workspace, scoped to one primary tool. */
export interface Batch {
  id: string;
  toolId: ToolId;
  files: FileEntry[];
  settings: BatchSettingsModel;
  status: BatchStatus;
  results: FileResult[];
  createdAt: number;
  /** Set when the *batch* changes (versioning for freeze integrity). */
  version?: number;
}

/** Workspace FIFO queue (product decision D15). */
export interface QueueState {
  /** Batch ids in FIFO order (waiting + active). */
  batchIds: string[];
  /** The single currently-active batch, or null. */
  activeBatchId: string | null;
}

/** The workspace session state (in-session only; no cross-session persistence). */
export interface WorkspaceState {
  id: string;
  batches: Record<string, Batch>;
  queue: QueueState;
}

/** Factory for a blank queue. */
export function createQueueState(): QueueState {
  return { batchIds: [], activeBatchId: null };
}

/** Factory for a blank workspace session. */
export function createWorkspaceState(id: string): WorkspaceState {
  return {
    id,
    batches: {},
    queue: createQueueState(),
  };
}
