import StandardContainer from '@/components/ui/StandardContainer';
import type { Locale } from '@/lib/i18n';

import { getJpegTargetSizeContent } from './jpegTargetSizeContent';

interface JpegTargetSizeSectionProps {
  locale: Locale;
}

/**
 * Target-size long-tail block for the JPEG compressor. Every quality range is
 * based on the same real 1600×953 sample measured on this page.
 */
export default function JpegTargetSizeSection({
  locale,
}: JpegTargetSizeSectionProps) {
  const content = getJpegTargetSizeContent(locale);

  return (
    <section
      id="target-size"
      className="border-b border-hairline bg-paper py-14 md:py-[84px]"
    >
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-7 flex flex-col items-start justify-between gap-4 md:mb-[34px] md:flex-row md:items-start">
          <div>
            <p className="text-mono-label text-brand-deep">{content.eyebrow}</p>
            <h2 className="text-display-section mt-2.5 max-w-[760px] text-ink">
              {content.title}
            </h2>
          </div>
          <p className="max-w-[440px] text-[15px] leading-[1.55] text-ink-secondary">
            {content.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {content.items.map((item) => (
            <article
              key={item.title}
              className="flex flex-col rounded-surface border border-hairline bg-white p-4"
            >
              <span className="w-fit rounded border border-lavender-line bg-lavender px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-brand-deep">
                {item.quality}
              </span>
              <h3 className="mt-2.5 text-[15px] font-semibold leading-[1.3] tracking-[-0.01em] text-ink">
                {item.title}
              </h3>
              <p className="mt-2 flex-1 text-[12.5px] leading-[1.55] text-ink-secondary">
                {item.body}
              </p>
              <p className="mt-3 border-t border-hairline pt-2.5 text-[10.5px] leading-[1.5] tabular-nums text-ink-mute">
                {item.measured}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="max-w-[760px] text-[11px] leading-[1.5] text-ink-mute">
            {content.note}
          </p>
          <a
            href={content.ctaHref}
            className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-brand-deep transition-colors hover:text-brand"
          >
            {content.ctaLabel}
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </StandardContainer>
    </section>
  );
}
