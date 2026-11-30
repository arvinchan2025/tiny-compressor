'use client';

import { useState } from 'react';

import type { Batch, FileResult } from '@/lib/image-processing/workspace/types';
import { downloadBlobsAsZip, downloadFileResult } from '@/lib/image-processing';

import { translateWithFallback } from './i18n';
import { useWorkspaceStore } from './store';
import { humanBytes, savingsPercent } from './format';
import { workspacePanelClass, type WorkspacePanelVariant } from './panelStyles';
import StandardButton from '@/components/ui/StandardButton';
import StandardIcon from '@/components/ui/StandardIcon';

export interface ResultsPanelProps {
  batch: Batch;
  t: (key: string, params?: Record<string, string | number>) => string;
  /** Wired by the page to the BeforeAfterSlider (added in a later part). */
  onPreview?: (result: FileResult) => void;
  /** `flat` renders inside the unified workspace shell without a card. */
  variant?: WorkspacePanelVariant;
}

type CompletedResult = FileResult & {
  output: NonNullable<FileResult['output']>;
  outputSize: number;
};

function isCompleted(result: FileResult): result is CompletedResult {
  return (
    result.status === 'completed' &&
    result.output !== undefined &&
    result.outputSize !== undefined
  );
}

/**
 * The "Results" area (B3/D06): one card per completed result paired with its
 * original file, truthful savings metrics (D06), and download rules (D07).
 */
export default function ResultsPanel({
  batch,
  t,
  onPreview,
  variant = 'card',
}: ResultsPanelProps) {
  const markDownloaded = useWorkspaceStore((s) => s.markDownloaded);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);

  const completed = batch.results.filter(isCompleted);

  const originalNameFor = (result: FileResult): string => {
    const file = batch.files.find((f) => f.id === result.fileId);
    return file?.name ?? result.fileId;
  };

  const noteRequested = (ids: string[]) => {
    setRequestedIds((prev) => [...new Set([...prev, ...ids])]);
  };

  const handleDownload = (result: CompletedResult) => {
    downloadFileResult({ name: result.output.name, data: result.output.data });
    markDownloaded([result.id]);
    noteRequested([result.id]);
  };

  const handleDownloadAll = async () => {
    const entries = completed.map((r) => ({
      name: r.output.name,
      data: r.output.data,
    }));
    if (completed.length === 1) {
      downloadFileResult(entries[0]!);
    } else {
      await downloadBlobsAsZip(entries);
    }
    const ids = completed.map((r) => r.id);
    markDownloaded(ids);
    noteRequested(ids);
  };

  const downloadAllLabel =
    completed.length >= 2
      ? t('operation.workspace.downloadZip')
      : t('operation.workspace.results.download');

  return (
    <section
      aria-labelledby="workspace-results-title"
      className={workspacePanelClass(variant)}
    >
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-hairline pb-2 dark:border-gray-800">
        <h3
          id="workspace-results-title"
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-mute2 dark:text-gray-400"
        >
          {t('operation.workspace.results.title')}
        </h3>
        <span className="text-[11px] text-ink-mute2 dark:text-gray-400">
          {completed.length === 1
            ? translateWithFallback(
                t,
                'operation.workspace.files.countOne',
                '1 file'
              )
            : t('operation.workspace.files.count', {
                count: completed.length,
              })}
        </span>
      </div>

      {completed.length === 0 ? (
        <p className="py-6 text-center text-sm text-ink-secondary dark:text-gray-300">
          {t('operation.workspace.results.empty')}
        </p>
      ) : (
        <ul className="space-y-4">
          {completed.map((result) => {
            const savedBytes = result.originalSize - result.outputSize;
            const percent = savingsPercent(
              result.originalSize,
              result.outputSize
            );
            const isSaved = savedBytes >= 0;
            const requested = requestedIds.includes(result.id);

            return (
              <li
                key={result.id}
                aria-describedby={`workspace-original-name-${result.fileId}`}
                className="rounded-lg border border-hairline bg-canvas-soft/50 p-4 dark:border-gray-800 dark:bg-gray-900/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink dark:text-white">
                      {originalNameFor(result)}
                      <span className="mx-2 text-ink-mute2 dark:text-gray-500">→</span>
                      <span className="text-brand dark:text-brand-soft">
                        {result.output.name}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-ink-mute2 dark:text-gray-400">
                      {humanBytes(result.originalSize)} →{' '}
                      {humanBytes(result.outputSize)}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    {isSaved ? (
                      <>
                        <span className="rounded-lg bg-success-100 px-2.5 py-0.5 text-xs font-medium text-success-700 dark:bg-success-900/40 dark:text-success-300">
                          {t('operation.workspace.results.saved', {
                            bytes: humanBytes(savedBytes),
                          })}
                        </span>
                        <span className="text-xs text-ink-mute2 dark:text-gray-400">
                          {t('operation.workspace.results.compressionRatio', {
                            percent,
                          })}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="rounded-lg bg-error-100 px-2.5 py-0.5 text-xs font-medium text-error-700 dark:bg-error-900/40 dark:text-error-300">
                          {t('operation.workspace.results.increased', {
                            bytes: humanBytes(-savedBytes),
                          })}
                        </span>
                        <span className="text-xs text-ink-mute2 dark:text-gray-400">
                          {t('operation.workspace.results.increasedRatio', {
                            // `percent` is negative for a larger output; the
                            // ratio label is cosmetic, so show the magnitude.
                            percent: Math.abs(percent),
                          })}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-ink-mute2 dark:text-gray-400">
                    {t('operation.workspace.results.time', {
                      ms: String(result.processingTime ?? 0),
                    })}
                  </span>
                  <span className="flex-1" />
                  {onPreview !== undefined ? (
                    <StandardButton
                      variant="outline"
                      size="sm"
                      onClick={() => onPreview(result)}
                    >
                      {t('operation.workspace.slider.drag')}
                    </StandardButton>
                  ) : null}
                  <StandardButton
                    variant="primary"
                    size="sm"
                    icon={<StandardIcon name="download" size="sm" />}
                    onClick={() => handleDownload(result)}
                  >
                    {t('operation.workspace.results.download')}
                  </StandardButton>
                </div>

                {requested ? (
                  <p
                    role="status"
                    className="mt-2 text-xs text-brand dark:text-brand-soft"
                  >
                    {t('operation.workspace.downloadRequested')}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-5 flex items-center justify-end gap-3 border-t border-hairline pt-4 dark:border-gray-800">
        <StandardButton
          variant="secondary"
          size="md"
          disabled={completed.length === 0}
          icon={<StandardIcon name="download" size="sm" />}
          onClick={() => void handleDownloadAll()}
        >
          {downloadAllLabel}
        </StandardButton>
      </div>
    </section>
  );
}
