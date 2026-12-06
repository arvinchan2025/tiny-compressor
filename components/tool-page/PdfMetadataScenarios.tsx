import Link from 'next/link';

import StandardContainer from '@/components/ui/StandardContainer';
import { getLocalizedPath, type Locale } from '@/lib/i18n';
import {
  getTranslationRecords,
  getTranslationString,
  loadServerTranslations,
} from '@/lib/i18n/ssr-optimization';

interface PdfMetadataScenariosProps {
  locale: Locale;
}

/**
 * Server-rendered use-case section for /compressor/remove-pdf-metadata.
 *
 * The copy is kept in the page's translation module so the visible text and
 * the FAQ/HowTo JSON-LD on the same page can be maintained together.
 */
export default async function PdfMetadataScenarios({
  locale,
}: PdfMetadataScenariosProps) {
  const translations = await loadServerTranslations(
    'compressors/remove-pdf-metadata',
    locale
  );
  const eyebrow =
    getTranslationString(translations, 'scenarios.eyebrow') ?? 'Use cases';
  const title =
    getTranslationString(translations, 'scenarios.title') ??
    'When to remove PDF metadata';
  const description =
    getTranslationString(translations, 'scenarios.description') ?? '';
  const items = getTranslationRecords(translations, 'scenarios.items');
  const lead =
    getTranslationString(translations, 'scenarios.links.lead') ??
    'After cleaning the file, you can';
  const compressLabel =
    getTranslationString(translations, 'scenarios.links.compress') ??
    'compress a PDF';
  const browseLabel =
    getTranslationString(translations, 'scenarios.links.browse') ??
    'browse all compressors';
  const directoryLabel =
    getTranslationString(translations, 'scenarios.links.directory') ??
    'open the full tool directory';
  const conjunction =
    getTranslationString(translations, 'scenarios.links.conjunction') ?? 'or';
  const conjunctionSeparator = locale === 'en' ? ', ' : ' ';

  const linkClass =
    'font-semibold text-brand-deep underline decoration-brand/30 underline-offset-2 transition-colors hover:text-brand';

  return (
    <section
      id="when-to-use"
      className="border-b border-hairline bg-canvas-soft py-14 md:py-[72px]"
    >
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-8 flex flex-col items-start justify-between gap-4 md:mb-9 md:flex-row md:items-start">
          <div>
            <p className="text-mono-label text-brand-deep">{eyebrow}</p>
            <h2 className="text-display-section mt-2.5 text-ink">{title}</h2>
          </div>
          <p className="max-w-[440px] text-[15px] leading-[1.55] text-ink-secondary">
            {description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item['title']}
              className="rounded-surface border border-hairline bg-canvas p-5"
            >
              <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-ink">
                {item['title']}
              </h3>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-ink-secondary">
                {item['text']}
              </p>
            </article>
          ))}
        </div>

        <p className="mt-7 max-w-[720px] text-[13.5px] leading-[1.6] text-ink-secondary">
          {lead}{' '}
          <Link
            href={getLocalizedPath('/compressor/compress-pdf', locale)}
            className={linkClass}
          >
            {compressLabel}
          </Link>
          ,{' '}
          <Link
            href={getLocalizedPath('/compressor', locale)}
            className={linkClass}
          >
            {browseLabel}
          </Link>
          {conjunctionSeparator}
          {conjunction}{' '}
          <Link
            href={getLocalizedPath('/tools', locale)}
            className={linkClass}
          >
            {directoryLabel}
          </Link>
          .
        </p>
      </StandardContainer>
    </section>
  );
}
