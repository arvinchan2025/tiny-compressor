import Link from 'next/link';

import StandardContainer from '@/components/ui/StandardContainer';
import { getLocalizedPath, type Locale } from '@/lib/i18n';

import { getHomeContent } from './homeContent';

interface HomeCtaProps {
  locale: Locale;
}

export default function HomeCta({ locale }: HomeCtaProps) {
  const cta = getHomeContent(locale).cta;

  return (
    <section className="bg-brand py-16 text-white md:py-[78px]">
      <StandardContainer variant="content" size="xl" center>
        <div className="flex flex-wrap items-end justify-between gap-7 md:gap-9">
          <div>
            <h2 className="text-display-section max-w-[640px]">
              {cta.title}
            </h2>
            <p className="mt-3.5 text-[15px] text-white/80">
              {cta.subtitle}
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-2.5 md:w-auto">
            <a
              href="#quick-compress"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-white px-5 text-[14px] font-semibold text-ink transition-colors hover:bg-paper md:flex-none"
            >
              {cta.primary}
            </a>
            <Link
              href={getLocalizedPath('/tools', locale)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-white/55 px-5 text-[14px] font-semibold text-white transition-colors hover:bg-white/10 md:flex-none"
            >
              {cta.secondary}
            </Link>
          </div>
        </div>
      </StandardContainer>
    </section>
  );
}
