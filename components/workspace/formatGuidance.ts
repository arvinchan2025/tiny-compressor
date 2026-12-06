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

interface GuideCopy {
  heicConverter: string;
  browseAll: string;
  openCompressor: (format: string) => string;
  openConverter: (actual: string, target: string) => string;
  onlyAccepts: (accepted: string) => string;
  notSupported: (actual: string) => string;
  converts: (accepted: string, target: string) => string;
  alreadyFormat: (format: string) => string;
  noConverter: (actual: string, target: string) => string;
}

function guideCopy(locale: Locale): GuideCopy {
  if (locale === 'pt') {
    return {
      heicConverter: 'Abrir o conversor HEIC para JPG',
      browseAll: 'Ver todas as ferramentas',
      openCompressor: (format) => `Abrir o compressor ${format}`,
      openConverter: (actual, target) =>
        `Abrir o conversor ${actual} para ${target}`,
      onlyAccepts: (accepted) =>
        `Esta página aceita apenas arquivos ${accepted}.`,
      notSupported: (actual) =>
        `Arquivos ${actual} não são suportados pelo pipeline atual do navegador.`,
      converts: (accepted, target) =>
        `Esta página converte ${accepted} em ${target}.`,
      alreadyFormat: (format) =>
        `Este arquivo já está em ${format}. Comprima-o em vez disso.`,
      noConverter: (actual, target) =>
        `Ainda não há conversor de ${actual} para ${target}.`,
    };
  }
  if (locale === 'de') {
    return {
      heicConverter: 'HEIC-zu-JPG-Konverter öffnen',
      browseAll: 'Alle Tools anzeigen',
      openCompressor: (format) => `${format}-Kompressor öffnen`,
      openConverter: (actual, target) =>
        `${actual}-zu-${target}-Konverter öffnen`,
      onlyAccepts: (accepted) =>
        `Diese Seite akzeptiert nur ${accepted}-Dateien.`,
      notSupported: (actual) =>
        `${actual}-Dateien werden von der aktuellen Browser-Pipeline nicht unterstützt.`,
      converts: (accepted, target) =>
        `Diese Seite konvertiert ${accepted} in ${target}.`,
      alreadyFormat: (format) =>
        `Diese Datei ist bereits ${format}. Komprimieren Sie sie stattdessen.`,
      noConverter: (actual, target) =>
        `Es gibt noch keinen ${actual}-zu-${target}-Konverter.`,
    };
  }
  return {
    heicConverter: 'Open the HEIC to JPG converter',
    browseAll: 'Browse all tools',
    openCompressor: (format) => `Open the ${format} compressor`,
    openConverter: (actual, target) =>
      `Open the ${actual} to ${target} converter`,
    onlyAccepts: (accepted) => `This page only accepts ${accepted} files.`,
    notSupported: (actual) =>
      `${actual} files are not supported by the current browser pipeline.`,
    converts: (accepted, target) =>
      `This page converts ${accepted} to ${target}.`,
    alreadyFormat: (format) =>
      `This file is already ${format}. Compress it instead.`,
    noConverter: (actual, target) =>
      `No ${actual} to ${target} converter is available yet.`,
  };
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
  const copy = guideCopy(locale);
  const path = compressorPath(actual);
  if (path === undefined) {
    if (actual === 'heic') {
      return {
        href: getLocalizedPath('/converter/convert-heic-to-jpg', locale),
        label: copy.heicConverter,
        detail: copy.onlyAccepts(acceptedLabel),
      };
    }
    return {
      href: toTools(locale),
      label: copy.browseAll,
      detail: copy.notSupported(formatLabel(actual)),
    };
  }
  return {
    href: getLocalizedPath(path, locale),
    label: copy.openCompressor(formatLabel(actual)),
    detail: copy.onlyAccepts(acceptedLabel),
  };
}

function converterGuide(
  actual: PageImageFormat,
  target: PageImageFormat | undefined,
  targetDisplay: string | undefined,
  acceptedLabel: string,
  locale: Locale
): FormatGuide {
  const copy = guideCopy(locale);
  const targetLabel =
    targetDisplay ??
    (target === undefined
      ? locale === 'pt'
        ? 'formato de destino'
        : locale === 'de'
          ? 'Zielformat'
          : 'the target format'
      : formatLabel(target));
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
      label: copy.openConverter(formatLabel(actual), targetLabel),
      detail: copy.converts(acceptedLabel, targetLabel),
    };
  }

  if (target !== undefined && actual === target) {
    const path = compressorPath(target);
    if (path !== undefined) {
      return {
        href: getLocalizedPath(path, locale),
        label: copy.openCompressor(formatLabel(target)),
        detail: copy.alreadyFormat(formatLabel(target)),
      };
    }
  }

  return {
    href: toTools(locale),
    label: copy.browseAll,
    detail: copy.noConverter(formatLabel(actual), targetLabel),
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
      const copy = guideCopy(locale);
      const actual = detectImageFormat(file);
      if (actual === undefined) {
        return {
          href: toTools(locale),
          label: copy.browseAll,
          detail: copy.onlyAccepts(acceptedLabel),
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
