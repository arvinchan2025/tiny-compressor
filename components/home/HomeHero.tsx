import StandardContainer from '@/components/ui/StandardContainer';
import JpegInternalLink from '@/components/seo/JpegInternalLink';
import { getLocalizedPath, type Locale } from '@/lib/i18n';

import QuickCompressPanel from './QuickCompressPanel';
import { getHomeContent } from './homeContent';

interface HomeHeroProps {
  locale: Locale;
  toolCount: number;
  experimentalCount: number;
}

export default function HomeHero({
  locale,
  toolCount,
  experimentalCount,
}: HomeHeroProps) {
  const { hero, quick } = getHomeContent(locale);
  const browseLabel = hero.browseLabel
    .replace('{count}', String(toolCount))
    .replace('{experimental}', String(experimentalCount));

  return (
    <section className="bg-paper">
      <StandardContainer
        variant="content"
        size="xl"
        center
        className="grid grid-cols-1 items-center gap-10 py-11 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14 lg:py-[76px] lg:pb-[92px]"
      >
        <div className="max-w-[620px]">
          <p className="text-mono-label text-brand-deep">
            {hero.eyebrow}
          </p>
          <h1 className="text-display-hero mt-4 max-w-[640px] text-ink [text-wrap:balance]">
            {hero.title}
          </h1>
          <p className="mt-6 max-w-[520px] text-[18px] leading-[1.55] text-ink-secondary">
            {hero.subtitle}
          </p>

          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2.5 text-[13px] text-ink-secondary">
            {hero.trust.map((item) => (
              <li key={item.label} className="inline-flex items-center gap-1.5">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="flex-none text-brand"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="m8 12 2.5 2.5L16 9" />
                </svg>
                {item.label}
              </li>
            ))}
          </ul>

          <a
            href={getLocalizedPath('/tools', locale)}
            className="mt-7 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-deep transition-colors hover:text-brand"
          >
            {browseLabel}
            <span aria-hidden="true">→</span>
          </a>
          <JpegInternalLink
            locale={locale}
            variant="inline"
            className="mt-3"
          />
        </div>

        <div className="w-full">
          <QuickCompressPanel locale={locale} text={quick} />
        </div>
      </StandardContainer>
    </section>
  );
}
