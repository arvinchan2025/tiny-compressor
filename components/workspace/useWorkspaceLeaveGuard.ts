'use client';

import { useEffect } from 'react';

import { useWorkspaceStore, workspaceStoreSelectors } from './store';

export interface UseWorkspaceLeaveGuardOptions {
  enabled?: boolean;
}

export interface WorkspaceLeaveGuard {
  /** Computes the current leave-warning condition from live store state. */
  shouldWarn: () => boolean;
}

/**
 * B4 — Leave protection for the workspace.
 *
 * Warns ONLY on an actual page leave (`beforeunload`) when there are
 * undownloaded results or queued batches. Internal state transitions (New
 * Batch, batch switching) never trigger a warning — the workspace has no
 * internal routes, so no router interception is needed (avoids false warnings
 * on internal navigation). Never claims the session is restored.
 *
 * Uses `useWorkspaceStore.getState()` (non-subscribed reads) so the hook does
 * not cause re-renders; the `beforeunload` handler reads live state on demand.
 */
export function useWorkspaceLeaveGuard(
  opts?: UseWorkspaceLeaveGuardOptions
): WorkspaceLeaveGuard {
  const enabled = opts?.enabled ?? true;

  const shouldWarn = (): boolean => {
    const state = useWorkspaceStore.getState();
    return (
      workspaceStoreSelectors.hasAnyUndownloadedResults(state) ||
      state.workspace.queue.batchIds.length > 0
    );
  };

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!shouldWarn()) {
        return;
      }
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [enabled]);

  return { shouldWarn };
}
