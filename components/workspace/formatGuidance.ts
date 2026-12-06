/**
 * Format policy for dedicated image tool pages.
 *
 * A compressor page accepts its own format; a converter page accepts its
 * source format. Resize stays open to every supported image. When a file does
 * not match, the UI points at the tool that can handle it.
 */
import { converterTools } from '@/config/tools/definitions/converter';
import { getLocalizedPath, type Locale } from '@/lib/i18n';
import {
  FORMAT_ACCEPT,
  canonicalImageFormat,
  detectImageFormat,
  formatAliases,
  formatLabel,
  type FormatDetectable,
  type PageImageFormat,
} from '@/lib/image-processing/workspace/format-detection';

export interface FormatGuide {
  href: string;
  label: string;
  detail: string;
}

export interface WorkspaceFormatPolicy {
  acceptedFormat: PageImageFormat;
  acceptedLabel: string;
  accept: string;
  matches: (file: FormatDetectable) => boolean;
  guideFor: (file: FormatDetectable) => FormatGuide;
}

interface FormatPolicyParams {
  toolId: 'compress' | 'convert' | 'resize';
  format?: string | undefined;
  targetFormat?: string | undefined;
  locale: Locale;
}

function toTools(locale: Locale): string {
  return getLocalizedPath('/tools', locale);
}

function compressorPath(
  format: PageImageFormat | undefined
): string | undefined {
  if (format === undefined || format === 'heic') {
    return undefined;
  }
  return `/compressor/compress-${format}`;
}

function compressorGuide(
  actual: PageImageFormat,
  acceptedLabel: string,
  locale: Locale
): FormatGuide {
  const path = compressorPath(actual);
  if (path === undefined) {
    if (actual === 'heic') {
      return {
        href: getLocalizedPath('/converter/convert-heic-to-jpg', locale),
        label: 'Open the HEIC to JPG converter',
        detail: `This page only accepts ${acceptedLabel} files.`,
      };
    }
    return {
      href: toTools(locale),
      label: 'Browse all tools',
      detail: `${formatLabel(actual)} files are not supported by the current browser pipeline.`,
    };
  }
  return {
    href: getLocalizedPath(path, locale),
    label: `Open the ${formatLabel(actual)} compressor`,
    detail: `This page only accepts ${acceptedLabel} files.`,
  };
}

function converterGuide(
  actual: PageImageFormat,
  target: PageImageFormat | undefined,
  targetDisplay: string | undefined,
  acceptedLabel: string,
  locale: Locale
): FormatGuide {
  const targetLabel =
    targetDisplay ??
    (target === undefined ? 'the target format' : formatLabel(target));
  const actualAliases = formatAliases(actual);
  const targetAliases = target === undefined ? [] : formatAliases(target);

  const converter = converterTools.find(
    (tool) =>
      (tool.sourceFormats?.some((source) => actualAliases.includes(source)) ??
        false) &&
      (tool.targetFormats?.some((format) => targetAliases.includes(format)) ??
        false)
  );

  if (converter !== undefined) {
    return {
      href: getLocalizedPath(converter.path, locale),
      label: `Open the ${formatLabel(actual)} to ${targetLabel} converter`,
      detail: `This page converts ${acceptedLabel} to ${targetLabel}.`,
    };
  }

  if (target !== undefined && actual === target) {
    const path = compressorPath(target);
    if (path !== undefined) {
      return {
        href: getLocalizedPath(path, locale),
        label: `Open the ${formatLabel(target)} compressor`,
        detail: `This file is already ${formatLabel(target)}. Compress it instead.`,
      };
    }
  }

  return {
    href: toTools(locale),
    label: 'Browse all tools',
    detail: `No ${formatLabel(actual)} to ${targetLabel} converter is available yet.`,
  };
}

export function getWorkspaceFormatPolicy({
  toolId,
  format,
  targetFormat,
  locale,
}: FormatPolicyParams): WorkspaceFormatPolicy | null {
  if (toolId === 'resize') {
    return null;
  }

  const acceptedFormat = canonicalImageFormat(format);
  if (acceptedFormat === undefined) {
    return null;
  }

  const target = canonicalImageFormat(targetFormat);
  const acceptedLabel = formatLabel(acceptedFormat);

  return {
    acceptedFormat,
    acceptedLabel,
    accept: FORMAT_ACCEPT[acceptedFormat],
    matches: (file) => detectImageFormat(file) === acceptedFormat,
    guideFor: (file) => {
      const actual = detectImageFormat(file);
      if (actual === undefined) {
        return {
          href: toTools(locale),
          label: 'Browse all tools',
          detail: `This page only accepts ${acceptedLabel} files.`,
        };
      }
      return toolId === 'convert'
        ? converterGuide(
            actual,
            target,
            targetFormat?.toUpperCase(),
            acceptedLabel,
            locale
          )
        : compressorGuide(actual, acceptedLabel, locale);
    },
  };
}
