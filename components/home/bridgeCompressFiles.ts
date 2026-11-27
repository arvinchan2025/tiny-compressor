/**
 * D3-1 — Bridge helper for the above-the-fold direct compress entry.
 *
 * Seeds the user's selected files into the application-level (session-scoped)
 * workspace store so the matching Compress workspace page
 * (`/compressor/compress-{format}`) shows them already queued in a compress
 * batch. No auto-processing — the user still presses Start in the workspace
 * (Manual Start D05). Fully browser-local.
 *
 * Session-scoped only (D17/NOTE-3): the zustand store is a module-level
 * singleton that lives for the current SPA session. Nothing here writes to
 * localStorage / cookies / IndexedDB or any cross-session persistence.
 *
 * It reuses the store's existing `addFiles` action, so the intake semantics
 * are identical to the workspace's own intake: valid files are added to the
 * current queued batch for the tool (creating one if needed), and invalid
 * files are captured as visible-but-excluded entries that are never
 * auto-processed.
 */

import { useWorkspaceStore } from '@/components/workspace/store';
import {
  COMPRESS_DEFAULT_GLOBALS,
  type CompressPageFormat,
} from '@/lib/image-processing/workspace/compress-pages';

/** The compress tool id used by the Compress workspace pages. */
export const COMPRESS_TOOL_ID = 'compress' as const;

/**
 * Seed files into the compress tool's current batch (creating one if needed)
 * and return the resulting batch id. The caller chooses the target format, so
 * the new batch starts with that page's default globals.
 */
export async function bridgeFilesToCompressBatch(
  files: File[],
  format: CompressPageFormat
): Promise<string> {
  const { batchId } = await useWorkspaceStore
    .getState()
    .addFiles(COMPRESS_TOOL_ID, COMPRESS_DEFAULT_GLOBALS[format], files);
  return batchId;
}
