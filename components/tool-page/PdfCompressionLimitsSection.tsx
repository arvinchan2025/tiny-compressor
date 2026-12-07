import StandardContainer from '@/components/ui/StandardContainer';
import type { Locale } from '@/lib/i18n';
import {
  getTranslationString,
  loadServerTranslations,
} from '@/lib/i18n/ssr-optimization';

interface PdfCompressionLimitsSectionProps {
  locale: Locale;
}

/**
 * Editorial limits section for /compressor/compress-pdf.
 *
 * The copy explains why structural PDF compression cannot shrink every file
 * and when image re-encoding, PDF/A validation, or OCR requires another tool.
 * It is visible content only and is intentionally not part of the FAQ/HowTo
 * structured data.
 */
export default async function PdfCompressionLimitsSection({
  locale,
}: PdfCompressionLimitsSectionProps) {
  const translations = await loadServerTranslations(
    'compressors/pdf',
    locale
  );
  const eyebrow = getTranslationString(translations, 'limits.eyebrow');
  const title = getTranslationString(translations, 'limits.title');
  const whyTitle = getTranslationString(translations, 'limits.whyTitle');
  const whyText = getTranslationString(translations, 'limits.whyText');
  const alternativesTitle = getTranslationString(
    translations,
    'limits.alternativesTitle'
  );
  const alternativesText = getTranslationString(
    translations,
    'limits.alternativesText'
  );

  if (!title || !whyTitle || !whyText || !alternativesTitle || !alternativesText) {
    return null;
  }

  return (
    <section
      id="pdf-size-limits"
      className="border-b border-hairline bg-paper py-14 md:py-[84px]"
    >
      <StandardContainer variant="content" size="xl" center>
        {eyebrow ? (
          <div className="text-mono-label text-brand-deep">{eyebrow}</div>
        ) : null}
        <h2 className="text-display-section mt-2.5 max-w-[760px] text-ink">
          {title}
        </h2>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <article className="rounded-surface border border-hairline bg-white p-5">
            <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
              {whyTitle}
            </h3>
            <p className="mt-2.5 text-[14px] leading-[1.65] text-ink-secondary">
              {whyText}
            </p>
          </article>
          <article className="rounded-surface border border-hairline bg-white p-5">
            <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
              {alternativesTitle}
            </h3>
            <p className="mt-2.5 text-[14px] leading-[1.65] text-ink-secondary">
              {alternativesText}
            </p>
          </article>
        </div>
      </StandardContainer>
    </section>
  );
}
