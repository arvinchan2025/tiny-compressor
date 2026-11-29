/**
 * Canonical image format detection for dedicated tool pages.
 *
 * File MIME types are not always present (drag/drop, some OSes), so the
 * extension is used as a fallback. Both `jpeg` and `jpg` resolve to `jpeg`.
 */

export const PAGE_IMAGE_FORMATS = [
  'jpeg',
  'png',
  'webp',
  'avif',
  'gif',
  'bmp',
  'heic',
] as const;

export type PageImageFormat = (typeof PAGE_IMAGE_FORMATS)[number];

export interface FormatDetectable {
  name: string;
  type: string;
}

const MIME_TO_FORMAT: Record<string, PageImageFormat> = {
  'image/jpeg': 'jpeg',
  'image/jpg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/bmp': 'bmp',
  'image/x-ms-bmp': 'bmp',
  'image/heic': 'heic',
  'image/heif': 'heic',
};

const EXTENSION_TO_FORMAT: Record<string, PageImageFormat> = {
  jpg: 'jpeg',
  jpeg: 'jpeg',
  jpe: 'jpeg',
  png: 'png',
  webp: 'webp',
  avif: 'avif',
  gif: 'gif',
  bmp: 'bmp',
  heic: 'heic',
  heif: 'heic',
};

const FORMAT_LABEL: Record<PageImageFormat, string> = {
  jpeg: 'JPEG',
  png: 'PNG',
  webp: 'WebP',
  avif: 'AVIF',
  gif: 'GIF',
  bmp: 'BMP',
  heic: 'HEIC',
};

const FORMAT_ALIASES: Record<PageImageFormat, string[]> = {
  jpeg: ['jpeg', 'jpg'],
  png: ['png'],
  webp: ['webp'],
  avif: ['avif'],
  gif: ['gif'],
  bmp: ['bmp'],
  heic: ['heic', 'heif'],
};

export const FORMAT_ACCEPT: Record<PageImageFormat, string> = {
  jpeg: 'image/jpeg,.jpg,.jpeg,.jpe',
  png: 'image/png,.png',
  webp: 'image/webp,.webp',
  avif: 'image/avif,.avif',
  gif: 'image/gif,.gif',
  bmp: 'image/bmp,image/x-ms-bmp,.bmp',
  heic: 'image/heic,image/heif,.heic,.heif',
};

/** Canonicalize a route value such as `jpg` to `jpeg`. */
export function canonicalImageFormat(
  value: string | undefined
): PageImageFormat | undefined {
  if (value === undefined) {
    return undefined;
  }
  const normalized = value.toLowerCase();
  const canonical = normalized === 'jpg' ? 'jpeg' : normalized;
  return PAGE_IMAGE_FORMATS.includes(canonical as PageImageFormat)
    ? (canonical as PageImageFormat)
    : undefined;
}

export function detectImageFormat(
  file: FormatDetectable
): PageImageFormat | undefined {
  const byMime = MIME_TO_FORMAT[file.type.toLowerCase()];
  if (byMime !== undefined) {
    return byMime;
  }
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  return EXTENSION_TO_FORMAT[extension];
}

export function formatLabel(format: PageImageFormat): string {
  return FORMAT_LABEL[format];
}

export function formatAliases(format: PageImageFormat): string[] {
  return FORMAT_ALIASES[format];
}
