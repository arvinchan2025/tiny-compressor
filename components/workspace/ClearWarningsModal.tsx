'use client';

import { useWorkspaceStore, workspaceStoreSelectors } from './store';
import AccessibleModal from '@/components/ui/AccessibleModal';
import StandardButton from '@/components/ui/StandardButton';

type Translator = (
  key: string,
  params?: Record<string, string | number>
) => string;

export interface ClearWarningsModalProps {
  isOpen: boolean;
  onClose: () => void;
  kind: 'batch' | 'workspace';
  batchId?: string;
  t: Translator;
}

/**
 * B4 — Confirmation modal shown before clearing a batch or the whole
 * workspace when there are undownloaded results / active processing.
 *
 * Controlled by the parent (isOpen/kind); focus trap and overlay handling are
 * provided by AccessibleModal.
 */
export default function ClearWarningsModal({
  isOpen,
  onClose,
  kind,
  batchId,
  t,
}: ClearWarningsModalProps) {
  const clearBatch = useWorkspaceStore((s) => s.clearBatch);
  const clearWorkspace = useWorkspaceStore((s) => s.clearWorkspace);
  const activeBatchId = useWorkspaceStore(workspaceStoreSelectors.activeBatchId);
  const hasAnyUndownloaded = useWorkspaceStore(
    workspaceStoreSelectors.hasAnyUndownloadedResults
  );
  const hasBatchUndownloaded = useWorkspaceStore((s) =>
    batchId !== undefined
      ? workspaceStoreSelectors.hasUndownloadedResults(s, batchId)
      : false
  );
  const batch = useWorkspaceStore((s) =>
    batchId !== undefined ? s.workspace.batches[batchId] : undefined
  );

  const isBatch = kind === 'batch';
  const showUndownloaded = isBatch ? hasBatchUndownloaded : hasAnyUndownloaded;
  const showActiveCancelled = isBatch
    ? batch?.status === 'running' || activeBatchId === batchId
    : activeBatchId !== null;

  const title = isBatch
    ? t('operation.workspace.warnings.clearBatchTitle')
    : t('operation.workspace.warnings.clearWorkspaceTitle');

  const handleConfirm = () => {
    if (isBatch && batchId !== undefined) {
      clearBatch(batchId);
    } else {
      clearWorkspace();
    }
    onClose();
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      showCloseButton={true}
      closeOnOverlayClick={true}
      closeOnEscape={true}
      className=""
    >
      <div className="space-y-3">
        {showUndownloaded ? (
          <p className="text-sm text-ink-secondary dark:text-gray-300">
            {t('operation.workspace.warnings.undownloaded')}
          </p>
        ) : null}
        {showActiveCancelled ? (
          <p className="text-sm text-ink-secondary dark:text-gray-300">
            {t('operation.workspace.warnings.activeCancelled')}
          </p>
        ) : null}
        <div className="flex justify-end gap-2 pt-2">
          <StandardButton variant="outline" size="md" onClick={onClose}>
            {t('operation.workspace.warnings.cancel')}
          </StandardButton>
          <StandardButton variant="danger" size="md" onClick={handleConfirm}>
            {t('operation.workspace.warnings.confirm')}
          </StandardButton>
        </div>
      </div>
    </AccessibleModal>
  );
}
