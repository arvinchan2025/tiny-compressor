'use client';

import { useRef, useState, type DragEvent } from 'react';

import { useWorkspaceStore } from './store';
import { workspacePanelClass, type WorkspacePanelVariant } from './panelStyles';
import ReusePickerModal from './ReusePickerModal';
import StandardIcon from '@/components/ui/StandardIcon';

export interface FileIntakePanelProps {
  toolId: 'compress' | 'convert' | 'resize';
  defaultGlobals?: Record<string, unknown>;
  t: (key: string, params?: Record<string, string | number>) => string;
  /** `flat` renders inside the unified workspace shell without a card. */
  variant?: WorkspacePanelVariant;
}

const TRANSIENT_MS = 5000;

/**
 * Multi-file intake for the current batch. Uses a hidden multi-file input
 * (styled via the label) so several files can be added in one selection. A
 * second affordance opens the "Reuse from Workspace" picker (C1c).
 */
export default function FileIntakePanel({
  toolId,
  defaultGlobals,
  t,
  variant = 'card',
}: FileIntakePanelProps) {
  const [invalidCount, setInvalidCount] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  const hasFiles = useWorkspaceStore((s) => {
    const batchId = s.currentBatchByTool[toolId];
    const batch =
      batchId !== undefined ? s.workspace.batches[batchId] : undefined;
    return (batch?.files.length ?? 0) > 0;
  });

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) {
      return;
    }
    const r = await useWorkspaceStore
      .getState()
      .addFiles(toolId, defaultGlobals ?? {}, Array.from(files));

    setInvalidCount(r.invalidCount);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    if (r.invalidCount > 0) {
      timeoutRef.current = window.setTimeout(() => {
        setInvalidCount(0);
        timeoutRef.current = null;
      }, TRANSIENT_MS);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
      setDragActive(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    void handleFiles(event.dataTransfer.files);
  };

  const compactActionClass =
    'inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-brand-deep bg-canvas px-3 py-2 text-[12.5px] font-medium text-brand-deep transition-colors hover:bg-brand/5 focus:outline-none focus:ring-2 focus:ring-brand/40 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:hover:bg-gray-800 sm:flex-none';

  return (
    <div className={workspacePanelClass(variant)}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-surface border border-dashed transition-colors ${
          hasFiles ? 'p-3' : 'p-4'
        } ${
          dragActive
            ? 'border-brand bg-brand/5'
            : 'border-hairline bg-canvas-soft/40 dark:border-gray-700 dark:bg-gray-900/30'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand-deep dark:bg-brand/20 dark:text-brand-soft">
              <StandardIcon name="upload" size="sm" />
            </span>
            <div className="min-w-0">
              <p
                className={`font-semibold text-ink dark:text-white ${
                  hasFiles ? 'text-[13px]' : 'text-sm'
                }`}
              >
                {t('operation.workspace.addFiles')}
              </p>
              {!hasFiles ? (
                <p className="mt-0.5 text-xs text-ink-mute2 dark:text-gray-400">
                  Drop files here or browse
                </p>
              ) : null}
            </div>
          </div>

          <div
            className={
              hasFiles
                ? 'flex w-full items-center gap-2 sm:w-auto'
                : 'flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center'
            }
          >
            {/* a11y: the file input is visually hidden with `sr-only` (NOT
                `display:none`) so it stays in the tab order and the
                accessibility tree. The wrapping label remains the visual
                button; `focus-within` surfaces a visible focus ring when the
                input is focused so keyboard users can see where focus is. */}
            <label
              className={`${
                hasFiles ? compactActionClass : 'btn-brand-outline w-full gap-2 sm:w-auto'
              } cursor-pointer focus-within:ring-2 focus-within:ring-brand/40 focus-within:ring-offset-2`}
            >
              <StandardIcon name="upload" size="sm" />
              Browse files
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(e) => void handleFiles(e.target.files)}
              />
            </label>

            <button
              type="button"
              className={
                hasFiles
                  ? compactActionClass
                  : 'btn-brand-outline w-full gap-2 sm:w-auto'
              }
              onClick={() => setPickerOpen(true)}
            >
              <StandardIcon name="refresh" size="sm" />
              {t('operation.workspace.reuse.open')}
            </button>
          </div>
        </div>
      </div>

      {invalidCount > 0 ? (
        <p
          role="status"
          className="mt-3 text-sm text-error-600 dark:text-error-400"
        >
          {t('operation.workspace.files.invalid')} ({invalidCount})
        </p>
      ) : null}

      {pickerOpen ? (
        <ReusePickerModal
          toolId={toolId}
          {...(defaultGlobals !== undefined ? { defaultGlobals } : {})}
          t={t}
          onClose={() => setPickerOpen(false)}
        />
      ) : null}
    </div>
  );
}
