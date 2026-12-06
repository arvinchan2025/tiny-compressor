import type { ToolDefinition } from '@/config/tools';

const FORMAT_LABELS: Record<string, string> = {
  jpeg: 'JPEG',
  jpg: 'JPEG',
  png: 'PNG',
  webp: 'WebP',
  avif: 'AVIF',
  gif: 'GIF',
  bmp: 'BMP',
  pdf: 'PDF',
  mp4: 'MP4',
  webm: 'WebM',
  heic: 'HEIC/HEIF',
};

const ACCEPT_BY_FORMAT: Record<string, string> = {
  jpeg: 'image/jpeg,.jpg,.jpeg',
  jpg: 'image/jpeg,.jpg,.jpeg',
  png: 'image/png,.png',
  webp: 'image/webp,.webp',
  avif: 'image/avif,.avif',
  gif: 'image/gif,.gif',
  bmp: 'image/bmp,.bmp',
  pdf: 'application/pdf,.pdf',
  mp4: 'video/mp4,.mp4',
  webm: 'video/webm,.webm',
  heic: 'image/heic,image/heif,.heic,.heif',
};

/**
 * Per-category intake limits used by the server-rendered fallback. These
 * mirror the existing validators: image-file.ts (50 MB), pdf-processing/file.ts
 * (100 MB), and video-processing/presets.ts (500 MB).
 */
const MAX_SIZE_MB: Record<ToolDefinition['category'], number> = {
  image: 50,
  converter: 50,
  pdf: 100,
  video: 500,
};

export interface ToolFallbackMeta {
  formats: string;
  maxSize: string;
  accept?: string;
}

/**
 * Build the format/limit/accept parts of the no-JS tool fallback from the tool
 * registry, so the visible sentence stays aligned with the real tool route.
 */
export function getToolFallbackMeta(
  tool: ToolDefinition | undefined,
  fallbackFormat: string | undefined
): ToolFallbackMeta {
  const sourceFormats =
    tool !== undefined && tool.sourceFormats.length > 0
      ? tool.sourceFormats
      : [fallbackFormat ?? 'file'];

  const labels = [
    ...new Set(
      sourceFormats.map(
        (format) => FORMAT_LABELS[format] ?? format.toUpperCase()
      )
    ),
  ];
  const accepts = [
    ...new Set(
      sourceFormats
        .map((format) => ACCEPT_BY_FORMAT[format])
        .filter((value): value is string => value !== undefined)
    ),
  ];
  const maxSizeMb = tool !== undefined ? MAX_SIZE_MB[tool.category] : 50;

  return {
    formats: labels.join(', '),
    maxSize: `${maxSizeMb} MB`,
    ...(accepts.length > 0 ? { accept: accepts.join(',') } : {}),
  };
}
