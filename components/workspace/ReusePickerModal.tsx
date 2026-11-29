'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

import type { WorkspaceFormatPolicy } from './formatGuidance';
import { useWorkspaceStore, workspaceStoreSelectors } from './store';
import AccessibleModal from '@/components/ui/AccessibleModal';
import StandardButton from '@/components/ui/StandardButton';
import StandardIcon from '@/components/ui/StandardIcon';
import type { ReusableAsset } from '@/lib/image-processing/workspace/reuse';

type Translator = (
  key: string,
  params?: Record<string, string | number>
) => string;

export interface ReusePickerModalProps {
  toolId: 'compress' | 'convert' | 'resize';
  /** Tool defaults used when reuseAssets must create a fresh batch. */
  defaultGlobals?: Record<string, unknown>;
  /** Hides assets that cannot be used by this dedicated tool page. */
  formatPolicy?: WorkspaceFormatPolicy;
  t: Translator;
  onClose: () => void;
}

/** Badge styling per asset kind, consistent with OriginalFilesPanel's STATUS_BADGE. */
const TYPE_BADGE: Record<ReusableAsset['kind'], string> = {
  original:
    'bg-canvas-soft text-ink-secondary dark:bg-gray-800 dark:text-gray-300',
  output:
    'bg-success-100 text-success-700 dark:bg-success-900/40 dark:text-success-300',
};

/**
 * C1c — "Reuse from Workspace" picker.
 *
 * Snapshot-based flow (D20): the asset list is derived once from the store via
 * `reusableAssets` (D21 excludes the target batch's own assets). NO navigation
 * links, NO live-object ordering, NO live dependency hints. Focus/escape are
 * handled by AccessibleModal.
 *
 * The modal is rendered through a portal to `document.body` (D1): the picker
 * lives inside a `card-glass` panel whose `backdrop-filter` would otherwise
 * become the containing block for the modal's `position: fixed` overlay,
 * shrinking the overlay to the panel and making the confirm button
 * unreachable by mouse.
 */
