import { interpolate } from '@/lib/i18n/interpolate';
import {
  getTranslationString,
  type Dictionary,
} from '@/lib/i18n/ssr-optimization';

/**
 * Single source of truth for factual PDF-compression limits and behavior.
 * Localized copy may change, but these values/booleans must not drift.
 */
export const PDF_FACTS = {
  maxFileSizeMb: 100,
  recompressesEmbeddedImages: false,
  supportsOcr: false,
  outputMayBeUnchangedOrLarger: true,
} as const;

export interface PdfFactText {
  imagesPreserved: string;
  imagesRecompressed: string;
  ocrSupported: string;
  ocrUnsupported: string;
  outputMayChange: string;
  outputAlwaysSmaller: string;
}

export interface PdfFaqItem {
  question: string;
  answer: string;
}

export function getPdfFactText(
  dictionary: Dictionary
): PdfFactText | undefined {
  const imagesPreserved = getTranslationString(
    dictionary,
    'factText.imagesPreserved'
  );
  const imagesRecompressed = getTranslationString(
    dictionary,
    'factText.imagesRecompressed'
  );
  const ocrSupported = getTranslationString(
    dictionary,
    'factText.ocrSupported'
  );
  const ocrUnsupported = getTranslationString(
    dictionary,
    'factText.ocrUnsupported'
  );
  const outputMayChange = getTranslationString(
    dictionary,
    'factText.outputMayChange'
  );
  const outputAlwaysSmaller = getTranslationString(
    dictionary,
    'factText.outputAlwaysSmaller'
  );

  if (
    imagesPreserved === undefined ||
    imagesRecompressed === undefined ||
    ocrSupported === undefined ||
    ocrUnsupported === undefined ||
    outputMayChange === undefined ||
    outputAlwaysSmaller === undefined
  ) {
    return undefined;
  }

  return {
    imagesPreserved,
    imagesRecompressed,
    ocrSupported,
    ocrUnsupported,
    outputMayChange,
    outputAlwaysSmaller,
  };
}

export function getPdfFactParams(
  factText: PdfFactText
): Record<string, string> {
  return {
    maxSize: `${PDF_FACTS.maxFileSizeMb} MB`,
    imageHandling: PDF_FACTS.recompressesEmbeddedImages
      ? factText.imagesRecompressed
      : factText.imagesPreserved,
    ocr: PDF_FACTS.supportsOcr
      ? factText.ocrSupported
      : factText.ocrUnsupported,
    outputSize: PDF_FACTS.outputMayBeUnchangedOrLarger
      ? factText.outputMayChange
      : factText.outputAlwaysSmaller,
  };
}

export function resolvePdfText(
  template: string,
  factText: PdfFactText
): string {
  return interpolate(template, getPdfFactParams(factText));
}

export function resolvePdfFaqItems(
  items: PdfFaqItem[],
  factText: PdfFactText
): PdfFaqItem[] {
  return items.map((item) => ({
    question: item.question,
    answer: resolvePdfText(item.answer, factText),
  }));
}
