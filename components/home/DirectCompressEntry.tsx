'use client';

/**
 * D3-1 — Above-the-fold direct compress entry.
 *
 * Lets a user select/drop image files directly on the home page (above the
 * fold) and be taken to the matching Compress tool page
 * (`/compressor/compress-{format}`) with those files already queued in a
 * compress batch. No auto-processing — the user still presses Start in the
 * workspace (Manual Start D05). Fully browser-local; no server upload.
 *
 * This is a Client Component that receives ONLY serializable props (locale,
 * the localized fallback href, and pre-resolved strings computed server-side) —
 * never a function, so it is statically prerenderable.
 *
 * SSR-safe / no-JS fallback: the initial (server + first client) render shows
 * a static link to the compress page (the same pattern the HeroSection quick
 * actions use). The interactive dropzone (drag & drop + file input) is
 * progressively enhanced only after mount, so home SSR is never broken and the
 * control degrades to the static link when the file-selection/bridging JS is
 * unavailable.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import StandardIcon from '@/components/ui/StandardIcon';
import { getLocalizedPath, type Locale } from '@/lib/i18n';
import { resolveCompressFormat } from '@/lib/image-processing/workspace/compress-pages';
import { bridgeFilesToCompressBatch } from './bridgeCompressFiles';

/** Pre-resolved, serializable copy resolved server-side from home.json. */
export interface DirectCompressText {
  title: string;
  subtitle: string;
  dropzoneTitle: string;
  dropzoneSubtitle: string;
  browse: string;
  adding: string;
  mixedFormats: string;
  unsupported: string;
  failed: string;
  freeLocalTitle: string;
  freeLocalDescription: string;
}

type DirectCompressError = 'mixed' | 'unsupported' | 'failed';

interface DirectCompressEntryProps {
  locale: Locale;
  /** Localized fallback path used by the no-JS / SSR link. */
  href: string;
  text: DirectCompressText;
}

export default function DirectCompressEntry({
  locale,
  href,
  text,
}: DirectCompressEntryProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isBridging, setIsBridging] = useState(false);
  const [error, setError] = useState<DirectCompressError | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files);
      if (list.length === 0) {
        return;
      }

      setError(null);
      setIsBridging(true);

      const resolution = resolveCompressFormat(list);
      if (!resolution.ok) {
        setError(resolution.reason);
        setIsBridging(false);
        return;
      }

      try {
        await bridgeFilesToCompressBatch(list, resolution.format);
        // Client-side navigation so the session-scoped store singleton
        // survives the transition (a full page reload would reset it).
        router.push(
          getLocalizedPath(`/compressor/compress-${resolution.format}`, locale)
        );
      } catch (bridgeError) {
        console.error('Failed to bridge files to compress batch', bridgeError);
        setError('failed');
        setIsBridging(false);
      }
    },
    [router, locale]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        void handleFiles(e.target.files);
      }
      e.target.value = '';
    },
    [handleFiles]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (isBridging) {
        return;
      }
      if (e.dataTransfer.files) {
        void handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles, isBridging]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const openPicker = useCallback(() => {
    if (isBridging) {
      return;
    }
    inputRef.current?.click();
  }, [isBridging]);

  const errorMessage =
    error === 'mixed'
      ? text.mixedFormats
      : error === 'unsupported'
        ? text.unsupported
        : error === 'failed'
          ? text.failed
          : null;

  return (
    <div className="mx-auto mb-16 max-w-3xl">
      <div className="mb-6 text-center">
        <h2 className="text-display-lg mb-2 text-ink dark:text-white">
          {text.title}
        </h2>
        <p className="text-body-md text-ink-mute dark:text-gray-400">{text.subtitle}</p>
      </div>

      {mounted ? (
        <div
          role="button"
          tabIndex={0}
          aria-label={text.dropzoneTitle}
          aria-busy={isBridging}
          aria-disabled={isBridging}
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openPicker();
            }
          }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`cursor-pointer rounded-surface border border-dashed p-8 text-center transition-colors duration-300 ${
            isDragging
              ? 'border-brand bg-brand/5 dark:bg-brand/10'
              : 'border-hairline-input bg-canvas/80 hover:border-brand/60 dark:border-gray-700 dark:bg-gray-900/60'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            disabled={isBridging}
            className="sr-only"
            onChange={handleInputChange}
          />
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-surface bg-brand/5 text-brand dark:bg-brand/10 dark:text-brand-soft">
            <StandardIcon
              name="image"
              size="xl"
              variant="brand"
              aria-hidden="true"
            />
          </div>
          <p className="mb-1 text-lg font-normal text-ink dark:text-white">
            {text.dropzoneTitle}
          </p>
          <p className="text-body-md mb-4 text-ink-mute dark:text-gray-400">
            {text.dropzoneSubtitle}
          </p>
          <span
            className={`btn-brand-primary gap-2 ${
              isBridging ? 'cursor-wait opacity-80' : ''
            }`}
          >
            {isBridging ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
                {text.adding}
              </>
            ) : (
              text.browse
            )}
          </span>
        </div>
      ) : (
        /* No-JS / SSR fallback: static link to the compress page. */
        <a
          href={href}
          className="block rounded-surface border border-dashed border-hairline-input bg-canvas/80 p-8 text-center transition-colors duration-300 hover:border-brand/60 dark:border-gray-700 dark:bg-gray-900/60"
        >
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-surface bg-brand/5 text-brand dark:bg-brand/10 dark:text-brand-soft">
            <StandardIcon
              name="image"
              size="xl"
              variant="brand"
              aria-hidden="true"
            />
          </div>
          <p className="mb-1 text-lg font-normal text-ink dark:text-white">
            {text.dropzoneTitle}
          </p>
          <p className="text-body-md mb-4 text-ink-mute dark:text-gray-400">
            {text.dropzoneSubtitle}
          </p>
          <span className="btn-brand-primary">{text.browse}</span>
        </a>
      )}

      {errorMessage !== null ? (
        <p
          role="alert"
          className="mt-3 text-center text-sm font-medium text-red-600 dark:text-red-400"
        >
          {errorMessage}
        </p>
      ) : null}

      {/* Free / local reassurance */}
      <div className="mt-6 flex items-center justify-center gap-2 text-sm text-ink-mute dark:text-gray-400">
        <span className="font-normal text-ink dark:text-gray-200">
          {text.freeLocalTitle}
        </span>
        <span>·</span>
        <span>{text.freeLocalDescription}</span>
      </div>
    </div>
  );
}
