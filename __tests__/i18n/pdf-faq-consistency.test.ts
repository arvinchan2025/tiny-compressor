import { getToolSpecs } from '@/components/tool-page/toolPageContent';
import type { Dictionary } from '@/lib/i18n/ssr-optimization';
import {
  PDF_FACTS,
  getPdfFactParams,
  getPdfFactText,
  resolvePdfFaqItems,
} from '@/lib/pdf-processing/pdf-facts';

import dePdf from '@/lib/i18n/translations/de/compressors/pdf.json';
import enPdf from '@/lib/i18n/translations/en/compressors/pdf.json';
import ptPdf from '@/lib/i18n/translations/pt/compressors/pdf.json';

const DATASETS = {
  en: enPdf,
  pt: ptPdf,
  de: dePdf,
} as const;

const EXPECTED_SPEC = {
  en: {
    ocr: 'Not supported',
    image: 'Not performed',
    output: 'May be unchanged',
  },
  pt: {
    ocr: 'Não suportado',
    image: 'Não realizada',
    output: 'Pode permanecer igual',
  },
  de: {
    ocr: 'Nicht unterstützt',
    image: 'Nicht durchgeführt',
    output: 'Kann unverändert bleiben',
  },
} as const;

type LocaleKey = keyof typeof DATASETS;

function fail(locale: LocaleKey, item: string, reason: string): never {
  throw new Error(`${locale} ${item}: ${reason}`);
}

function mbValues(text: string): number[] {
  return [...text.matchAll(/\b(\d+)\s*MB\b/gi)].map((match) =>
    Number(match[1])
  );
}

describe('PDF FAQ cross-language consistency', () => {
  it('keeps the same FAQ count and factual values in en/pt/de', () => {
    const expectedCount = DATASETS.en.faq.items.length;

    for (const [locale, data] of Object.entries(DATASETS) as [
      LocaleKey,
      typeof DATASETS.en,
    ][]) {
      if (data.faq.items.length !== expectedCount) {
        fail(
          locale,
          'FAQ count',
          `${data.faq.items.length} items, expected ${expectedCount}`
        );
      }

      const factText = getPdfFactText(data as unknown as Dictionary);
      if (factText === undefined) {
        fail(locale, 'factText', 'missing one or more localized fact phrases');
      }

      const faq = resolvePdfFaqItems(data.faq.items, factText);
      const params = getPdfFactParams(factText);

      if (faq.length !== expectedCount) {
        fail(locale, 'resolved FAQ', `${faq.length} items, expected ${expectedCount}`);
      }

      faq.forEach((item, index) => {
        if (/\{(?:maxSize|imageHandling|ocr|outputSize)\}/.test(item.answer)) {
          fail(locale, `FAQ #${index + 1}`, 'unresolved fact placeholder');
        }
        if (/40-70|70-85|5-15|30-60|50MB/i.test(item.answer)) {
          fail(locale, `FAQ #${index + 1}`, 'legacy numeric claim found');
        }
        for (const value of mbValues(item.answer)) {
          if (value !== PDF_FACTS.maxFileSizeMb) {
            fail(
              locale,
              `FAQ #${index + 1}`,
              `uses ${value} MB, expected ${PDF_FACTS.maxFileSizeMb} MB`
            );
          }
        }
      });

      if (!faq[1]?.answer.includes(params.outputSize)) {
        fail(locale, 'FAQ #2', 'does not use the shared output-size fact');
      }
      if (!faq[4]?.answer.includes(params.imageHandling)) {
        fail(locale, 'FAQ #5', 'does not use the shared image-handling fact');
      }
      if (!faq[7]?.answer.includes(params.imageHandling)) {
        fail(locale, 'FAQ #8', 'does not use the shared image-handling fact');
      }

      const spec = getToolSpecs('compressors', 'pdf', undefined, locale);
      const specText = spec.rows.map((row) => row.value).join(' ');
      const expected = EXPECTED_SPEC[locale];

      if (!specText.includes(expected.ocr)) {
        fail(locale, 'spec OCR', `missing "${expected.ocr}"`);
      }
      if (!specText.includes(expected.image)) {
        fail(locale, 'spec image recompression', `missing "${expected.image}"`);
      }
      if (!specText.includes(expected.output)) {
        fail(locale, 'spec output size', `missing "${expected.output}"`);
      }

      for (const row of spec.rows) {
        for (const value of mbValues(row.value)) {
          if (value !== PDF_FACTS.maxFileSizeMb) {
            fail(
              locale,
              `spec "${row.label}"`,
              `uses ${value} MB, expected ${PDF_FACTS.maxFileSizeMb} MB`
            );
          }
        }
      }
      if (!spec.rows.some((row) => mbValues(row.value).length > 0)) {
        fail(locale, 'spec file limit', 'missing file-size row');
      }
    }
  });
});
