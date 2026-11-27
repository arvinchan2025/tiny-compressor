'use client';

import type { Batch } from '@/lib/image-processing/workspace/types';

import { translateWithFallback } from './i18n';
import { useWorkspaceStore, workspaceStoreSelectors } from './store';
import StandardButton from '@/components/ui/StandardButton';

type Translator = (
  key: string,
  params?: Record<string, string | number>
) => string;

export interface QueuePanelProps {
  t: Translator;
}

const STATUS_KEYS: Record<Batch['status'], string> = {
  queued: 'operation.workspace.status.queued',
  running: 'operation.workspace.status.running',
  completed: 'operation.workspace.status.completed',
  'partially-failed': 'operation.workspace.status.partiallyFailed',
  'fully-failed': 'operation.workspace.status.fullyFailed',
  cancelled: 'operation.workspace.status.cancelled',
};

/**
 * B5 — Workspace FIFO queue panel: active batch card + waiting list with
 * per-batch cancel, plus an auto-continue hint. No routing/navigation.
 */
export default function QueuePanel({ t }: QueuePanelProps) {
  const queue = useWorkspaceStore((s) => s.workspace.queue);
  const batches = useWorkspaceStore((s) => s.workspace.batches);
  const activeBatchId = useWorkspaceStore(workspaceStoreSelectors.activeBatchId);
  const waitingBatchIds = useWorkspaceStore(
    workspaceStoreSelectors.waitingBatchIds
  );
  const cancelActive = useWorkspaceStore((s) => s.cancelActive);
  const dequeueWaiting = useWorkspaceStore((s) => s.dequeueWaiting);

  const activeBatch =
    activeBatchId !== null ? batches[activeBatchId] : undefined;
  const hasQueue = queue.batchIds.length > 0;

  const statusLabel = (status: Batch['status']): string =>
    t(STATUS_KEYS[status] ?? 'operation.workspace.status.completed');

  const toolLabel = (toolId: Batch['toolId']): string => {
    if (toolId === 'compress') {
      return translateWithFallback(
        t,
        'operation.workspace.tool.compress',
        'Compress'
      );
    }
    if (toolId === 'convert') {
      return translateWithFallback(
        t,
        'operation.workspace.tool.convert',
        'Convert'
      );
    }
    // Other tool ids have no dedicated key yet — fall back to the id itself.
    return toolId;
  };

  return (
    <section
      aria-labelledby="workspace-queue-title"
      className="card-surface p-6"
    >
      <h3
        id="workspace-queue-title"
        className="text-lg font-semibold text-ink dark:text-white"
      >
        {t('operation.workspace.queue.title')}
      </h3>

      {!hasQueue ? (
        <p className="py-4 text-sm text-ink-mute2 dark:text-gray-400">
          {t('operation.workspace.queue.none')}
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          {activeBatch ? (
            <div className="rounded-lg border border-hairline bg-canvas-soft/50 p-4 dark:border-gray-800 dark:bg-gray-900/40">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink dark:text-white">
                    {toolLabel(activeBatch.toolId)}
                    <span className="mx-2 text-ink-mute2 dark:text-gray-500">·</span>
                    <span className="text-xs text-ink-mute2 dark:text-gray-400">
                      {activeBatch.id}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-ink-mute2 dark:text-gray-400">
                    {statusLabel(activeBatch.status)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand dark:bg-brand/20 dark:text-brand-soft">
                    {t('operation.workspace.queue.active')}
                  </span>
                  {activeBatch.status === 'running' ? (
                    <StandardButton
                      variant="danger-outline"
                      size="sm"
                      onClick={() => cancelActive()}
                    >
                      {t('operation.workspace.cancel')}
                    </StandardButton>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {waitingBatchIds.length > 0 ? (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-mute2 dark:text-gray-400">
                {t('operation.workspace.queue.waiting', {
                  count: waitingBatchIds.length,
                })}
              </p>
              <ul className="space-y-2">
                {waitingBatchIds.map((id) => {
                  const batch = batches[id];
                  if (!batch) {
                    return null;
                  }
                  return (
                    <li
                      key={id}
                      className="rounded-lg border border-hairline p-3 dark:border-gray-800"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm text-ink dark:text-white">
                            {toolLabel(batch.toolId)}
                            <span className="mx-2 text-ink-mute2 dark:text-gray-500">·</span>
                            <span className="text-xs text-ink-mute2 dark:text-gray-400">
                              {batch.id}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-ink-mute2 dark:text-gray-400">
                            {statusLabel(batch.status)}
                          </p>
                        </div>
                        <StandardButton
                          variant="outline"
                          size="sm"
                          onClick={() => dequeueWaiting(id)}
                        >
                          {t('operation.workspace.cancel')}
                        </StandardButton>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}

          {waitingBatchIds.length > 0 ? (
            <p className="text-xs text-ink-mute2 dark:text-gray-400">
              {translateWithFallback(
                t,
                'operation.workspace.queue.autoContinue',
                'Next batch starts automatically'
              )}
            </p>
          ) : null}
        </div>
      )}
    </section>
  );
}
