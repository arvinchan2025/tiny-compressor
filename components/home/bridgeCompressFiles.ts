/**
 * D3-1 — Bridge helper for the above-the-fold direct compress entry.
 *
 * Seeds the user's selected files into the application-level (session-scoped)
 * workspace store so the Compress workspace page (`/compressor/compress-jpeg`)
 * shows them already queued in a compress batch. No auto-processing — the user
 * still presses Start in the workspace (Manual Start D05). Fully browser-local.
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

/** The compress tool id used by the Compress workspace pages. */
export const COMPRESS_TOOL_ID = 'compress' as const;

/** Default globals matching the compress-jpeg page (see its page.tsx). */
export const COMPRESS_DEFAULT_GLOBALS: Record<string, unknown> = {
  quality: 80,
  progressive: true,
};

/**
 * Seed files into the compress tool's current batch (creating one if needed)
 * and return the resulting batch id. Uses the store's existing `addFiles`
 * action, which never auto-processes (D05).
 */
export async function bridgeFilesToCompressBatch(
  files: File[]
): Promise<string> {
  const { batchId } = await useWorkspaceStore
    .getState()
    .addFiles(COMPRESS_TOOL_ID, COMPRESS_DEFAULT_GLOBALS, files);
  return batchId;
}
