'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

import { translateWithFallback } from './i18n';

export interface BeforeAfterSliderLabels {
  before: string;
  after: string;
  drag: string;
  differentDimensions?: string;
}

export interface BeforeAfterSliderProps {
  /** Object URL of the ORIGINAL image (preview). */
  originalUrl: string;
  /** Output blob of the RESULT. Optional when a static `resultUrl` is used. */
  resultBlob?: Blob;
  originalName: string;
  resultName: string;
  t?: (key: string, params?: Record<string, string | number>) => string;
  /** Pre-created result object URL; when provided, no URL is created/revoked. */
  resultUrl?: string;
  /** Static copy, used by marketing pages that do not have a translator. */
  labels?: BeforeAfterSliderLabels;
  originalDims?: { width: number; height: number };
  resultDims?: { width: number; height: number };
  /** Overrides the default h-80 container; use an aspect-ratio class for static proofs. */
  containerClassName?: string;
  /** Inline styles for static proofs that need a computed aspect ratio. */
  containerStyle?: CSSProperties;
}

const STEP = 5;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * B3/D08 — Before/After comparison slider.
 *
 * The ORIGINAL fills the box; the RESULT is clipped to the right of the
 * divider via `clip-path: inset(0 0 0 <pos>%)`. Both images share identical
 * box dimensions and `object-fit: contain`, so alignment/zoom stays
 * consistent. The result object URL is created on demand and revoked on
 * unmount (unless a pre-created `resultUrl` is provided).
 *
 * Interaction: pointer (with pointer capture) + touch (`touch-action: none`)
 * + keyboard (ArrowLeft/Right, PageUp/Down). No CSS transitions on the moving
 * elements, so `prefers-reduced-motion` is respected by construction.
 */
export default function BeforeAfterSlider({
  originalUrl,
  resultBlob,
  originalName,
  resultName,
  t,
  resultUrl,
  labels,
  originalDims,
  resultDims,
  containerClassName,
  containerStyle,
}: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [createdUrl, setCreatedUrl] = useState<string | null>(null);
  const [decodedResultDims, setDecodedResultDims] = useState<
    { width: number; height: number } | undefined
  >(undefined);

  // On-demand result object URL (lazy), revoked on unmount. Short-circuits
  // when a pre-created `resultUrl` is provided (no create/revoke).
  useEffect(() => {
    if (resultUrl !== undefined || resultBlob === undefined) {
      return undefined;
    }
    const url = URL.createObjectURL(resultBlob);
    setCreatedUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setCreatedUrl(null);
    };
  }, [resultUrl, resultBlob]);

  // On-demand result dimension decode for the different-dimensions guard.
  // The result blob was produced by the safe processing pipeline (the A3/A4
  // gate already ran), so this legacy decode is used ONLY for the preview
  // comparison display of an already-processed output — never for intake
  // metadata extraction (A3). When `resultDims` is provided by the caller it
  // is used directly and no decode happens.
  useEffect(() => {
    if (resultDims !== undefined || resultBlob === undefined) {
      setDecodedResultDims(undefined);
      return undefined;
    }
    let url: string | null = null;
    let cancelled = false;
    const img = new Image();
    url = URL.createObjectURL(resultBlob);
    img.onload = () => {
      if (cancelled) {
        return;
      }
      setDecodedResultDims({
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };
    img.src = url;
    return () => {
      cancelled = true;
      if (url !== null) {
        URL.revokeObjectURL(url);
      }
    };
  }, [resultBlob, resultDims]);

  const effectiveResultUrl = resultUrl ?? createdUrl;

  // Different-dimensions guard: never render a misleading side-by-side when
  // the two images are known to differ by more than 1px in either dimension.
  // Dims may come from the caller (`resultDims`) or from the on-demand decode
  // above; when unknown, the slider renders normally.
  const effectiveResultDims = resultDims ?? decodedResultDims;
  const dimsDiffer =
    originalDims !== undefined &&
    effectiveResultDims !== undefined &&
    (Math.abs(originalDims.width - effectiveResultDims.width) > 1 ||
      Math.abs(originalDims.height - effectiveResultDims.height) > 1);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) {
      return;
    }
    setPos(clamp(((clientX - rect.left) / rect.width) * 100, 0, 100));
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    containerRef.current?.setPointerCapture(event.pointerId);
    setDragging(true);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) {
      return;
    }
    updateFromClientX(event.clientX);
  };

  const stopDragging = (event: React.PointerEvent<HTMLDivElement>) => {
    if (containerRef.current?.hasPointerCapture(event.pointerId)) {
      containerRef.current.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    let next: number | null = null;
    if (event.key === 'ArrowLeft' || event.key === 'PageDown') {
      next = pos - STEP;
    } else if (event.key === 'ArrowRight' || event.key === 'PageUp') {
      next = pos + STEP;
    }
    if (next !== null) {
      event.preventDefault();
      setPos(clamp(next, 0, 100));
    }
  };

  if (!originalUrl) {
    return (
      <div className="card-surface flex h-40 items-center justify-center text-sm text-ink-mute2 dark:text-gray-400">
        —
      </div>
    );
  }

  const beforeLabel =
    labels?.before ??
    (t ? translateWithFallback(t, 'operation.workspace.slider.before', 'Before') : 'Before');
  const afterLabel =
    labels?.after ??
    (t ? translateWithFallback(t, 'operation.workspace.slider.after', 'After') : 'After');
  const dragLabel =
    labels?.drag ??
    (t
      ? translateWithFallback(
          t,
          'operation.workspace.slider.drag',
          'Drag to compare'
        )
      : 'Drag to compare');
  const differentDimensionsLabel =
    labels?.differentDimensions ??
    (t
      ? translateWithFallback(
          t,
          'operation.workspace.slider.differentDimensions',
          'Different dimensions'
        )
      : 'Different dimensions');

  if (dimsDiffer) {
    return (
      <div className="card-surface flex h-40 items-center justify-center px-6 text-center text-sm text-ink-mute2 dark:text-gray-400">
        {differentDimensionsLabel}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full select-none overflow-hidden rounded-surface border border-hairline bg-canvas-soft dark:border-gray-700 dark:bg-gray-800 ${
        containerClassName ?? 'h-80'
      }`}
      style={{ touchAction: 'none', ...containerStyle }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      onPointerLeave={stopDragging}
    >
      {/* Original (Before) — fills the box */}
      <img
        src={originalUrl}
        alt={originalName}
        width={originalDims?.width}
        height={originalDims?.height}
        draggable={false}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-contain"
      />

      {/* Result (After) — clipped to the right of the divider */}
      {effectiveResultUrl ? (
        <img
          src={effectiveResultUrl}
          alt={resultName}
          width={effectiveResultDims?.width}
          height={effectiveResultDims?.height}
          draggable={false}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-contain"
          style={{ clipPath: `inset(0 0 0 calc(${pos}%))` }}
        />
      ) : null}

      {/* Labels */}
      <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-ink/70 px-2 py-0.5 text-xs font-medium text-white">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-2 top-2 rounded-md bg-ink/70 px-2 py-0.5 text-xs font-medium text-white">
        {afterLabel}
      </span>

      {/* Divider line */}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90 shadow"
        style={{ left: `${pos}%` }}
      />

      {/* Drag handle */}
      <button
        type="button"
        role="slider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-label={dragLabel}
        onKeyDown={handleKeyDown}
        className="pointer-events-auto absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-full border-2 border-white bg-brand shadow-md focus:outline-none focus:ring-2 focus:ring-brand/40 focus:ring-offset-2"
        style={{ left: `${pos}%` }}
      />
    </div>
  );
}
