'use client';

import { useEffect, useState } from 'react';

import type {
  Batch,
  FileResult,
} from '@/lib/image-processing/workspace/types';
import type { ProcessFile } from '@/lib/image-processing/workspace/batch';

import { translateWithFallback } from './i18n';
import { useWorkspaceStore } from './store';
import StandardButton from '@/components/ui/StandardButton';

type Translator = (
  key: string,
  params?: Record<string, string | number>
) => string;

export interface ReprocessControlsProps {
  batch: Batch;
  t: Translator;
  processFile: ProcessFile;
}

function fileStatusLabel(
  t: Translator,
  status: FileResult['status']
): string {
  switch (status) {
    case 'completed':
      return t('operation.workspace.status.completed');
    case 'cancelled':
      return t('operation.workspace.status.cancelled');
    case 'running':
      return t('operation.workspace.status.running');
    case 'failed':
      return translateWithFallback(
        t,
        'operation.workspace.status.fullyFailed',
        'Failed'
      );
    case 'pending':
      return translateWithFallback(
        t,
        'operation.workspace.status.pending',
        'Pending'
      );
  }
}

/**
 * B4 — Retry failed / reprocess selected controls for a batch.
 *
 * Selection is self-contained here (checkbox per result row; failed/cancelled
 * checked by default). Missing originals are never substituted — the action is
 * blocked and the missing-original note is shown instead.
 */
export default function ReprocessControls({
  batch,
  t,
  processFile,
}: ReprocessControlsProps) {
  const retryFailed = useWorkspaceStore((s) => s.retryFailed);
  const reprocessSelected = useWorkspaceStore((s) => s.reprocessSelected);

  const [selectedFileIds, setSelectedFileIds] = useState<string[]>(() =>
    batch.results
      .filter((r) => r.status === 'failed' || r.status === 'cancelled')
      .map((r) => r.fileId)
  );

  // Reset the selection whenever the batch is replaced (e.g. after a run).
  useEffect(() => {
    setSelectedFileIds(
      batch.results
        .filter((r) => r.status === 'failed' || r.status === 'cancelled')
        .map((r) => r.fileId)
    );
  }, [batch.id, batch.version]);

  if (batch.results.length === 0) {
    return null;
  }

  const failedCount = batch.results.filter(
    (r) => r.status === 'failed'
  ).length;

  const toggleFile = (fileId: string) => {
    setSelectedFileIds((prev) =>
      prev.includes(fileId)
        ? prev.filter((id) => id !== fileId)
        : [...prev, fileId]
    );
  };

  const missingOriginalFor = (fileId: string): boolean => {
    const file = batch.files.find((f) => f.id === fileId);
    return file === undefined || file.file === undefined;
  };

  const hasMissingOriginal = selectedFileIds.some(missingOriginalFor);

  const handleReprocessSelected = () => {
    if (selectedFileIds.length === 0 || hasMissingOriginal) {
      return;
    }
    // No override patch: each file re-uses its current effective settings
    // (the reprocess engine treats `undefined` as "no override").
    reprocessSelected(batch.id, selectedFileIds, undefined, processFile);
  };

  return (
    <div className="card-surface space-y-4 p-6">
      {failedCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-secondary dark:text-gray-300">
            {t('operation.workspace.reprocess.retryFailed')} ({failedCount})
          </p>
          <StandardButton
            variant="secondary"
            size="md"
            onClick={() => retryFailed(batch.id, processFile)}
          >
            {t('operation.workspace.reprocess.retryFailed')}
          </StandardButton>
        </div>
      ) : null}

      <div className="border-t border-hairline pt-4 dark:border-gray-800">
        <ul className="space-y-2">
          {batch.results.map((result) => {
            const file = batch.files.find((f) => f.id === result.fileId);
            const checked = selectedFileIds.includes(result.fileId);
            return (
              <li key={result.id} className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id={`reprocess-${result.id}`}
                  checked={checked}
                  onChange={() => toggleFile(result.fileId)}
                  className="h-4 w-4 accent-brand"
                />
                <label
                  htmlFor={`reprocess-${result.id}`}
                  className="min-w-0 flex-1 truncate text-sm text-ink dark:text-white"
                >
                  {file?.name ?? result.fileId}
                </label>
                <span className="shrink-0 text-xs text-ink-mute2 dark:text-gray-400">
                  {fileStatusLabel(t, result.status)}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 flex items-center justify-end gap-3">
          <StandardButton
            variant="primary"
            size="md"
            disabled={selectedFileIds.length === 0}
            onClick={handleReprocessSelected}
          >
            {t('operation.workspace.reprocess.reprocessSelected')}
          </StandardButton>
        </div>

        {hasMissingOriginal ? (
          <p
            role="status"
            className="mt-2 text-sm text-error-600 dark:text-error-400"
          >
            {t('operation.workspace.reprocess.missingOriginal')}
          </p>
        ) : null}
      </div>
    </div>
  );
}
