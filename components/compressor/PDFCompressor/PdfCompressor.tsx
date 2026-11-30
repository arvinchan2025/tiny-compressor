'use client';

import Link from 'next/link';
import { useState } from 'react';

import StandardButton from '@/components/ui/StandardButton';
import StandardIcon from '@/components/ui/StandardIcon';
import { getFileToolGuide } from '@/components/tool-page/fileGuidance';
import ToolFileDropzone from '@/components/tool-page/ToolFileDropzone';
import { humanBytes } from '@/components/workspace/format';
import { translateWithFallback } from '@/components/workspace/i18n';
import type { Locale } from '@/lib/i18n';
import {
  createTranslator,
  type Dictionary,
} from '@/lib/i18n/ssr-optimization';
import { isPdfFile } from '@/lib/media/file-types';

import { usePdfCompressor, type PdfCompressionResult } from './hooks/usePdfCompressor';

interface PdfCompressorProps {
  locale: Locale;
  operationTranslations?: Dictionary;
  onComplete?: (result: PdfCompressionResult) => void;
  onReset?: () => void;
}

export default function PdfCompressor({
  locale,
  operationTranslations,
  onComplete,
  onReset,
}: PdfCompressorProps) {
  const { t } = createTranslator(operationTranslations ?? {});
  const tr = (
    key: string,
    fallback: string,
    params?: Record<string, string | number>
  ) => translateWithFallback(t, key, fallback, params);
  const compressor = usePdfCompressor({
    ...(onComplete !== undefined ? { onComplete } : {}),
    ...(onReset !== undefined ? { onReset } : {}),
  });
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [rejectedFile, setRejectedFile] = useState<File | null>(null);

  const { file, result, state } = compressor;
  const removeMetadata = compressor.options.removeMetadata;
  const isCustom = !removeMetadata;
  const goodToKnow = [
    removeMetadata
      ? tr(
          'operation.workspace.pdf.goodMetadataRemoved',
          'Document metadata is removed before the PDF is rebuilt.'
        )
      : tr(
          'operation.workspace.pdf.goodMetadataKept',
          'Document metadata is kept; the PDF is rebuilt with compact object streams.'
        ),
    tr(
      'operation.workspace.pdf.goodImages',
      'Embedded images and text are not re-encoded.'
    ),
    tr(
      'operation.workspace.pdf.goodNoOcr',
      'No OCR or text extraction is performed.'
    ),
    tr(
      'operation.workspace.pdf.goodOriginalKept',
      'The original is kept when the rebuilt file is not smaller.'
    ),
  ];
  const rejectedGuide =
    rejectedFile !== null ? getFileToolGuide(rejectedFile, locale) : null;

  const handleFile = (nextFile: File) => {
    setRejectedFile(isPdfFile(nextFile) ? null : nextFile);
    void compressor.handleFileSelect(nextFile);
  };
  const isProcessing = state === 'processing';
  const hasResult = result !== null;
  const statusLabel = isProcessing
    ? tr('operation.workspace.pdf.statusProcessing', 'Processing')
    : hasResult
      ? tr('operation.workspace.pdf.statusCompleted', 'Completed')
      : file !== null
        ? tr('operation.workspace.pdf.statusReady', 'Ready')
        : tr('operation.workspace.pdf.statusNoFile', 'No file');

  return (
    <section className="rounded-surface border border-hairline bg-canvas shadow-card dark:border-gray-700 dark:bg-gray-850">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3 md:px-5 dark:border-gray-800">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-deep dark:text-brand-soft">
            PDF
          </p>
          <h2 className="mt-0.5 text-[15px] font-semibold tracking-tight text-ink dark:text-white">
            {tr('operation.workspace.pdf.title', 'PDF workspace')}
          </h2>
        </div>
        {file !== null ? (
          <StandardButton
            variant="outline"
            size="sm"
            icon={<StandardIcon name="refresh" size="sm" />}
            onClick={compressor.handleReset}
            disabled={isProcessing}
          >
            {t('operation.actions.reset')}
          </StandardButton>
        ) : null}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 space-y-5 p-4 md:p-5">
          <ToolFileDropzone
            accept="application/pdf"
            icon="file"
            title={
              file === null
                ? tr('operation.workspace.pdf.add', 'Add your PDF')
                : tr('operation.workspace.pdf.replace', 'Replace your PDF')
            }
            subtitle={tr(
              'operation.workspace.pdf.subtitle',
              'PDF up to 100 MB · processed in your browser'
            )}
            buttonLabel={tr('operation.workspace.pdf.choose', 'Choose PDF')}
            compact={file !== null}
            onFile={handleFile}
          />

          {file !== null ? (
            <>
              <section className="rounded-xl border border-hairline p-3 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand-deep dark:bg-brand/20 dark:text-brand-soft">
                    <StandardIcon name="file" size="sm" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink dark:text-white">
                      {file.name}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-mute2 dark:text-gray-400">
                      {humanBytes(file.size)}
                      {file.metadata?.pageCount !== undefined
                        ? ` · ${
                            file.metadata.pageCount === 1
                              ? tr(
                                  'operation.workspace.pdf.pageSingular',
                                  '{{count}} page',
                                  { count: file.metadata.pageCount }
                                )
                              : tr(
                                  'operation.workspace.pdf.pagePlural',
                                  '{{count}} pages',
                                  { count: file.metadata.pageCount }
                                )
                          }`
                        : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={compressor.handleReset}
                    disabled={isProcessing}
                    aria-label={t('operation.files.remove')}
                    className="shrink-0 rounded-md p-1.5 text-ink-mute2 transition-colors hover:bg-error-50 hover:text-error-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-error-900/20 dark:hover:text-error-400"
                  >
                    <StandardIcon name="delete" size="sm" />
                  </button>
                </div>
              </section>

              <section className="border-t border-hairline pt-4 dark:border-gray-800">
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-mute2 dark:text-gray-400">
                    {t('operation.workspace.settings.title')}
                  </h3>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.05em] ${
                      isCustom
                        ? 'bg-brand/10 text-brand-deep dark:bg-brand/20 dark:text-brand-soft'
                        : 'bg-canvas-soft text-ink-mute2 dark:bg-gray-800 dark:text-gray-400'
                    }`}
                  >
                    {isCustom
                      ? tr('operation.workspace.ui.custom', 'Custom')
                      : tr('operation.workspace.ui.defaults', 'Defaults')}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-md border border-hairline bg-canvas-soft/70 px-2 py-1 text-[11px] text-ink-secondary dark:border-gray-700 dark:bg-gray-900/50 dark:text-gray-300">
                    {tr('operation.workspace.ui.metadata', 'Metadata')}:{' '}
                    <strong className="font-semibold text-ink dark:text-white">
                      {removeMetadata
                        ? tr('operation.workspace.ui.removed', 'Removed')
                        : tr('operation.workspace.ui.kept', 'Kept')}
                    </strong>
                  </span>
                </div>

                <button
                  type="button"
                  aria-expanded={advancedOpen}
                  aria-controls="pdf-advanced-settings"
                  onClick={() => setAdvancedOpen((open) => !open)}
                  className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-deep transition-colors hover:text-brand dark:text-brand-soft"
                >
                  <StandardIcon
                    name="settings"
                    size="xs"
                    aria-hidden="true"
                  />
                  {advancedOpen
                    ? tr(
                        'operation.workspace.ui.hideAdvanced',
                        'Hide advanced settings'
                      )
                    : tr(
                        'operation.workspace.ui.advanced',
                        'Advanced settings'
                      )}
                  <span aria-hidden="true">{advancedOpen ? '−' : '+'}</span>
                </button>

                {advancedOpen ? (
                  <div
                    id="pdf-advanced-settings"
                    className="mt-3 space-y-3 border-t border-hairline pt-3 dark:border-gray-800"
                  >
                    <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink-secondary dark:text-gray-300">
                      <input
                        type="checkbox"
                        checked={removeMetadata}
                        onChange={(event) =>
                          compressor.updateOptions({
                            removeMetadata: event.target.checked,
                          })
                        }
                        disabled={isProcessing}
                        className="mt-0.5 h-4 w-4 accent-brand"
                      />
                      <span>
                        {tr(
                          'operation.workspace.pdf.removeMetadata',
                          'Remove document metadata'
                        )}
                        <span className="mt-0.5 block text-xs text-ink-mute2 dark:text-gray-400">
                          {tr(
                            'operation.workspace.pdf.removeMetadataDesc',
                            'Author, title, software signatures, and other optional properties. Embedded images are not re-encoded.'
                          )}
                        </span>
                      </span>
                    </label>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          compressor.updateOptions({ removeMetadata: true })
                        }
                        disabled={!isCustom || isProcessing}
                        className="text-[12px] font-medium text-ink-mute2 transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-400 dark:hover:text-white"
                      >
                        {tr(
                          'operation.workspace.pdf.resetDefaults',
                          'Reset to defaults'
                        )}
                      </button>
                    </div>
                  </div>
                ) : null}
              </section>
            </>
          ) : null}

          <section className="border-t border-hairline pt-4 dark:border-gray-800">
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-mute2 dark:text-gray-400">
              {tr('operation.workspace.ui.goodToKnow', 'Good to know')}
            </h3>
            <ul className="mt-2 space-y-1.5 text-[12px] leading-[1.55] text-ink-secondary dark:text-gray-300">
              {goodToKnow.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden="true" className="text-brand">
                    ·
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="min-w-0 space-y-4 rounded-b-surface border-t border-hairline bg-canvas-soft/40 p-4 md:p-5 lg:rounded-bl-none lg:border-l lg:border-t-0 dark:border-gray-800 dark:bg-gray-900/30">
          <p className="inline-flex items-center gap-2 text-[11px] text-ink-mute2 dark:text-gray-400">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                isProcessing ? 'animate-pulse bg-brand' : 'bg-brand'
              }`}
            />
            {statusLabel}
          </p>

          <div className="rounded-surface border border-brand/20 bg-brand/[0.035] p-5 dark:border-brand/30 dark:bg-brand/10">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-deep dark:text-brand-soft">
              {tr('operation.workspace.ui.run', 'Run')}
            </p>

            {file === null ? (
              <>
                <p className="mt-2 text-sm font-semibold text-ink dark:text-white">
                  {tr('operation.workspace.pdf.statusNoFile', 'No file')}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary dark:text-gray-300">
                  {tr(
                    'operation.workspace.pdf.noFileHint',
                    'Add a PDF to see the output size.'
                  )}
                </p>
                <StandardButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled
                  className="mt-4"
                >
                  {t('operation.actions.compress')}
                </StandardButton>
              </>
            ) : isProcessing ? (
              <>
                <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-ink dark:text-white">
                  <StandardIcon
                    name="loading"
                    size="sm"
                    className="animate-spin text-brand"
                  />
                  {tr(
                    'operation.workspace.pdf.rebuilding',
                    'Rebuilding PDF'
                  )}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-mute2 dark:text-gray-400">
                  {tr(
                    'operation.workspace.pdf.rebuildingDesc',
                    'Removing metadata and rebuilding object streams.'
                  )}
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-brand/10">
                  <div className="h-full w-1/2 animate-pulse rounded-full bg-brand" />
                </div>
              </>
            ) : hasResult ? (
              <>
                <div className="mt-2 rounded-xl border border-hairline bg-canvas p-4 dark:border-gray-700 dark:bg-gray-850">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium uppercase tracking-[0.06em] text-ink-mute2 dark:text-gray-400">
                      {tr('operation.workspace.ui.output', 'Output')}
                    </span>
                    <span className="rounded-lg bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand-deep dark:bg-brand/20 dark:text-brand-soft">
                      {result.savingsBytes > 0
                        ? tr(
                            'operation.workspace.pdf.smaller',
                            '{{percent}}% smaller',
                            { percent: result.savingsPercentage }
                          )
                        : tr(
                            'operation.workspace.pdf.originalKept',
                            'Original kept'
                          )}
                    </span>
                  </div>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-ink dark:text-white">
                    {humanBytes(result.compressedSize)}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-mute2 dark:text-gray-400">
                    {tr(
                      'operation.workspace.pdf.from',
                      'from {{size}} · {{ms}} ms',
                      {
                        size: humanBytes(result.originalSize),
                        ms: result.processingTime,
                      }
                    )}
                  </p>
                </div>
                <StandardButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  icon={<StandardIcon name="download" size="sm" />}
                  onClick={compressor.handleDownload}
                  className="mt-4"
                >
                  {t('operation.actions.download')}
                </StandardButton>
                <StandardButton
                  variant="outline"
                  size="md"
                  fullWidth
                  onClick={compressor.handleReset}
                  className="mt-2"
                >
                  {tr(
                    'operation.workspace.pdf.compressAnother',
                    'Compress another PDF'
                  )}
                </StandardButton>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm font-semibold text-ink dark:text-white">
                  {tr(
                    'operation.workspace.pdf.singleFile',
                    '1 PDF · {{size}}',
                    { size: humanBytes(file.size) }
                  )}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-mute2 dark:text-gray-400">
                  {tr(
                    'operation.workspace.pdf.beforeRun',
                    'The rebuild removes metadata. Embedded images stay as they are, so some PDFs will not get smaller.'
                  )}
                </p>
                <StandardButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => void compressor.handleCompress()}
                  className="mt-4"
                >
                  {t('operation.actions.compress')}
                </StandardButton>
              </>
            )}
          </div>

          {compressor.error !== null ? (
            <div
              role="alert"
              className="rounded-lg border border-error-200 bg-error-50 px-3 py-2 text-sm text-error-700 dark:border-error-800 dark:bg-error-900/20 dark:text-error-300"
            >
              <p>{compressor.error}</p>
              {rejectedGuide !== null ? (
                <Link
                  href={rejectedGuide.href}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2 hover:no-underline"
                >
                  {rejectedGuide.label}
                  <span aria-hidden="true">→</span>
                </Link>
              ) : null}
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  );
}
