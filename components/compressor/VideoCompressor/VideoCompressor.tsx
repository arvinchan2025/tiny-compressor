'use client';

import Link from 'next/link';
import { useState } from 'react';

import StandardButton from '@/components/ui/StandardButton';
import StandardIcon from '@/components/ui/StandardIcon';
import { getFileToolGuide } from '@/components/tool-page/fileGuidance';
import ToolFileDropzone from '@/components/tool-page/ToolFileDropzone';
import {
  humanBytes,
  savingsPercent,
} from '@/components/workspace/format';
import { translateWithFallback } from '@/components/workspace/i18n';
import { Locale } from '@/lib/i18n';
import { isVideoFile } from '@/lib/media/file-types';
import type { SimpleCompressionResult } from '@/lib/video-processing/simple-compression';

import { useVideoCompressor } from './hooks/useVideoCompressor';
import VideoCompressionSettings from './components/VideoCompressionSettings';
import VideoFilePreview from './components/VideoFilePreview';

interface SimpleVideoCompressorProps {
  locale: Locale;
  onComplete?: (result: SimpleCompressionResult) => void;
  onReset?: () => void;
}

export default function VideoCompressor({
  locale,
  onComplete,
  onReset,
}: SimpleVideoCompressorProps) {
  const compressor = useVideoCompressor({
    locale,
    ...(onComplete !== undefined ? { onComplete } : {}),
    ...(onReset !== undefined ? { onReset } : {}),
  });

  const { t, file, result, isCompressing, isLoadingFFmpeg } = compressor;
  const tr = (
    key: string,
    fallback: string,
    params?: Record<string, string | number>
  ) => translateWithFallback(t, key, fallback, params);
  const goodToKnow = [
    tr(
      'operation.workspace.video.good1',
      'The default mode re-encodes with your browser and outputs WebM.'
    ),
    tr(
      'operation.workspace.video.good2',
      'Advanced FFmpeg mode downloads about 31 MB on first use.'
    ),
    tr(
      'operation.workspace.video.good3',
      'MP4 and WebM work when the browser can decode their codecs.'
    ),
    tr(
      'operation.workspace.video.good4',
      'Already-compressed videos can get larger; keep the original if size matters.'
    ),
  ];
  const [rejectedFile, setRejectedFile] = useState<File | null>(null);
  const rejectedGuide =
    rejectedFile !== null ? getFileToolGuide(rejectedFile, locale) : null;

  const handleFile = (nextFile: File) => {
    setRejectedFile(isVideoFile(nextFile) ? null : nextFile);
    void compressor.handleFileSelect(nextFile);
  };

  if (!compressor.isSupported) {
    return (
      <section className="rounded-surface border border-hairline bg-canvas p-8 text-center shadow-card dark:border-gray-700 dark:bg-gray-850">
        <StandardIcon
          name="warning"
          size="lg"
          className="mx-auto text-warning-600"
        />
        <h2 className="mt-3 text-lg font-semibold text-ink dark:text-white">
          {tr(
            'operation.workspace.video.unsupportedTitle',
            'Browser not supported'
          )}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-secondary dark:text-gray-300">
          {tr(
            'operation.workspace.video.unsupportedDesc',
            'This browser does not expose the video APIs used by the compressor. Use a current Chrome, Edge, or Firefox release.'
          )}
        </p>
        <p className="mt-2 text-xs text-ink-mute2 dark:text-gray-400">
          {tr(
            'operation.workspace.video.reportedFormats',
            'Reported formats: {{formats}}',
            { formats: compressor.supportedTypes.join(', ') }
          )}
        </p>
      </section>
    );
  }

  const statusLabel = isCompressing
    ? isLoadingFFmpeg
      ? tr('operation.workspace.video.statusLoading', 'Loading FFmpeg')
      : tr('operation.workspace.video.statusProcessing', 'Processing')
    : result !== null
      ? tr('operation.workspace.video.statusCompleted', 'Completed')
      : file !== null
        ? tr('operation.workspace.video.statusReady', 'Ready')
        : tr('operation.workspace.video.statusNoFile', 'No file');

  const progress = Math.max(0, Math.min(100, compressor.progress));
  const ffmpegLoadProgress = Math.max(
    0,
    Math.min(100, compressor.ffmpegLoadProgress)
  );
  const savedBytes =
    result !== null ? result.originalSize - result.compressedSize : 0;
  const savedPercent =
    result !== null
      ? savingsPercent(result.originalSize, result.compressedSize)
      : 0;
  const outputLarger = savedBytes < 0;
  const outputEqual = savedBytes === 0;

  return (
    <section className="rounded-surface border border-hairline bg-canvas shadow-card dark:border-gray-700 dark:bg-gray-850">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3 md:px-5 dark:border-gray-800">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-deep dark:text-brand-soft">
            Video
          </p>
          <h2 className="mt-0.5 text-[15px] font-semibold tracking-tight text-ink dark:text-white">
            {tr('operation.workspace.video.title', 'Video workspace')}
          </h2>
        </div>
        {file !== null ? (
          <StandardButton
            variant="outline"
            size="sm"
            icon={<StandardIcon name="refresh" size="sm" />}
            onClick={compressor.handleReset}
            disabled={isCompressing}
          >
            {t('operation.actions.reset')}
          </StandardButton>
        ) : null}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 space-y-5 p-4 md:p-5">
          <ToolFileDropzone
            accept="video/*"
            icon="video"
            title={
              file === null
                ? tr('operation.workspace.video.add', 'Add your video')
                : tr(
                    'operation.workspace.video.replace',
                    'Replace your video'
                  )
            }
            subtitle={tr(
              'operation.workspace.video.subtitle',
              'MP4, WebM, or a browser-decodable video · up to 500 MB'
            )}
            buttonLabel={tr(
              'operation.workspace.video.choose',
              'Choose video'
            )}
            compact={file !== null}
            onFile={handleFile}
          />

          {file !== null ? (
            <section className="rounded-xl border border-hairline p-3 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand-deep dark:bg-brand/20 dark:text-brand-soft">
                  <StandardIcon name="video" size="sm" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink dark:text-white">
                    {file.name}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-mute2 dark:text-gray-400">
                    {humanBytes(file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={compressor.handleReset}
                  disabled={isCompressing}
                  aria-label={tr(
                    'operation.workspace.video.removeAria',
                    'Remove video'
                  )}
                  className="shrink-0 rounded-md p-1.5 text-ink-mute2 transition-colors hover:bg-error-50 hover:text-error-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-error-900/20 dark:hover:text-error-400"
                >
                  <StandardIcon name="delete" size="sm" />
                </button>
              </div>
            </section>
          ) : null}

          {file !== null ? <VideoFilePreview file={file.file} /> : null}

          {file !== null ? (
            <VideoCompressionSettings
              t={t}
              compressionEngine={compressor.compressionEngine}
              setCompressionEngine={compressor.setCompressionEngine}
              quality={compressor.quality}
              setQuality={compressor.setQuality}
              resolution={compressor.resolution}
              setResolution={compressor.setResolution}
              ffmpegQuality={compressor.ffmpegQuality}
              setFfmpegQuality={compressor.setFfmpegQuality}
              ffmpegUseCustom={compressor.ffmpegUseCustom}
              setFfmpegUseCustom={compressor.setFfmpegUseCustom}
              customResolution={compressor.customResolution}
              setCustomResolution={compressor.setCustomResolution}
              customBitrate={compressor.customBitrate}
              setCustomBitrate={compressor.setCustomBitrate}
              customFps={compressor.customFps}
              setCustomFps={compressor.setCustomFps}
              customCodec={compressor.customCodec}
              setCustomCodec={compressor.setCustomCodec}
              removeAudio={compressor.removeAudio}
              setRemoveAudio={compressor.setRemoveAudio}
            />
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
                isCompressing ? 'animate-pulse bg-brand' : 'bg-brand'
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
                  {tr('operation.workspace.video.statusNoFile', 'No file')}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary dark:text-gray-300">
                  {tr(
                    'operation.workspace.video.noFileHint',
                    'Add a video to see the output size.'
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
            ) : isCompressing ? (
              <>
                <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-ink dark:text-white">
                  <StandardIcon
                    name="loading"
                    size="sm"
                    className="animate-spin text-brand"
                  />
                  {isLoadingFFmpeg
                    ? t('operation.progress.loadingEngine')
                    : t('operation.progress.compressing')}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-mute2 dark:text-gray-400">
                  {isLoadingFFmpeg
                    ? tr(
                        'operation.workspace.video.ffmpegCached',
                        'The FFmpeg runtime is downloaded once and cached by the browser.'
                      )
                    : tr(
                        'operation.workspace.video.keepTabOpen',
                        'Keep this tab open until the re-encode finishes.'
                      )}
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-brand/10">
                  <div
                    className="h-full rounded-full bg-brand transition-[width] duration-300"
                    style={{
                      width: `${
                        isLoadingFFmpeg ? ffmpegLoadProgress : progress
                      }%`,
                    }}
                  />
                </div>
                <p className="mt-1 text-right font-mono text-[11px] text-ink-mute2 dark:text-gray-400">
                  {Math.round(
                    isLoadingFFmpeg ? ffmpegLoadProgress : progress
                  )}
                  %
                </p>
              </>
            ) : result !== null ? (
              <>
                <div className="mt-2 rounded-xl border border-hairline bg-canvas p-4 dark:border-gray-700 dark:bg-gray-850">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium uppercase tracking-[0.06em] text-ink-mute2 dark:text-gray-400">
                      {tr('operation.workspace.ui.output', 'Output')}
                    </span>
                    <span
                      className={`rounded-lg px-2.5 py-0.5 text-xs font-medium ${
                        outputLarger
                          ? 'bg-warning-100 text-warning-700 dark:bg-warning-900/40 dark:text-warning-300'
                          : 'bg-brand/10 text-brand-deep dark:bg-brand/20 dark:text-brand-soft'
                      }`}
                    >
                      {outputLarger
                        ? tr(
                            'operation.workspace.video.larger',
                            '{{percent}}% larger',
                            { percent: Math.abs(savedPercent) }
                          )
                        : outputEqual
                          ? tr(
                              'operation.workspace.video.noSizeChange',
                              'No size change'
                            )
                          : tr(
                              'operation.workspace.video.smaller',
                              '{{percent}}% smaller',
                              { percent: savedPercent }
                            )}
                    </span>
                  </div>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-ink dark:text-white">
                    {humanBytes(result.compressedSize)}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-mute2 dark:text-gray-400">
                    {tr(
                      'operation.workspace.video.from',
                      'from {{size}} · {{s}}s',
                      {
                        size: humanBytes(result.originalSize),
                        s: (result.processingTime / 1000).toFixed(1),
                      }
                    )}
                  </p>
                </div>
                {outputLarger ? (
                  <p className="mt-3 rounded-lg border border-warning-200 bg-warning-50 px-3 py-2 text-xs leading-relaxed text-warning-800 dark:border-warning-800 dark:bg-warning-900/20 dark:text-warning-200">
                    {tr(
                      'operation.workspace.video.outputLarger',
                      'The output is larger than the original. Keep the original if size matters.'
                    )}
                  </p>
                ) : null}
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
                  {t('operation.actions.compressAnother')}
                </StandardButton>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm font-semibold text-ink dark:text-white">
                  {tr(
                    'operation.workspace.video.singleFile',
                    '1 video · {{size}}',
                    { size: humanBytes(file.size) }
                  )}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-mute2 dark:text-gray-400">
                  {compressor.compressionEngine === 'simple'
                    ? tr(
                        'operation.workspace.video.beforeRunSimple',
                        'The browser encoder writes a WebM file. The output can be larger for already-compressed inputs.'
                      )
                    : tr(
                        'operation.workspace.video.beforeRunFfmpeg',
                        'FFmpeg re-encodes the video. The first run downloads about 31 MB.'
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

          {compressor.error !== '' ? (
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
