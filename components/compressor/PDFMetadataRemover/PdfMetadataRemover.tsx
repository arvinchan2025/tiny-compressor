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

import {
  usePdfMetadataRemover,
  type PdfFile,
} from './hooks/usePdfMetadataRemover';

interface PdfMetadataRemoverProps {
  locale: Locale;
  translations?: Dictionary;
}

interface MetadataRow {
  label: string;
  value: string;
}

function formatDate(value: Date | undefined): string | undefined {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
    return undefined;
  }
  return value.toISOString().slice(0, 10);
}

function metadataRowsFor(
  file: PdfFile | null,
  label: (key: string, fallback: string) => string
): MetadataRow[] {
  const metadata = file?.metadata;
  if (metadata === undefined) {
    return [];
  }

  const rows: MetadataRow[] = [];
  const push = (key: string, fallback: string, value: string | undefined) => {
    if (value !== undefined && value !== '') {
      rows.push({ label: label(key, fallback), value });
    }
  };

  push('workspace.fieldTitle', 'Title', metadata.title);
  push('workspace.fieldAuthor', 'Author', metadata.author);
  push('workspace.fieldSubject', 'Subject', metadata.subject);
  push('workspace.fieldKeywords', 'Keywords', metadata.keywords);
  push('workspace.fieldCreator', 'Creator', metadata.creator);
  push('workspace.fieldProducer', 'Producer', metadata.producer);
  push(
    'workspace.fieldCreationDate',
    'Created',
    formatDate(metadata.creationDate)
  );
  push(
    'workspace.fieldModificationDate',
    'Modified',
    formatDate(metadata.modificationDate)
  );
  if (metadata.hasXmpMetadata === true) {
    push(
      'workspace.metadataXmp',
      'XMP metadata',
      label('workspace.metadataPresent', 'Present')
    );
  }

  return rows;
}

