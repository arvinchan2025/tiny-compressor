'use client';

import { useRef, useState } from 'react';

import { useWorkspaceStore } from './store';
import ReusePickerModal from './ReusePickerModal';
import StandardIcon from '@/components/ui/StandardIcon';

export interface FileIntakePanelProps {
  toolId: 'compress' | 'convert' | 'resize';
  defaultGlobals?: Record<string, unknown>;
  t: (key: string, params?: Record<string, string | number>) => string;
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
}: FileIntakePanelProps) {
  const [invalidCount, setInvalidCount] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const timeoutRef = useRef<number | null>(null);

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

  return (
    <div className="card-glass p-6">
      <div className="flex flex-wrap items-center gap-3">
        {/* a11y: the file input is visually hidden with `sr-only` (NOT
            `display:none`) so it stays in the tab order and the accessibility
            tree. The wrapping label remains the visual button; `focus-within`
            surfaces a visible focus ring when the input is focused so keyboard
            users can see where focus is. */}
        <label className="btn-secondary inline-flex cursor-pointer items-center gap-2 focus-within:ring-2 focus-within:ring-blue-500/50 focus-within:ring-offset-2">
          <StandardIcon name="upload" size="sm" />
          {t('operation.workspace.addFiles')}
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
          className="btn-secondary inline-flex items-center gap-2"
          onClick={() => setPickerOpen(true)}
        >
          <StandardIcon name="refresh" size="sm" />
          {t('operation.workspace.reuse.open')}
        </button>
      </div>

      {invalidCount > 0 ? (
        <p
          role="status"
          className="mt-3 text-sm text-red-600 dark:text-red-400"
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
