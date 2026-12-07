'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
} from 'react';
import { useRouter } from 'next/navigation';

import StandardIcon from '@/components/ui/StandardIcon';
import { getLocalizedPath, type Locale } from '@/lib/i18n';
import {
  resolveCompressFormat,
  type CompressPageFormat,
} from '@/lib/image-processing/workspace/compress-pages';
import { formatFileSize } from '@/lib/utils';

import { bridgeFilesToCompressBatch } from './bridgeCompressFiles';
import type { HomeContent } from './homeContent';

const QUICK_FORMATS: ReadonlySet<CompressPageFormat> = new Set([
  'jpeg',
  'png',
  'webp',
  'avif',
]);

const QUALITY_FORMATS: ReadonlySet<CompressPageFormat> = new Set([
  'jpeg',
  'webp',
  'avif',
]);

const FORMAT_LABEL: Record<CompressPageFormat, string> = {
  jpeg: 'JPG',
  png: 'PNG',
  webp: 'WebP',
  avif: 'AVIF',
  gif: 'GIF',
  bmp: 'BMP',
};

type Phase = 'idle' | 'selected' | 'processing' | 'result' | 'bridging';

interface SelectedFile {
  file: File;
  format: CompressPageFormat;
  previewUrl: string;
  width: number;
  height: number;
}

interface QuickResult {
  name: string;
  data: Blob;
  size: number;
  originalSize: number;
}

export interface QuickCompressPanelProps {
  locale: Locale;
  text: HomeContent['quick'];
}

function percent(template: string, value: number): string {
  return template.replace('{percent}', String(value));
}

function readImageDimensions(
  url: string
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => resolve(null);
    image.src = url;
  });
}

/**
 * Single-file quick compressor for the homepage hero.
 *
 * JPEG/PNG/WebP/AVIF are processed in-place and downloadable. Multi-file
 * selections and the experimental GIF/BMP formats are delegated to the full
 * workspace via the existing bridge, so the homepage never duplicates batch
 * logic. The heavier image-processing modules are dynamically imported only
 * when the user presses Compress.
 */
