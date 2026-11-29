import { getLocalizedPath, type Locale } from '@/lib/i18n';
import {
  detectImageFormat,
  formatLabel,
} from '@/lib/image-processing/workspace/format-detection';

export interface FileToolGuide {
  href: string;
  label: string;
}

/**
 * For a rejected non-PDF/non-video file, point image uploads at the matching
 * compressor when one exists; everything else falls back to the tool index.
 */
export function getFileToolGuide(
  file: { name: string; type: string },
  locale: Locale
): FileToolGuide {
  const format = detectImageFormat(file);
  if (
    format !== undefined &&
    format !== 'heic'
  ) {
    return {
      href: getLocalizedPath(`/compressor/compress-${format}`, locale),
      label: `Open the ${formatLabel(format)} compressor`,
    };
  }
  return {
    href: getLocalizedPath('/tools', locale),
    label: 'Browse all tools',
  };
}
