'use client';

import type { Batch } from '@/lib/image-processing/workspace/types';
import type { ProcessFile } from '@/lib/image-processing/workspace/batch';

import { translateWithFallback } from './i18n';
import { useWorkspaceStore, workspaceStoreSelectors } from './store';
import StandardButton from '@/components/ui/StandardButton';
import StandardIcon from '@/components/ui/StandardIcon';

export interface StartControlsProps {
  batch: Batch;
  processFile: ProcessFile;
  t: (key: string, params?: Record<string, string | number>) => string;
  /** Starts a fresh batch once the current one reaches a terminal status. */
  onNewBatch?: () => void;
}

const TERMINAL_STATUSES: ReadonlySet<Batch['status']> = new Set([
  'completed',
  'partially-failed',
  'fully-failed',
  'cancelled',
]);

/**
 * Manual start / running / cancel controls for the current batch (D05: start
 * is gated on at least one valid file; invalid files are visible but excluded).
 */
export default function StartControls({
  batch,
  processFile,
  t,
  onNewBatch,
}: StartControlsProps) {
  const activeBatchId = useWorkspaceStore(workspaceStoreSelectors.activeBatchId);
  const startBatch = useWorkspaceStore((s) => s.startBatch);
  const cancelActive = useWorkspaceStore((s) => s.cancelActive);

  const validCount = batch.files.filter(
    (f) => !(f.intakeErrors !== undefined && f.intakeErrors.length > 0)
  ).length;
  const isRunning = batch.status === 'running';
  const isTerminal = TERMINAL_STATUSES.has(batch.status);
  const isActive = activeBatchId === batch.id;

  const cardClass =
    'rounded-surface border border-brand/20 bg-brand/[0.035] p-5 dark:border-brand/30 dark:bg-brand/10';

  if (isTerminal && onNewBatch !== undefined) {
    return (
      <div className={`${cardClass} flex flex-col items-start gap-3`}>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-deep dark:text-brand-soft">
          {translateWithFallback(
            t,
            'operation.workspace.ui.run',
            'Run'
          )}
        </p>
        <StandardButton
          variant="outline"
          size="lg"
          fullWidth
          icon={<StandardIcon name="file" size="sm" />}
          onClick={onNewBatch}
        >
          {translateWithFallback(
            t,
            'operation.workspace.ui.startAnother',
            'Start another batch'
          )}
        </StandardButton>
      </div>
    );
  }

  if (isRunning) {
    return (
      <div className={`${cardClass} flex flex-wrap items-center justify-between gap-3`}>
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-deep dark:text-brand-soft">
            {translateWithFallback(
              t,
              'operation.workspace.ui.run',
              'Run'
            )}
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-sm text-ink-secondary dark:text-gray-300">
            <StandardIcon
              name="loading"
              size="sm"
              className="animate-spin text-brand"
            />
            {t('operation.workspace.running')}
          </p>
        </div>
        {isActive ? (
          <StandardButton
            variant="danger"
            size="md"
            onClick={() => cancelActive()}
          >
            {t('operation.workspace.cancel')}
          </StandardButton>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`${cardClass} flex flex-col items-start gap-3`}>
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-deep dark:text-brand-soft">
        {translateWithFallback(
          t,
          'operation.workspace.ui.run',
          'Run'
        )}
      </p>
      <StandardButton
        variant="primary"
        size="lg"
        fullWidth
        disabled={validCount === 0 || isTerminal}
        onClick={() => startBatch(batch.id, processFile)}
      >
        {validCount === 1
          ? translateWithFallback(
              t,
              'operation.workspace.startOne',
              'Start Processing (1 file)'
            )
          : t('operation.workspace.start', { count: validCount })}
      </StandardButton>

      {validCount === 0 ? (
        <p className="text-sm text-error-600 dark:text-error-400">
          {t('operation.workspace.errors.noValidFiles')}
        </p>
      ) : null}

      {isTerminal ? (
        <p className="flex items-center gap-1.5 text-sm text-ink-mute2 dark:text-gray-400">
          <StandardIcon name="info" size="sm" />
          {t('operation.workspace.newBatch')}
        </p>
      ) : null}
    </div>
  );
}
