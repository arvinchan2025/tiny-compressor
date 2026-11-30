'use client';

import type { Batch, FileEntry, FileStatus } from '@/lib/image-processing/workspace/types';

import { translateWithFallback } from './i18n';
import { useWorkspaceStore } from './store';
import { humanBytes } from './format';
import { workspacePanelClass, type WorkspacePanelVariant } from './panelStyles';
import StandardIcon from '@/components/ui/StandardIcon';

export interface OriginalFilesPanelProps {
  batch: Batch;
  t: (key: string, params?: Record<string, string | number>) => string;
  /** `flat` renders inside the unified workspace shell without a card. */
  variant?: WorkspacePanelVariant;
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
    'bg-canvas-soft text-ink-secondary dark:bg-gray-800 dark:text-gray-300',
  running:
    'bg-brand/10 text-brand dark:bg-brand/20 dark:text-brand-soft',
  completed:
    'bg-success-100 text-success-700 dark:bg-success-900/40 dark:text-success-300',
  failed: 'bg-error-100 text-error-700 dark:bg-error-900/40 dark:text-error-300',
  cancelled:
    'bg-warning-100 text-warning-700 dark:bg-warning-900/40 dark:text-warning-300',
};

/**
 * The "Original Files" area: the intake list for the current batch, visually
 * distinct from the results area (card-glass + labeled section).
 */
export default function OriginalFilesPanel({
  batch,
  t,
  variant = 'card',
}: OriginalFilesPanelProps) {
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
      className={workspacePanelClass(variant)}
    >
      <div className="mb-2 flex items-center justify-between gap-3 border-b border-hairline pb-2 dark:border-gray-800">
        <h3
          id="workspace-original-files-title"
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-mute2 dark:text-gray-400"
        >
          {t('operation.workspace.files.title')}
        </h3>
        <span className="text-[11px] text-ink-mute2 dark:text-gray-400">
          {batch.files.length === 1
            ? translateWithFallback(
                t,
                'operation.workspace.files.countOne',
                '1 file'
              )
            : t('operation.workspace.files.count', {
                count: batch.files.length,
              })}
        </span>
      </div>

      {batch.files.length === 0 ? (
        <p className="py-6 text-center text-sm text-ink-secondary dark:text-gray-300">
          {t('operation.workspace.files.empty')}
        </p>
      ) : (
        <ul className="divide-y divide-hairline dark:divide-gray-800">
          {batch.files.map((file) => {
            const status = statusFor(file);
            const invalid =
              file.intakeErrors !== undefined && file.intakeErrors.length > 0;
            const marker = reuseSourceByEntry[file.id];
            return (
              <li key={file.id} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-canvas-soft dark:hover:bg-gray-900">
                <StandardIcon
                  name="file"
                  size="sm"
                  className="shrink-0 text-ink-mute2 dark:text-gray-400"
                />
                <div className="min-w-0 flex-1">
                  <p
                    id={`workspace-original-name-${file.id}`}
                    className="truncate text-sm font-medium text-ink dark:text-white"
                  >
                    {file.name}
                  </p>
                  {marker ? (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-secondary dark:text-gray-300">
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
                  <p className="text-xs text-ink-mute2 dark:text-gray-400">
                    {humanBytes(file.size)}
                    {file.metadata !== undefined
                      ? ` · ${file.metadata.width}×${file.metadata.height}`
                      : ' · —'}
                  </p>
                  {invalid ? (
                    <p className="mt-0.5 text-xs text-error-600 dark:text-error-400">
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
                  className={`shrink-0 rounded-lg px-2.5 py-0.5 text-xs font-medium ${
                    invalid
                      ? 'bg-error-100 text-error-700 dark:bg-error-900/40 dark:text-error-300'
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
                  className="shrink-0 rounded-md p-1.5 text-ink-mute2 transition-colors hover:bg-error-50 hover:text-error-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-error-900/20 dark:hover:text-error-400"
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
