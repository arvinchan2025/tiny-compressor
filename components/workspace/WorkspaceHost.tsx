'use client';

import { useState } from 'react';

import type { Locale } from '@/lib/i18n';
import type { ProcessFile } from '@/lib/image-processing/workspace/batch';
import type { FileResult } from '@/lib/image-processing/workspace/types';

import { useWorkspaceStore, workspaceStoreSelectors } from './store';
import FileIntakePanel from './FileIntakePanel';
import OriginalFilesPanel from './OriginalFilesPanel';
import SettingsPanel from './SettingsPanel';
import StartControls from './StartControls';
import ResultsPanel from './ResultsPanel';
import StandardButton from '@/components/ui/StandardButton';
import StandardIcon from '@/components/ui/StandardIcon';

export interface WorkspaceHostProps {
  locale: Locale;
  toolId: 'compress' | 'convert' | 'resize';
  /** compress: target compression format (e.g. 'jpeg', 'webp'). */
  format?: string;
  /** convert: target format. */
  targetFormat?: string;
  defaultGlobals?: Record<string, unknown>;
  t: (key: string, params?: Record<string, string | number>) => string;
  processFile: ProcessFile;
  /**
   * Tool-specific translations (e.g. the `resize` module) forwarded to the
   * SettingsPanel so tool-specific labels/descriptions can be rendered.
   */
  translations?: Record<string, unknown>;
  /**
   * When provided, the Clear Workspace button delegates to this callback
   * (page-level ClearWarningsModal) instead of the internal inline confirm.
   * Kept optional so the internal flow remains the fallback when absent.
   */
  onRequestClearWorkspace?: () => void;
  /** When provided, forwards to ResultsPanel so the page can open the
   *  Before/After preview overlay. */
  onPreview?: (result: FileResult) => void;
}

/**
 * Routing-agnostic workspace shell used by BOTH the Compress and Convert
 * pages. Owns no navigation; the page wires the injected `t` and `processFile`.
 */
export default function WorkspaceHost({
  toolId,
  defaultGlobals,
  t,
  processFile,
  onRequestClearWorkspace,
  onPreview,
  translations,
}: WorkspaceHostProps) {
  const batchId = useWorkspaceStore((s) => s.currentBatchByTool[toolId]);
  const batch = useWorkspaceStore((s) =>
    batchId !== undefined ? s.workspace.batches[batchId] : undefined
  );
  const activeBatchId = useWorkspaceStore(workspaceStoreSelectors.activeBatchId);
  const waitingBatchIds = useWorkspaceStore(
    workspaceStoreSelectors.waitingBatchIds
  );
  const hasAnyUndownloaded = useWorkspaceStore(
    workspaceStoreSelectors.hasAnyUndownloadedResults
  );
  const [confirmClear, setConfirmClear] = useState(false);

  const handleNewBatch = () => {
    useWorkspaceStore
      .getState()
      .createNewBatch(toolId, defaultGlobals ?? {});
  };

  const handleClearClick = () => {
    if (onRequestClearWorkspace !== undefined) {
      onRequestClearWorkspace();
      return;
    }
    if (hasAnyUndownloaded) {
      setConfirmClear(true);
    } else {
      useWorkspaceStore.getState().clearWorkspace();
    }
  };

  const confirmClearWorkspace = () => {
    useWorkspaceStore.getState().clearWorkspace();
    setConfirmClear(false);
  };

  let queueStatus: string;
  if (activeBatchId === batchId) {
    queueStatus = t('operation.workspace.queue.active');
  } else if (waitingBatchIds.length > 0) {
    queueStatus = t('operation.workspace.queue.waiting', {
      count: waitingBatchIds.length,
    });
  } else if (batch !== undefined) {
    queueStatus = t('operation.workspace.status.queued');
  } else {
    queueStatus = t('operation.workspace.queue.none');
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold tracking-tight text-ink dark:text-white">
          {t('operation.workspace.title')}
        </h2>
        <div className="flex items-center gap-2">
          <StandardButton
            variant="outline"
            size="md"
            icon={<StandardIcon name="file" size="sm" />}
            onClick={handleNewBatch}
          >
            {t('operation.workspace.newBatch')}
          </StandardButton>
          <StandardButton
            variant="danger-outline"
            size="md"
            icon={<StandardIcon name="delete" size="sm" />}
            onClick={handleClearClick}
          >
            {t('operation.workspace.clearWorkspace')}
          </StandardButton>
        </div>
      </header>

      {confirmClear ? (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="workspace-clear-title"
          className="card-surface border-error-300 p-6 dark:border-error-800"
        >
          <h2
            id="workspace-clear-title"
            className="text-lg font-semibold text-ink dark:text-white"
          >
            {t('operation.workspace.warnings.clearWorkspaceTitle')}
          </h2>
          <p className="mt-2 text-sm text-ink-secondary dark:text-gray-300">
            {t('operation.workspace.warnings.undownloaded')}
          </p>
          <div className="mt-4 flex gap-2">
            <StandardButton
              variant="danger"
              size="md"
              onClick={confirmClearWorkspace}
            >
              {t('operation.workspace.warnings.confirm')}
            </StandardButton>
            <StandardButton
              variant="outline"
              size="md"
              onClick={() => setConfirmClear(false)}
            >
              {t('operation.workspace.warnings.cancel')}
            </StandardButton>
          </div>
        </div>
      ) : null}

      <p
        aria-live="polite"
        className="inline-flex items-center gap-2 rounded-lg bg-canvas-soft px-3 py-1.5 text-sm text-ink-secondary dark:bg-gray-900 dark:text-gray-300"
      >
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-brand"
        />
        {queueStatus}
      </p>

      <FileIntakePanel
        toolId={toolId}
        defaultGlobals={defaultGlobals ?? {}}
        t={t}
      />

      {batch !== undefined ? (
        <>
          <OriginalFilesPanel batch={batch} t={t} />
          <SettingsPanel
            batch={batch}
            t={t}
            {...(translations !== undefined ? { translations } : {})}
          />
          <StartControls batch={batch} processFile={processFile} t={t} />
          <ResultsPanel
            batch={batch}
            t={t}
            {...(onPreview !== undefined ? { onPreview } : {})}
          />
        </>
      ) : null}
    </div>
  );
}
