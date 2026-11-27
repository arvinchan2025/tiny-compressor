/**
 * Shared metadata for the dedicated image-compressor pages.
 *
 * The homepage direct-entry bridge and the page components must agree on the
 * default globals for each target format. Keeping them in one module prevents
 * a PNG upload from inheriting JPEG defaults when it is routed to the PNG page.
 */

export const COMPRESS_PAGE_FORMATS = [
  'jpeg',
  'png',
  'webp',
  'avif',
  'gif',
  'bmp',
] as const;

export type CompressPageFormat = (typeof COMPRESS_PAGE_FORMATS)[number];

export const COMPRESS_DEFAULT_GLOBALS: Record<
  CompressPageFormat,
  Record<string, unknown>
> = {
  jpeg: { quality: 80, progressive: true },
  png: { quality: 80, lossless: true, optimizationLevel: 9 },
  webp: { quality: 80, lossless: false },
  avif: { quality: 80, speed: 6 },
  gif: { optimizationLevel: 9 },
  bmp: {},
};

const MIME_TO_FORMAT: Record<string, CompressPageFormat> = {
  'image/jpeg': 'jpeg',
  'image/jpg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/bmp': 'bmp',
  'image/x-ms-bmp': 'bmp',
};

const EXTENSION_TO_FORMAT: Record<string, CompressPageFormat> = {
  jpg: 'jpeg',
  jpeg: 'jpeg',
  png: 'png',
  webp: 'webp',
  avif: 'avif',
  gif: 'gif',
  bmp: 'bmp',
};

export type CompressFormatResolution =
  | { ok: true; format: CompressPageFormat }
  | { ok: false; reason: 'mixed' | 'unsupported' };

/**
 * Resolve a single target compressor from the selected files.
 *
 * Mixed selections are rejected rather than silently re-encoding every file
 * with the first file's target format. Files with an empty MIME type (common
 * for drag-and-drop in some browsers) fall back to their extension.
 */
export function resolveCompressFormat(
  files: File[]
): CompressFormatResolution {
  const formats = new Set<CompressPageFormat>();

  for (const file of files) {
    const byMime = MIME_TO_FORMAT[file.type.toLowerCase()];
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    const format = byMime ?? EXTENSION_TO_FORMAT[extension];

    if (!format) {
      return { ok: false, reason: 'unsupported' };
    }

    formats.add(format);
  }

  if (formats.size === 0) {
    return { ok: false, reason: 'unsupported' };
  }
  if (formats.size > 1) {
    return { ok: false, reason: 'mixed' };
  }

  const format = formats.values().next().value;
  if (!format) {
    return { ok: false, reason: 'unsupported' };
  }

  return { ok: true, format };
}
