'use client';

import Link from 'next/link';
import { useRef, useState, type DragEvent } from 'react';

import type { FormatGuide, WorkspaceFormatPolicy } from './formatGuidance';
import { translateWithFallback } from './i18n';
import { useWorkspaceStore } from './store';
import { workspacePanelClass, type WorkspacePanelVariant } from './panelStyles';
import ReusePickerModal from './ReusePickerModal';
import StandardIcon from '@/components/ui/StandardIcon';
import {
  detectImageFormat,
  formatLabel,
} from '@/lib/image-processing/workspace/format-detection';

export interface FileIntakePanelProps {
  toolId: 'compress' | 'convert' | 'resize';
  defaultGlobals?: Record<string, unknown>;
  t: (key: string, params?: Record<string, string | number>) => string;
  /** `flat` renders inside the unified workspace shell without a card. */
  variant?: WorkspacePanelVariant;
  /** Restricts direct uploads to the page's source format and guides mismatches. */
  formatPolicy?: WorkspaceFormatPolicy;
}

interface MismatchGroup {
  key: string;
  label: string;
  count: number;
  sampleName: string;
  guide: FormatGuide;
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
  formatPolicy,
}: FileIntakePanelProps) {
  const [invalidCount, setInvalidCount] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [mismatchGroups, setMismatchGroups] = useState<MismatchGroup[]>([]);
  const timeoutRef = useRef<number | null>(null);
  const hasFiles = useWorkspaceStore((s) => {
    const batchId = s.currentBatchByTool[toolId];
    const batch =
      batchId !== undefined ? s.workspace.batches[batchId] : undefined;
    return (batch?.files.length ?? 0) > 0;
  });

  const handleFiles = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) {
      return;
    }

    const incoming = Array.from(files);
    setInvalidCount(0);
    const accepted: File[] = [];
    const groups = new Map<string, MismatchGroup>();

    for (const file of incoming) {
      if (formatPolicy === undefined || formatPolicy.matches(file)) {
        accepted.push(file);
        continue;
      }

      const actual = detectImageFormat(file);
      const key = actual ?? 'unsupported';
      const existing = groups.get(key);
      if (existing !== undefined) {
        existing.count += 1;
      } else {
        groups.set(key, {
          key,
          label:
            actual === undefined
              ? translateWithFallback(
                  t,
                  'operation.workspace.ui.unsupported',
                  'Unsupported'
                )
              : formatLabel(actual),
          count: 1,
          sampleName: file.name,
          guide: formatPolicy.guideFor(file),
        });
      }
    }

    setMismatchGroups([...groups.values()]);

    if (accepted.length === 0) {
      return;
    }

    const r = await useWorkspaceStore
      .getState()
      .addFiles(toolId, defaultGlobals ?? {}, accepted);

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

  const acceptedLabel = formatPolicy?.acceptedLabel ?? 'required';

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
                  {translateWithFallback(
                    t,
                    'operation.workspace.ui.dropHint',
                    'Drop files here or browse'
                  )}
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
              {translateWithFallback(
                t,
                'operation.workspace.ui.browse',
                'Browse files'
              )}
              <input
                type="file"
                accept={formatPolicy?.accept ?? 'image/*'}
                multiple
                className="sr-only"
                onChange={(e) => {
                  const files = Array.from(e.currentTarget.files ?? []);
                  e.currentTarget.value = '';
                  void handleFiles(files);
                }}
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

      {mismatchGroups.length > 0 ? (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-warning-200 bg-warning-50 p-3 text-warning-800 dark:border-warning-800 dark:bg-warning-900/20 dark:text-warning-200"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold">
                {translateWithFallback(
                  t,
                  'operation.workspace.intake.formatNotAccepted',
                  'Format not accepted'
                )}
              </p>
              <ul className="mt-1.5 space-y-2">
                {mismatchGroups.map((group) => (
                  <li key={group.key}>
                    <p className="text-xs leading-relaxed">
                      {group.count === 1
                        ? translateWithFallback(
                            t,
                            'operation.workspace.intake.singleRejected',
                            '“{{name}}” is not a {{format}} file.',
                            { name: group.sampleName, format: acceptedLabel }
                          )
                        : translateWithFallback(
                            t,
                            'operation.workspace.intake.multiRejected',
                            '{{count}} {{label}} files were skipped because this page only accepts {{format}}.',
                            {
                              count: group.count,
                              label: group.label,
                              format: acceptedLabel,
                            }
                          )}
                    </p>
                    <Link
                      href={group.guide.href}
                      className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2 hover:no-underline"
                    >
                      {group.guide.label}
                      <span aria-hidden="true">→</span>
                    </Link>
                    <span className="mt-0.5 block text-[11px] leading-relaxed opacity-80">
                      {group.guide.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              aria-label={translateWithFallback(
                t,
                'operation.workspace.intake.dismiss',
                'Dismiss format notice'
              )}
              onClick={() => setMismatchGroups([])}
              className="shrink-0 rounded-md p-1 leading-none opacity-70 transition-opacity hover:opacity-100"
            >
              ×
            </button>
          </div>
        </div>
      ) : null}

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
          {...(formatPolicy !== undefined ? { formatPolicy } : {})}
          t={t}
          onClose={() => setPickerOpen(false)}
        />
      ) : null}
    </div>
  );
}