export default function QuickCompressPanel({
  locale,
  text,
}: QuickCompressPanelProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [selected, setSelected] = useState<SelectedFile | null>(null);
  const [quality, setQuality] = useState(80);
  const [result, setResult] = useState<QuickResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const isBusy = phase === 'processing' || phase === 'bridging';

  const clearPreview = useCallback(() => {
    if (previewRef.current !== null) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
  }, []);

  useEffect(() => {
    setHydrated(true);
    return () => {
      clearPreview();
    };
  }, [clearPreview]);

  const bridgeAndGo = useCallback(
    async (
      files: File[],
      format: CompressPageFormat,
      fallback: Extract<Phase, 'idle' | 'selected'>
    ) => {
      setPhase('bridging');
      setError(null);
      try {
        await bridgeFilesToCompressBatch(files, format);
        router.push(getLocalizedPath(`/compressor/compress-${format}`, locale));
      } catch (bridgeError) {
        console.error('Failed to bridge files to compress batch', bridgeError);
        setError(text.errorOpening);
        setPhase(fallback);
      }
    },
    [router, locale, text.errorOpening]
  );

  const handleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) {
        return;
      }

      setError(null);
      const resolution = resolveCompressFormat(files);
      if (!resolution.ok) {
        setError(
          resolution.reason === 'mixed' ? text.errorMixed : text.errorUnsupported
        );
        return;
      }

      if (files.length > 1 || !QUICK_FORMATS.has(resolution.format)) {
        await bridgeAndGo(
          files,
          resolution.format,
          selected !== null ? 'selected' : 'idle'
        );
        return;
      }

      const file = files[0];
      if (!file) {
        return;
      }

      clearPreview();
      const previewUrl = URL.createObjectURL(file);
      previewRef.current = previewUrl;
      const dimensions = await readImageDimensions(previewUrl);
      if (dimensions === null) {
        clearPreview();
        setError(text.errorFailed);
        return;
      }
      setSelected({
        file,
        format: resolution.format,
        previewUrl,
        width: dimensions.width,
        height: dimensions.height,
      });
      setQuality(80);
      setResult(null);
      setPhase('selected');
    },
    [bridgeAndGo, clearPreview, selected, text]
  );

  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        void handleFiles(e.target.files);
      }
      e.target.value = '';
    },
    [handleFiles]
  );

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (isBusy) {
        return;
      }
      if (e.dataTransfer.files) {
        void handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles, isBusy]
  );

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const openPicker = useCallback(() => {
    if (isBusy) {
      return;
    }
    inputRef.current?.click();
  }, [isBusy]);

  const handleCompress = useCallback(async () => {
    if (selected === null || isBusy) {
      return;
    }

    setPhase('processing');
    setError(null);

    try {
      const [
        { compressImage },
        { createImageFile },
        { normalizeCompressionOptions },
      ] = await Promise.all([
        import('@/lib/image-processing/compress-image'),
        import('@/lib/image-processing/image-file'),
        import('@/lib/image-processing/options'),
      ]);

      const imageFile = await createImageFile(selected.file, {
        preview: false,
      });
      const options = normalizeCompressionOptions({
        format: selected.format,
        preview: false,
        ...(QUALITY_FORMATS.has(selected.format) ? { quality } : {}),
      });
      const compressed = await compressImage(imageFile, options);

      setResult({
        name: compressed.compressedFile.name,
        data: compressed.compressedFile.data,
        size: compressed.compressedSize,
        originalSize: compressed.originalSize,
      });
      setPhase('result');
    } catch (compressError) {
      console.error('Quick compress failed', compressError);
      setError(text.errorFailed);
      setPhase('selected');
    }
  }, [selected, isBusy, quality, text.errorFailed]);

  const handleDownload = useCallback(async () => {
    const { downloadFileResult } = await import(
      '@/lib/image-processing/download'
    );

    if (result !== null && result.size < result.originalSize) {
      downloadFileResult({ name: result.name, data: result.data });
      return;
    }
    if (selected !== null) {
      downloadFileResult({
        name: selected.file.name,
        data: selected.file,
      });
    }
  }, [result, selected]);

  const handleReset = useCallback(() => {
    clearPreview();
    setSelected(null);
    setResult(null);
    setError(null);
    setQuality(80);
    setPhase('idle');
  }, [clearPreview]);

  const handleAdvanced = useCallback(() => {
    if (selected === null || isBusy) {
      return;
    }
    void bridgeAndGo([selected.file], selected.format, 'selected');
  }, [selected, isBusy, bridgeAndGo]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openPicker();
      }
    },
    [openPicker]
  );

  const showFile = selected !== null && phase !== 'idle';
  const resultIsSmaller =
    result !== null && result.size < result.originalSize;
  const resultPercent = result
    ? resultIsSmaller
      ? Math.max(
          0,
          Math.round(
            ((result.originalSize - result.size) / result.originalSize) * 100
          )
        )
      : Math.round(
          ((result.size - result.originalSize) / result.originalSize) * 100
        )
    : 0;
  const resultBarWidth =
    result !== null && result.originalSize > 0
      ? Math.min(100, Math.round((result.size / result.originalSize) * 100))
      : 0;
  const qualityApplies =
    selected !== null && QUALITY_FORMATS.has(selected.format);

  return (
    <div
      id="quick-compress"
      data-hydrated={hydrated}
      className="relative w-full max-w-[560px] justify-self-end rounded-[22px] border border-lavender-line bg-lavender p-[18px] shadow-[0_40px_90px_-72px_rgba(16,17,20,0.55)]"
    >
      <span
        aria-hidden="true"
        className="absolute -top-px left-8 right-8 h-[3px] rounded-b bg-brand"
      />

      <div className="flex items-center justify-between px-1 pb-[15px] pt-0.5">
        <span className="text-mono-label text-brand-deep">
          {text.quickLabel}
        </span>
        <span className="inline-flex items-center gap-1.5 text-mono-label text-ink-mute2">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-success-600 shadow-[0_0_0_3px_rgba(20,158,97,0.12)]"
          />
          {text.localLabel}
        </span>
      </div>

      <div className="rounded-2xl border border-hairline bg-white p-[18px]">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          disabled={isBusy}
          className="sr-only"
          aria-label={text.dropTitle}
          onChange={handleInputChange}
        />

        {!showFile ? (
          <div
            role="button"
            tabIndex={0}
            aria-label={text.dropTitle}
            aria-busy={isBusy}
            aria-disabled={isBusy}
            onClick={openPicker}
            onKeyDown={handleKeyDown}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`cursor-pointer rounded-xl border border-dashed px-5 py-7 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
              isDragging
                ? 'border-brand bg-brand/5'
                : 'border-hairline-soft bg-paper hover:border-brand/60'
            } ${isBusy ? 'cursor-wait opacity-70' : ''}`}
          >
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand/5 text-brand">
              <StandardIcon
                name="image"
                size="xl"
                variant="brand"
                aria-hidden="true"
              />
            </span>
            <p className="text-[15px] font-semibold text-ink">
              {text.dropTitle}
            </p>
            <p className="mt-1 text-[12px] text-ink-mute2">
              {text.dropHint}
            </p>
            <span className="mt-3 inline-flex flex-wrap justify-center gap-1.5">
              {['JPG', 'PNG', 'WebP', 'AVIF'].map((format) => (
                <span
                  key={format}
                  className="rounded-md border border-hairline-soft bg-white px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wide text-ink-mute2"
                >
                  {format}
                </span>
              ))}
            </span>
            <span className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-xl bg-brand px-4 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep">
              {isBusy ? text.batchOpening : text.browse}
            </span>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 border-b border-hairline pb-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- local object URL for the selected file */}
              <img
                src={selected.previewUrl}
                alt=""
                width={selected.width}
                height={selected.height}
                className="h-[46px] w-[46px] flex-none rounded-[10px] border border-hairline object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold text-ink">
                  {selected.file.name}
                </p>
                <p className="mt-0.5 text-[11.5px] tabular-nums text-ink-mute2">
                  {formatFileSize(selected.file.size)}
                </p>
              </div>
              <button
                type="button"
                aria-label={text.another}
                disabled={isBusy}
                onClick={handleReset}
                className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-lg border border-hairline text-[18px] leading-none text-ink-mute2 transition-colors hover:border-ink-mute hover:text-ink disabled:opacity-50"
              >
                ×
              </button>
            </div>

            <div className="pt-[15px]">
              <div className="flex items-center justify-between text-[11px] text-ink-secondary">
                <span className="text-mono-label">{text.quality}</span>
                <span className="font-mono text-[10.5px] font-bold uppercase tabular-nums text-ink">
                  {qualityApplies ? quality : text.losslessValue}
                </span>
              </div>
              {qualityApplies ? (
                <>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={quality}
                    disabled={isBusy || phase === 'result'}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    aria-label={text.quality}
                    className="slider mt-2 w-full disabled:opacity-70"
                  />
                  <div className="flex justify-between text-[10.5px] text-ink-mute">
                    <span>{text.smaller}</span>
                    <span>{text.sharper}</span>
                  </div>
                </>
              ) : (
                <p className="mt-2 rounded-lg bg-lavender px-2.5 py-1.5 text-[11px] font-medium text-brand-deep">
                  {text.lossless}
                </p>
              )}
            </div>

            <div
              aria-hidden="true"
              className={`relative my-[19px] h-[9px] rounded-full bg-brand ${
                isBusy ? 'animate-pulse' : ''
              }`}
            >
              <span className="absolute -right-1.5 top-1/2 h-6 w-[18px] -translate-y-1/2 rounded border-2 border-brand-deep bg-white shadow-sm">
                <span className="absolute bottom-1 left-1/2 h-[7px] w-[2px] -translate-x-1/2 rounded bg-brand-deep" />
              </span>
            </div>

            {result !== null ? (
              <div className="rounded-[14px] border border-hairline bg-paper p-4">
                <div className="flex items-center justify-between gap-2.5">
                  <span className="text-mono-label">{text.output}</span>
                  <span
                    className={`inline-flex items-center rounded-md px-2 py-1 font-mono text-[9.5px] font-bold tracking-wide ${
                      resultIsSmaller
                        ? 'bg-success-100 text-success-800'
                        : 'bg-warning-100 text-warning-800'
                    }`}
                  >
                    {resultIsSmaller
                      ? percent(text.percentSmaller, resultPercent)
                      : percent(text.percentLarger, resultPercent)}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                  <strong className="text-[29px] leading-none tracking-[-0.04em]">
                    {formatFileSize(
                      resultIsSmaller ? result.size : result.originalSize
                    )}
                  </strong>
                  <span className="text-[11.5px] text-ink-mute">
                    {resultIsSmaller
                      ? `from ${formatFileSize(result.originalSize)}`
                      : text.keepOriginal}
                  </span>
                </div>
                <div className="mt-2.5 mb-3.5 h-1.5 overflow-hidden rounded-full bg-[#eae5f1]">
                  <span
                    className={`block h-full rounded-full ${
                      resultIsSmaller ? 'bg-brand' : 'bg-warning-500'
                    }`}
                    style={{ width: `${resultBarWidth}%` }}
                  />
                </div>
                <p className="mb-3 text-[11px] tabular-nums text-ink-mute">
                  {resultIsSmaller
                    ? `${text.savedLabel} ${formatFileSize(
                        result.originalSize - result.size
                      )}`
                    : `${text.largerLabel} ${formatFileSize(
                        result.size - result.originalSize
                      )}`}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleDownload()}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep"
                  >
                    <StandardIcon
                      name="download"
                      size="sm"
                      aria-hidden="true"
                    />
                    {resultIsSmaller
                      ? `${text.download} ${FORMAT_LABEL[selected.format]}`
                      : text.downloadOriginal}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-xl px-3 text-[13px] font-semibold text-ink-secondary transition-colors hover:bg-ink/5"
                  >
                    {text.another}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void handleCompress()}
                disabled={isBusy}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[14px] font-semibold text-white transition-colors hover:bg-brand-deep disabled:cursor-wait disabled:opacity-70"
              >
                {isBusy ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    />
                    {phase === 'bridging'
                      ? text.batchOpening
                      : text.processing}
                  </>
                ) : (
                  text.compress
                )}
              </button>
            )}
          </>
        )}

        {error !== null ? (
          <p role="alert" className="mt-3 text-[12px] font-medium text-error-600">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 text-[10.5px] text-ink-mute">
          <button
            type="button"
            onClick={handleAdvanced}
            disabled={!showFile || isBusy}
            className="font-semibold text-brand-deep transition-colors hover:text-brand disabled:opacity-40"
          >
            {text.advanced} →
          </button>
          <span>
            {text.gifBmpHint}{' '}
            <a
              href={`${getLocalizedPath('/tools', locale)}#compress`}
              className="font-semibold text-brand-deep transition-colors hover:text-brand"
            >
              {text.fullTool}
            </a>
          </span>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {phase === 'processing'
          ? text.processing
          : phase === 'result' && result !== null
            ? resultIsSmaller
              ? percent(text.percentSmaller, resultPercent)
              : percent(text.percentLarger, resultPercent)
            : phase === 'bridging'
              ? text.batchOpening
              : ''}
      </p>
    </div>
  );
}
