'use client';

import { useEffect, useRef, useState, type DragEvent } from 'react';

import StandardIcon from '@/components/ui/StandardIcon';

interface ToolFileDropzoneProps {
  accept: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  onFile: (file: File) => void;
  icon?: 'upload' | 'file' | 'video';
  compact?: boolean;
}

/**
 * Single-file dropzone used by the PDF and video tool workspaces. Keeps the
 * real file input in the accessibility tree and accepts a drag/drop or browse.
 */
export default function ToolFileDropzone({
  accept,
  title,
  subtitle,
  buttonLabel,
  onFile,
  icon = 'upload',
  compact = false,
}: ToolFileDropzoneProps) {
  const [dragActive, setDragActive] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHydrated(true);
  }, []);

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
    const file = event.dataTransfer.files[0];
    if (file !== undefined) {
      onFile(file);
    }
  };

  const handleChange = () => {
    const file = inputRef.current?.files?.[0];
    if (inputRef.current !== null) {
      inputRef.current.value = '';
    }
    if (file !== undefined) {
      onFile(file);
    }
  };

  return (
    <div
      data-hydrated={hydrated}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-surface border border-dashed transition-colors ${
        compact ? 'p-3' : 'p-4 md:p-5'
      } ${
        dragActive
          ? 'border-brand bg-brand/5'
          : 'border-hairline bg-canvas-soft/40 dark:border-gray-700 dark:bg-gray-900/30'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand-deep dark:bg-brand/20 dark:text-brand-soft ${
              compact ? 'h-8 w-8' : 'h-10 w-10'
            }`}
          >
            <StandardIcon name={icon} size={compact ? 'sm' : 'md'} />
          </span>
          <div className="min-w-0">
            <p
              className={`font-semibold text-ink dark:text-white ${
                compact ? 'text-[13px]' : 'text-sm'
              }`}
            >
              {title}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-mute2 dark:text-gray-400">
              {subtitle}
            </p>
          </div>
        </div>

        <label className="btn-brand-primary w-full cursor-pointer gap-2 text-sm focus-within:ring-2 focus-within:ring-brand/40 focus-within:ring-offset-2 sm:w-auto">
          <StandardIcon name="upload" size="sm" />
          {buttonLabel}
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="sr-only"
            onChange={handleChange}
          />
        </label>
      </div>
    </div>
  );
}
