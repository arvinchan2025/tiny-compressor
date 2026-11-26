'use client';

import type { Batch, FileEntry, FileStatus } from '@/lib/image-processing/workspace/types';

import { useWorkspaceStore } from './store';
import { humanBytes } from './format';
import StandardIcon from '@/components/ui/StandardIcon';

export interface OriginalFilesPanelProps {
  batch: Batch;
  t: (key: string, params?: Record<string, string | number>) => string;
}

/** Map a per-file result status onto an existing `operation.workspace.status.*` key. */
const STATUS_KEY: Record<FileStatus, string> = {
  pending: 'operation.workspace.status.queued',
  running: 'operation.workspace.status.running',
  completed: 'operation.workspace.status.completed',
  failed: 'operation.workspace.status.fullyFailed',
  cancelled: 'operation.workspace.status.cancelled',
};

const STATUS_BADGE: Record<FileStatus, string> = {
  pending:
    'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  running:
    'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  completed:
    'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  failed: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  cancelled:
    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
};

/**
 * The "Original Files" area: the intake list for the current batch, visually
 * distinct from the results area (card-glass + labeled section).
 */
export default function OriginalFilesPanel({ batch, t }: OriginalFilesPanelProps) {
  const removeFile = useWorkspaceStore((s) => s.removeFile);
  const reuseSourceByEntry = useWorkspaceStore((s) => s.reuseSourceByEntry);
  const isRunning = batch.status === 'running';

  const statusFor = (file: FileEntry): FileStatus => {
    const result = batch.results.find((r) => r.fileId === file.id);
    return result?.status ?? 'pending';
  };

  return (
    <section
      aria-labelledby="workspace-original-files-title"
      className="card-glass p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3
          id="workspace-original-files-title"
          className="text-lg font-semibold text-primary"
        >
          {t('operation.workspace.files.title')}
        </h3>
        <span className="text-sm text-muted">
          {t('operation.workspace.files.count', { count: batch.files.length })}
        </span>
      </div>

      {batch.files.length === 0 ? (
        <p className="py-6 text-center text-sm text-secondary">
          {t('operation.workspace.files.empty')}
        </p>
      ) : (
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {batch.files.map((file) => {
            const status = statusFor(file);
            const invalid =
              file.intakeErrors !== undefined && file.intakeErrors.length > 0;
            const marker = reuseSourceByEntry[file.id];
            return (
              <li key={file.id} className="flex items-center gap-3 py-3">
                <StandardIcon
                  name="file"
                  size="sm"
                  className="shrink-0 text-muted"
                />
                <div className="min-w-0 flex-1">
                  <p
                    id={`workspace-original-name-${file.id}`}
                    className="truncate text-sm font-medium text-primary"
                  >
                    {file.name}
                  </p>
                  {marker ? (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-secondary">
                      <StandardIcon
                        name="refresh"
                        size="xs"
                        className="shrink-0"
                      />
                      {t('operation.workspace.reuse.sourceMarker', {
                        batch: t('operation.workspace.reuse.batchLabel', {
                          n: marker.sourceBatchSeq,
                        }),
                      })}
                    </p>
                  ) : null}
                  <p className="text-xs text-muted">
                    {humanBytes(file.size)}
                    {file.metadata !== undefined
                      ? ` · ${file.metadata.width}×${file.metadata.height}`
                      : ' · —'}
                  </p>
                  {invalid ? (
                    <p className="mt-0.5 text-xs text-red-600 dark:text-red-400">
                      <StandardIcon
                        name="error"
                        size="xs"
                        className="mr-1 inline"
                      />
                      {t('operation.workspace.files.invalid')}
                      {file.intakeErrors?.[0]?.message
                        ? ` — ${file.intakeErrors[0].message}`
                        : ''}
                    </p>
                  ) : null}
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    invalid
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                      : STATUS_BADGE[status]
                  }`}
                >
                  {invalid
                    ? t('operation.workspace.files.invalid')
                    : t(STATUS_KEY[status])}
                </span>

                <button
                  type="button"
                  onClick={() => removeFile(batch.id, file.id)}
                  disabled={isRunning}
                  aria-label={t('operation.workspace.files.remove')}
                  title={t('operation.workspace.files.remove')}
                  className="shrink-0 rounded-md p-1.5 text-muted transition-colors hover:bg-gray-100 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-gray-800 dark:hover:text-red-400"
                >
                  <StandardIcon name="delete" size="sm" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
