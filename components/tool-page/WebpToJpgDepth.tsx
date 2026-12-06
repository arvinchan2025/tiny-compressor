import Link from 'next/link';

import StandardContainer from '@/components/ui/StandardContainer';
import { getLocalizedPath, type Locale } from '@/lib/i18n';
import {
  getTranslationRecords,
  getTranslationString,
  loadServerTranslations,
} from '@/lib/i18n/ssr-optimization';

interface WebpToJpgDepthProps {
  locale: Locale;
}

/**
 * English-only depth block for the primary WebP landing page
 * (/converter/convert-webp-to-jpg).
 *
 * The component returns null when the locale module does not define
 * `depth.title`, so localized pages are not filled with English copy before
 * their own translations are written.
 */
export default async function WebpToJpgDepth({
  locale,
}: WebpToJpgDepthProps) {
  const translations = await loadServerTranslations(
    'converters/webp-to-jpg',
    locale
  );
  const title = getTranslationString(translations, 'depth.title');
  if (title === undefined) {
    return null;
  }

  const eyebrow =
    getTranslationString(translations, 'depth.eyebrow') ??
    'WebP to JPG guide';
  const description =
    getTranslationString(translations, 'depth.description') ?? '';
  const items = getTranslationRecords(translations, 'depth.items');
  const lead =
    getTranslationString(translations, 'depth.links.lead') ??
    'Working with a WebP asset?';
  const compressLabel =
    getTranslationString(translations, 'depth.links.compress') ??
    'compress the WebP instead';
  const transparencyLabel =
    getTranslationString(translations, 'depth.links.transparency') ??
    'keep transparency with WebP to PNG';
  const reverseLabel =
    getTranslationString(translations, 'depth.links.reverse') ??
    'go the other way with JPG to WebP';

  const linkClass =
    'font-semibold text-brand-deep underline decoration-brand/30 underline-offset-2 transition-colors hover:text-brand';

  return (
    <section
      id="webp-to-jpg-guide"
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

        <p className="mt-7 max-w-[760px] text-[13.5px] leading-[1.6] text-ink-secondary">
          {lead}{' '}
          <Link
            href={getLocalizedPath('/compressor/compress-webp', locale)}
            className={linkClass}
          >
            {compressLabel}
          </Link>
          ,{' '}
          <Link
            href={getLocalizedPath('/converter/convert-webp-to-png', locale)}
            className={linkClass}
          >
            {transparencyLabel}
          </Link>
          , or{' '}
          <Link
            href={getLocalizedPath('/converter/convert-jpg-to-webp', locale)}
            className={linkClass}
          >
            {reverseLabel}
          </Link>
          .
        </p>
      </StandardContainer>
    </section>
  );
}
