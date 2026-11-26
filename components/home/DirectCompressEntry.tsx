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
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">
          {text.title}
        </h2>
        <p className="text-slate-600 dark:text-slate-300">{text.subtitle}</p>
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
          className={`cursor-pointer rounded-3xl border-2 border-dashed p-8 text-center transition-colors duration-300 ${
            isDragging
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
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
          <div className="mb-3 text-4xl">🖼️</div>
          <p className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
            {text.dropzoneTitle}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            {text.dropzoneSubtitle}
          </p>
          <span className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg">
            {isBridging ? text.emptyStateTitle : text.browse}
          </span>
        </div>
      ) : (
        /* No-JS / SSR fallback: static link to the compress page. */
        <a
          href={href}
          className="block rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-8 text-center transition-colors duration-300 hover:border-blue-500"
        >
          <div className="mb-3 text-4xl">🖼️</div>
          <p className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
            {text.dropzoneTitle}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            {text.dropzoneSubtitle}
          </p>
          <span className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg">
            {text.browse}
          </span>
        </a>
      )}

      {/* Free / local reassurance */}
      <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {text.freeLocalTitle}
        </span>
        <span>·</span>
        <span>{text.freeLocalDescription}</span>
      </div>
    </div>
  );
}
