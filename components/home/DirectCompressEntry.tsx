'use client';

/**
 * D3-1 — Above-the-fold direct compress entry.
 *
 * Lets a user select/drop image files directly on the home page (above the
 * fold) and be taken to the Compress tool page (`/compressor/compress-jpeg`)
 * with those files already queued in a compress batch. No auto-processing —
 * the user still presses Start in the workspace (Manual Start D05). Fully
 * browser-local; no server upload.
 *
 * This is a Client Component that receives ONLY serializable props (locale,
 * the localized href, and pre-resolved strings computed server-side) — never a
 * function, so it is statically prerenderable.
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
import { bridgeFilesToCompressBatch } from './bridgeCompressFiles';

/** Pre-resolved, serializable copy resolved server-side from home.json. */
export interface DirectCompressText {
  title: string;
  subtitle: string;
  dropzoneTitle: string;
  dropzoneSubtitle: string;
  browse: string;
  emptyStateTitle: string;
  freeLocalTitle: string;
  freeLocalDescription: string;
}

interface DirectCompressEntryProps {
  locale: string;
  /** Localized path to the compress page (precomputed server-side). */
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

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files);
      if (list.length === 0) {
        return;
      }
      setIsBridging(true);
      try {
        await bridgeFilesToCompressBatch(list);
        // Client-side navigation so the session-scoped store singleton
        // survives the transition (a full page reload would reset it).
        router.push(href);
      } catch (error) {
        console.error('Failed to bridge files to compress batch', error);
        setIsBridging(false);
      }
    },
    [router, href]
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
      if (e.dataTransfer.files) {
        void handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles]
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
    inputRef.current?.click();
  }, []);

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
          <span className="btn-brand-primary">
            {isBridging ? text.emptyStateTitle : text.browse}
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
          <span className="btn-brand-primary">
            {text.browse}
          </span>
        </a>
      )}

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