export default function PdfMetadataRemover({
  locale,
  translations,
}: PdfMetadataRemoverProps) {
  const { t } = createTranslator(translations ?? {});
  const tr = (
    key: string,
    fallback: string,
    params?: Record<string, string | number>
  ) => translateWithFallback(t, key, fallback, params);

  const remover = usePdfMetadataRemover();
  const [rejectedFile, setRejectedFile] = useState<File | null>(null);

  const { file, result, state, error } = remover;
  const isProcessing = state === 'processing';
  const hasResult = result !== null;
  const metadataRows = metadataRowsFor(file, tr);
  const rejectedGuide =
    rejectedFile !== null ? getFileToolGuide(rejectedFile, locale) : null;

  const handleFile = (nextFile: File) => {
    setRejectedFile(isPdfFile(nextFile) ? null : nextFile);
    void remover.handleFileSelect(nextFile);
  };

  const statusLabel = isProcessing
    ? tr('workspace.statusProcessing', 'Processing')
    : hasResult
      ? tr('workspace.statusCompleted', 'Completed')
      : file !== null
        ? tr('workspace.statusReady', 'Ready')
        : tr('workspace.statusNoFile', 'No file');

  const goodToKnow = [
    tr(
      'workspace.goodInfo',
      'Document properties and XMP metadata streams are removed.'
    ),
    tr(
      'workspace.goodContent',
      'Visible text, images, comments, and form fields are kept as they are.'
    ),
    tr(
      'workspace.goodSignatures',
      'Rewriting the file invalidates existing digital signatures.'
    ),
    tr(
      'workspace.goodPrivacy',
      'The PDF is processed on your device and never uploaded.'
    ),
  ];

  return (
    <section className="rounded-surface border border-hairline bg-canvas shadow-card dark:border-gray-700 dark:bg-gray-850">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3 md:px-5 dark:border-gray-800">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-deep dark:text-brand-soft">
            PDF
          </p>
          <h2 className="mt-0.5 text-[15px] font-semibold tracking-tight text-ink dark:text-white">
            {tr('workspace.title', 'PDF metadata remover')}
          </h2>
        </div>
        {file !== null ? (
          <StandardButton
            variant="outline"
            size="sm"
            icon={<StandardIcon name="refresh" size="sm" />}
            onClick={remover.handleReset}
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
                ? tr('workspace.add', 'Add your PDF')
                : tr('workspace.replace', 'Replace your PDF')
            }
            subtitle={tr(
              'workspace.subtitle',
              'PDF up to 100 MB, processed in your browser'
            )}
            buttonLabel={tr('workspace.choose', 'Choose PDF')}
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
                    onClick={remover.handleReset}
                    disabled={isProcessing}
                    aria-label={t('operation.files.remove')}
                    className="shrink-0 rounded-md p-1.5 text-ink-mute2 transition-colors hover:bg-error-50 hover:text-error-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-error-900/20 dark:hover:text-error-400"
                  >
                    <StandardIcon name="delete" size="sm" />
                  </button>
                </div>
              </section>

              <section className="border-t border-hairline pt-4 dark:border-gray-800">
                <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-mute2 dark:text-gray-400">
                  {tr('workspace.metadataFound', 'Metadata found')}
                </h3>
                {metadataRows.length > 0 ? (
                  <dl className="mt-2 grid grid-cols-[minmax(80px,120px)_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[12px] leading-[1.5]">
                    {metadataRows.map((row) => (
                      <div key={row.label} className="contents">
                        <dt className="text-ink-mute2 dark:text-gray-400">
                          {row.label}
                        </dt>
                        <dd className="break-words text-ink-secondary dark:text-gray-300">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-2 text-[12px] leading-[1.55] text-ink-secondary dark:text-gray-300">
                    {tr(
                      'workspace.noMetadata',
                      'No standard document properties were found. The rewrite still checks for and removes XMP metadata streams.'
                    )}
                  </p>
                )}
              </section>
            </>
          ) : null}

          <section className="border-t border-hairline pt-4 dark:border-gray-800">
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-mute2 dark:text-gray-400">
              {tr('workspace.goodTitle', 'Good to know')}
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
                  {tr('workspace.statusNoFile', 'No file')}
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
                  {tr('workspace.remove', 'Remove metadata')}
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
                  {tr('workspace.processing', 'Removing metadata')}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-mute2 dark:text-gray-400">
                  {tr(
                    'workspace.processingDesc',
                    'Clearing document properties and XMP streams, then rewriting the PDF.'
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
                      {tr('workspace.output', 'Output')}
                    </span>
                    <span className="rounded-lg bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand-deep dark:bg-brand/20 dark:text-brand-soft">
                      {tr('workspace.resultTitle', 'Metadata removed')}
                    </span>
                  </div>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-ink dark:text-white">
                    {humanBytes(result.outputSize)}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-mute2 dark:text-gray-400">
                    {tr('workspace.from', 'from {{size}} · {{ms}} ms', {
                      size: humanBytes(result.originalSize),
                      ms: result.processingTime,
                    })}
                  </p>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-mute2 dark:text-gray-400">
                  {tr(
                    'workspace.resultDesc',
                    'Download the cleaned copy. Visible text, images, annotations, and form fields are unchanged.'
                  )}
                </p>
                <StandardButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  icon={<StandardIcon name="download" size="sm" />}
                  onClick={remover.handleDownload}
                  className="mt-4"
                >
                  {tr('workspace.download', 'Download clean PDF')}
                </StandardButton>
                <StandardButton
                  variant="outline"
                  size="md"
                  fullWidth
                  onClick={remover.handleReset}
                  className="mt-2"
                >
                  {tr(
                    'workspace.removeAnother',
                    'Remove metadata from another PDF'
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
                    'workspace.removeHint',
                    'The PDF is rewritten, so the output can be larger than the original. The real size is shown after processing.'
                  )}
                </p>
                <StandardButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => void remover.handleRemove()}
                  className="mt-4"
                >
                  {tr('workspace.remove', 'Remove metadata')}
                </StandardButton>
              </>
            )}
          </div>

          {error !== null ? (
            <div
              role="alert"
              className="rounded-lg border border-error-200 bg-error-50 px-3 py-2 text-sm text-error-700 dark:border-error-800 dark:bg-error-900/20 dark:text-error-300"
            >
              <p>{error}</p>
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
