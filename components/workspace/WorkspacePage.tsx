'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Locale } from '@/lib/i18n';
import type { ProcessFile } from '@/lib/image-processing/workspace/batch';
import type {
  FileEntry,
  FileResult,
  ToolId,
} from '@/lib/image-processing/workspace/types';

import { useTranslation } from '@/hooks/useTranslation';
import AccessibleModal from '@/components/ui/AccessibleModal';
import StandardLoadingSpinner from '@/components/ui/StandardLoadingSpinner';

import BeforeAfterSlider from './BeforeAfterSlider';
import ClearWarningsModal from './ClearWarningsModal';
import QueuePanel from './QueuePanel';
import ReprocessControls from './ReprocessControls';
import WorkspaceHost from './WorkspaceHost';
import {
  createCompressProcessFile,
  createConvertProcessFile,
  createResizeProcessFile,
} from './processors';
import { getWorkspaceSettingsFields } from './settingsFields';
import { useWorkspaceStore } from './store';
import { useWorkspaceLeaveGuard } from './useWorkspaceLeaveGuard';

export interface WorkspacePageProps {
  locale: Locale;
  /** 'compress' | 'convert' | 'resize' (subset of the frozen ToolId). */
  toolId: ToolId;
  /** compress: target compression format (e.g. 'jpeg', 'webp'). */
  format?: string;
  /** convert: target format. */
  targetFormat?: string;
  defaultGlobals?: Record<string, unknown>;
  /** Tool-specific translations (e.g. the `resize` module). */
  translations?: Record<string, unknown>;
}

interface ClearModalState {
  kind: 'batch' | 'workspace';
  batchId?: string;
}

/**
 * TASK-8 Phase B, PART 4 — Page-level workspace host for the dedicated
 * Compress / Convert tool pages (D17 option (a)).
 *
 * Routing-agnostic: the existing page files mount this component inside
 * ModernPageLayout (via the WorkspaceOperation adapter). It owns the
 * page-level concerns that the routing-agnostic WorkspaceHost intentionally
 * does not: the `t` translator, the injected `processFile`, the Before/After
 * preview overlay, the clear-confirmation modal, and the leave guard.
 */
export default function WorkspacePage({
  locale,
  toolId,
  format,
  targetFormat,
  defaultGlobals,
  translations,
}: WorkspacePageProps) {
  const { t, isLoading } = useTranslation('common/operation', locale);

  const [previewResult, setPreviewResult] = useState<FileResult | null>(null);
  const [previewOriginalUrl, setPreviewOriginalUrl] = useState<string | null>(
    null
  );
  const [clearModal, setClearModal] = useState<ClearModalState | null>(null);

  useWorkspaceLeaveGuard();

  const processFile = useMemo<ProcessFile>(() => {
    if (toolId === 'compress') {
      return createCompressProcessFile(format ?? 'jpeg');
    }
    if (toolId === 'resize') {
      return createResizeProcessFile(format);
    }
    return createConvertProcessFile(format ?? 'png', targetFormat ?? 'webp');
  }, [toolId, format, targetFormat]);

  const batchId = useWorkspaceStore((s) => s.currentBatchByTool[toolId]);
  const batch = useWorkspaceStore((s) =>
    batchId !== undefined ? s.workspace.batches[batchId] : undefined
  );

  // Create the original preview object URL on demand and revoke it when the
  // overlay closes (or the component unmounts). The FileEntry is looked up
  // from the live store so the URL is always derived from the current file.
  useEffect(() => {
    if (previewResult === null) {
      setPreviewOriginalUrl(null);
      return undefined;
    }
    const state = useWorkspaceStore.getState();
    let entry: FileEntry | undefined;
    for (const b of Object.values(state.workspace.batches)) {
      const found = b.files.find((f) => f.id === previewResult.fileId);
      if (found !== undefined) {
        entry = found;
        break;
      }
    }
    if (entry === undefined) {
      setPreviewOriginalUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(entry.file);
    setPreviewOriginalUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setPreviewOriginalUrl(null);
    };
  }, [previewResult]);

  const handlePreview = useCallback((result: FileResult) => {
    setPreviewResult(result);
  }, []);

  const handleClosePreview = useCallback(() => {
    setPreviewResult(null);
  }, []);

  const handleRequestClearWorkspace = useCallback(() => {
    setClearModal({ kind: 'workspace' });
  }, []);

  const handleCloseClearModal = useCallback(() => {
    setClearModal(null);
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <StandardLoadingSpinner
          size="lg"
          variant="spin"
          color="primary"
          className=""
        />
      </div>
    );
  }

  const previewEntry =
    previewResult !== null && batch !== undefined
      ? batch.files.find((f) => f.id === previewResult.fileId)
      : undefined;

  const previewBlob = previewResult?.output?.data;
  const originalDims =
    previewEntry?.metadata !== undefined
      ? {
          width: previewEntry.metadata.width,
          height: previewEntry.metadata.height,
        }
      : undefined;

  // WorkspacePage supports the Compress/Convert/Resize tools (subset of ToolId).
  const hostToolId = toolId as 'compress' | 'convert' | 'resize';
  const settingsFields = getWorkspaceSettingsFields(
    hostToolId,
    format,
    targetFormat
  );

  return (
    <div className="space-y-6">
      <WorkspaceHost
        locale={locale}
        toolId={hostToolId}
        t={t}
        processFile={processFile}
        settingsFields={settingsFields}
        onRequestClearWorkspace={handleRequestClearWorkspace}
        onPreview={handlePreview}
        {...(format !== undefined ? { format } : {})}
        {...(targetFormat !== undefined ? { targetFormat } : {})}
        {...(defaultGlobals !== undefined ? { defaultGlobals } : {})}
        {...(translations !== undefined ? { translations } : {})}
      />

      <QueuePanel t={t} />

      {batch !== undefined && batch.results.length > 0 ? (
        <ReprocessControls batch={batch} t={t} processFile={processFile} />
      ) : null}

      <ClearWarningsModal
        isOpen={clearModal !== null}
        onClose={handleCloseClearModal}
        kind={clearModal?.kind ?? 'workspace'}
        t={t}
        {...(clearModal?.batchId !== undefined
          ? { batchId: clearModal.batchId }
          : {})}
      />

      {previewResult !== null &&
      previewOriginalUrl !== null &&
      previewBlob !== undefined ? (
        <AccessibleModal
          isOpen={true}
          onClose={handleClosePreview}
          title={t('operation.workspace.slider.drag')}
          size="lg"
          showCloseButton={true}
          closeOnOverlayClick={true}
          closeOnEscape={true}
          className=""
        >
          <BeforeAfterSlider
            originalUrl={previewOriginalUrl}
            resultBlob={previewBlob}
            originalName={previewEntry?.name ?? previewResult.fileId}
            resultName={previewResult.output?.name ?? previewResult.fileId}
            t={t}
            {...(originalDims !== undefined ? { originalDims } : {})}
          />
        </AccessibleModal>
      ) : null}
    </div>
  );
}
