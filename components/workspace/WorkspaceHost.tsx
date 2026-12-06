'use client';

import { useState } from 'react';

import type { Locale } from '@/lib/i18n';
import type { ProcessFile } from '@/lib/image-processing/workspace/batch';
import type {
  Batch,
  FileResult,
} from '@/lib/image-processing/workspace/types';

import { getWorkspaceFormatPolicy } from './formatGuidance';
import { translateWithFallback } from './i18n';
import { useWorkspaceStore, workspaceStoreSelectors } from './store';
import {
  getPrimarySettingsField,
  getSettingsSummaryTags,
  getWorkspaceSettingsFields,
} from './settingsFields';
import FileIntakePanel from './FileIntakePanel';
import OriginalFilesPanel from './OriginalFilesPanel';
import SettingsPanel from './SettingsPanel';
import StartControls from './StartControls';
import ResultsPanel from './ResultsPanel';
import StandardButton from '@/components/ui/StandardButton';
import StandardIcon from '@/components/ui/StandardIcon';

const BATCH_STATUS_KEYS: Record<Batch['status'], string> = {
  queued: 'operation.workspace.status.queued',
  running: 'operation.workspace.status.running',
  completed: 'operation.workspace.status.completed',
  'partially-failed': 'operation.workspace.status.partiallyFailed',
  'fully-failed': 'operation.workspace.status.fullyFailed',
  cancelled: 'operation.workspace.status.cancelled',
};

export interface WorkspaceHostProps {
  locale: Locale;
  toolId: 'compress' | 'convert' | 'resize';
  /** compress: target compression format (e.g. 'jpeg', 'webp'). */
  format?: string;
  /** convert: target format. */
  targetFormat?: string;
  defaultGlobals?: Record<string, unknown>;
  /** Global controls to render; derived per tool when omitted. */
  settingsFields?: string[];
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
  locale,
  toolId,
  format,
  targetFormat,
  defaultGlobals,
  settingsFields,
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
    queueStatus = t(BATCH_STATUS_KEYS[batch.status]);
  } else {
    queueStatus = t('operation.workspace.queue.none');
  }

  const visibleSettingsFields =
    settingsFields ?? getWorkspaceSettingsFields(toolId, format, targetFormat);
  const primarySettingsField = getPrimarySettingsField(
    toolId,
    format,
    targetFormat
  );
  const settingsSummaryTags = getSettingsSummaryTags(
    toolId,
    format,
    targetFormat
  );
  const formatPolicy =
    getWorkspaceFormatPolicy({
      toolId,
      format,
      targetFormat,
      locale,
    }) ?? undefined;

  const formatLabel =
    toolId === 'resize'
      ? locale === 'fr'
        ? 'Redimensionner'
        : locale === 'ru'
          ? 'Изменить размер'
          : locale === 'ar'
            ? 'تغيير الحجم'
            : 'Resize'
      : toolId === 'convert'
        ? `${format?.toUpperCase() ?? 'Image'} → ${targetFormat?.toUpperCase() ?? 'Image'}`
        : locale === 'fr'
          ? `Compression ${format?.toUpperCase() ?? 'Image'}`
          : locale === 'ru'
            ? `Сжатие ${format?.toUpperCase() ?? 'Image'}`
            : locale === 'ar'
              ? `ضغط ${format?.toUpperCase() ?? 'Image'}`
              : `${format?.toUpperCase() ?? 'Image'} compression`;

  return (
    <section className="rounded-surface border border-hairline bg-canvas shadow-card dark:border-gray-700 dark:bg-gray-850">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3 md:px-5 dark:border-gray-800">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-deep dark:text-brand-soft">
            {formatLabel}
          </p>
          <h2 className="mt-0.5 text-[15px] font-semibold tracking-tight text-ink dark:text-white">
            {t('operation.workspace.title')}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StandardButton
            variant="outline"
            size="sm"
            icon={<StandardIcon name="file" size="sm" />}
            onClick={handleNewBatch}
          >
            {t('operation.workspace.newBatch')}
          </StandardButton>
          <StandardButton
            variant="danger-outline"
            size="sm"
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
          className="border-b border-error-200 bg-error-50 p-4 md:px-5 dark:border-error-800 dark:bg-error-900/20"
        >
          <h2
            id="workspace-clear-title"
            className="text-sm font-semibold text-ink dark:text-white"
          >
            {t('operation.workspace.warnings.clearWorkspaceTitle')}
          </h2>
          <p className="mt-1 text-sm text-ink-secondary dark:text-gray-300">
            {t('operation.workspace.warnings.undownloaded')}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <StandardButton
              variant="danger"
              size="sm"
              onClick={confirmClearWorkspace}
            >
              {t('operation.workspace.warnings.confirm')}
            </StandardButton>
            <StandardButton
              variant="outline"
              size="sm"
              onClick={() => setConfirmClear(false)}
            >
              {t('operation.workspace.warnings.cancel')}
            </StandardButton>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 space-y-5 p-4 md:p-5">
          <FileIntakePanel
            toolId={toolId}
            defaultGlobals={defaultGlobals ?? {}}
            t={t}
            variant="flat"
            {...(formatPolicy !== undefined ? { formatPolicy } : {})}
          />

          {batch !== undefined ? (
            <>
              <OriginalFilesPanel batch={batch} t={t} variant="flat" />
              <SettingsPanel
                batch={batch}
                t={t}
                settingsFields={visibleSettingsFields}
                primaryField={primarySettingsField}
                defaultGlobals={defaultGlobals ?? {}}
                summaryTags={settingsSummaryTags}
                variant="flat"
                {...(translations !== undefined ? { translations } : {})}
              />
            </>
          ) : null}
        </div>

        <aside className="min-w-0 space-y-4 rounded-b-surface border-t border-hairline bg-canvas-soft/40 p-4 md:p-5 lg:rounded-bl-none lg:border-l lg:border-t-0 dark:border-gray-800 dark:bg-gray-900/30">
          <p
            aria-live="polite"
            className="inline-flex items-center gap-2 text-[11px] text-ink-mute2 dark:text-gray-400"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-brand"
            />
            {queueStatus}
          </p>

          {batch !== undefined ? (
            <>
              <StartControls
                batch={batch}
                processFile={processFile}
                t={t}
                onNewBatch={handleNewBatch}
              />
              {batch.results.length > 0 ? (
                <ResultsPanel
                  batch={batch}
                  t={t}
                  variant="flat"
                  {...(onPreview !== undefined ? { onPreview } : {})}
                />
              ) : null}
            </>
          ) : (
            <div className="rounded-surface border border-dashed border-hairline p-5 dark:border-gray-700">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-deep dark:text-brand-soft">
                {translateWithFallback(
                  t,
                  'operation.workspace.ui.run',
                  'Run'
                )}
              </p>
              <p className="mt-3 text-sm font-semibold text-ink dark:text-white">
                {t('operation.workspace.files.empty')}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary dark:text-gray-300">
                {t('operation.workspace.errors.noValidFiles')}
              </p>
              <button
                type="button"
                disabled
                className="mt-4 inline-flex min-h-[40px] w-full items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-white opacity-45"
              >
                {t('operation.workspace.start', { count: 0 })}
              </button>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