export default function ReusePickerModal({
  toolId,
  defaultGlobals,
  formatPolicy,
  t,
  onClose,
}: ReusePickerModalProps) {
  // Client-mounted guard: `document.body` only exists after hydration, so the
  // portal target is unavailable during SSR. All hooks run before the guard.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const targetBatchId = useWorkspaceStore((s) => s.currentBatchByTool[toolId]);
  const currentBatch = useWorkspaceStore((s) =>
    targetBatchId ? s.workspace.batches[targetBatchId] : undefined
  );
  // D21: only a 'queued' current batch receives appends (reuseAssets mirrors
  // addFiles). When the current batch is running/terminal/missing, reuseAssets
  // creates a FRESH batch, so nothing should be excluded — pass '' (no batch
  // matches, deriveReusableAssets excludes nothing).
  const exclusionBatchId =
    currentBatch?.status === 'queued' ? currentBatch.id : '';
  const assets = useWorkspaceStore((s) =>
    workspaceStoreSelectors.reusableAssets(s, exclusionBatchId)
  );
  const visibleAssets = useMemo(
    () =>
      formatPolicy === undefined
        ? assets
        : assets.filter((asset) => formatPolicy.matches(asset)),
    [assets, formatPolicy]
  );
  const hiddenCount = assets.length - visibleAssets.length;
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // D23: group by source batch display seq, ascending.
  const groups = useMemo(() => {
    const bySeq = new Map<number, ReusableAsset[]>();
    for (const asset of visibleAssets) {
      const list = bySeq.get(asset.sourceBatchSeq) ?? [];
      list.push(asset);
      bySeq.set(asset.sourceBatchSeq, list);
    }
    return [...bySeq.entries()].sort((a, b) => a[0] - b[0]);
  }, [visibleAssets]);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleConfirm = () => {
    const selectedAssets = visibleAssets.filter((a) => selected.has(a.id));
    // defaultGlobals mirrors addFiles: entries appended to an existing queued
    // batch inherit its settings; a fresh batch (running/terminal/missing
    // current batch) is seeded with the tool's defaults.
    void useWorkspaceStore
      .getState()
      .reuseAssets(toolId, defaultGlobals ?? {}, selectedAssets);
    onClose();
  };

  const batchLabel = (seq: number): string =>
    t('operation.workspace.reuse.batchLabel', { n: seq });

  if (!mounted) {
    return null;
  }

  return createPortal(
    <AccessibleModal
      isOpen
      onClose={onClose}
      title={t('operation.workspace.reuse.title')}
      size="lg"
      showCloseButton={true}
      closeOnOverlayClick={true}
      closeOnEscape={true}
      className=""
    >
      {visibleAssets.length === 0 ? (
        <div className="space-y-4">
          {hiddenCount > 0 && formatPolicy !== undefined ? (
            <p className="rounded-lg border border-warning-200 bg-warning-50 px-3 py-2 text-xs leading-relaxed text-warning-800 dark:border-warning-800 dark:bg-warning-900/20 dark:text-warning-200">
              {hiddenCount} assets are hidden because this tool only accepts{' '}
              {formatPolicy.acceptedLabel}.
            </p>
          ) : null}
          <p className="py-6 text-center text-sm text-ink-secondary dark:text-gray-300">
            {t('operation.workspace.reuse.empty')}
          </p>
          <div className="flex justify-end">
            <StandardButton variant="outline" size="md" onClick={onClose}>
              {t('operation.workspace.warnings.cancel')}
            </StandardButton>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {hiddenCount > 0 && formatPolicy !== undefined ? (
            <p className="rounded-lg border border-warning-200 bg-warning-50 px-3 py-2 text-xs leading-relaxed text-warning-800 dark:border-warning-800 dark:bg-warning-900/20 dark:text-warning-200">
              {hiddenCount} assets are hidden because this tool only accepts{' '}
              {formatPolicy.acceptedLabel}.
            </p>
          ) : null}
          {groups.map(([seq, groupAssets]) => (
            <div key={seq}>
              <h3 className="mb-2 text-sm font-semibold text-ink dark:text-white">
                {t('operation.workspace.reuse.groupHeading', {
                  batch: batchLabel(seq),
                })}
              </h3>
              <ul className="divide-y divide-hairline dark:divide-gray-800">
                {groupAssets.map((asset) => (
                  <li key={asset.id} className="flex items-center gap-3 py-2">
                    <input
                      type="checkbox"
                      id={`reuse-asset-${asset.id}`}
                      checked={selected.has(asset.id)}
                      onChange={() => toggle(asset.id)}
                      className="h-4 w-4 shrink-0 accent-brand"
                    />
                    <label
                      htmlFor={`reuse-asset-${asset.id}`}
                      className="min-w-0 flex-1 cursor-pointer"
                    >
                      <span className="block truncate text-sm font-medium text-ink dark:text-white">
                        {asset.name}
                      </span>
                    </label>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${TYPE_BADGE[asset.kind]}`}
                    >
                      {t(
                        asset.kind === 'original'
                          ? 'operation.workspace.reuse.type.original'
                          : 'operation.workspace.reuse.type.output'
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="flex items-center justify-between gap-3 border-t border-hairline pt-3 dark:border-gray-800">
            <span className="text-sm text-ink-mute2 dark:text-gray-400">
              {t('operation.workspace.reuse.count', { count: selected.size })}
            </span>
            <div className="flex gap-2">
              <StandardButton variant="outline" size="md" onClick={onClose}>
                {t('operation.workspace.warnings.cancel')}
              </StandardButton>
              <StandardButton
                variant="primary"
                size="md"
                disabled={selected.size === 0}
                onClick={handleConfirm}
              >
                <StandardIcon name="check" size="sm" />
                {t('operation.workspace.reuse.confirm')}
              </StandardButton>
            </div>
          </div>
        </div>
      )}
    </AccessibleModal>,
    document.body
  );
}
