import { getLocalizedPath, type Locale } from '@/lib/i18n';
import {
  detectImageFormat,
  formatLabel,
} from '@/lib/image-processing/workspace/format-detection';

export interface FileToolGuide {
  href: string;
  label: string;
}

function labels(locale: Locale) {
  if (locale === 'pt') {
    return {
      heic: 'Abrir o conversor HEIC para JPG',
      compressor: (format: string) => `Abrir o compressor ${format}`,
      tools: 'Ver todas as ferramentas',
    };
  }
  if (locale === 'de') {
    return {
      heic: 'HEIC-zu-JPG-Konverter öffnen',
      compressor: (format: string) => `${format}-Kompressor öffnen`,
      tools: 'Alle Tools anzeigen',
    };
  }
  return {
    heic: 'Open the HEIC to JPG converter',
    compressor: (format: string) => `Open the ${format} compressor`,
    tools: 'Browse all tools',
  };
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
  const copy = labels(locale);
  if (format === 'heic') {
    return {
      href: getLocalizedPath('/converter/convert-heic-to-jpg', locale),
      label: copy.heic,
    };
  }
  if (format !== undefined) {
    return {
      href: getLocalizedPath(`/compressor/compress-${format}`, locale),
      label: copy.compressor(formatLabel(format)),
    };
  }
  return {
    href: getLocalizedPath('/tools', locale),
    label: copy.tools,
  };
}
