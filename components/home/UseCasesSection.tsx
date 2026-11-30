import Link from 'next/link';

import StandardContainer from '@/components/ui/StandardContainer';
import { getLocalizedPath, type Locale } from '@/lib/i18n';

import { getHomeContent } from './homeContent';

interface UseCasesSectionProps {
  locale: Locale;
}

export default function UseCasesSection({ locale }: UseCasesSectionProps) {
  const useCases = getHomeContent(locale).useCases;

  return (
    <section
      id="how-to"
      className="border-b border-hairline bg-white py-14 md:py-[84px]"
    >
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-7 flex flex-col items-start justify-between gap-4 md:mb-[34px] md:flex-row md:items-start">
          <div>
            <p className="text-mono-label text-brand-deep">
              {useCases.eyebrow}
            </p>
            <h2 className="text-display-section mt-2.5 text-ink">
              {useCases.title}
            </h2>
          </div>
          <p className="max-w-[420px] text-[15px] leading-[1.55] text-ink-secondary">
            {useCases.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 border-t border-hairline md:grid-cols-2 md:gap-x-14">
          {useCases.items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col items-start border-b border-hairline py-5 md:py-6"
            >
              <div className="mb-2.5 flex w-full items-center justify-between gap-3">
                <span className="text-mono-label text-ink-mute">
                  {item.tag}
                </span>
                <span className="inline-flex whitespace-nowrap rounded-[5px] bg-lavender px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.06em] text-brand-deep">
                  {item.format}
                </span>
              </div>
              <h3 className="max-w-[460px] text-[18px] font-semibold leading-[1.3] tracking-[-0.02em] text-ink">
                {item.question}
              </h3>
              <p className="mt-2 max-w-[500px] text-[13.5px] leading-[1.55] text-ink-secondary">
                {item.answer}
              </p>
              <ol className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-ink-mute">
                {item.steps.map((step, index) => (
                  <li key={step} className="inline-flex items-center gap-1.5">
                    <span className="font-mono text-[9px] font-semibold text-brand">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
              <Link
                href={getLocalizedPath(item.href, locale)}
                className="mt-3.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-brand-deep transition-colors hover:text-brand"
              >
                {item.linkLabel}
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-5 flex justify-start md:justify-end">
          <Link
            href={getLocalizedPath('/tools', locale)}
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-deep transition-colors hover:text-brand"
          >
            {useCases.browseLabel}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </StandardContainer>
    </section>
  );
}
