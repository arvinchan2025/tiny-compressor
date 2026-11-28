import StandardContainer from '@/components/ui/StandardContainer';
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';

interface HeroSectionProps {
  translator: ServerTranslator;
  category?: string | undefined;
  experimentBadge?: string | undefined;
}

const TRUST_ITEMS = ['No upload', 'No sign-up', 'No watermark'];

export function HeroSection({
  translator,
  category,
  experimentBadge,
}: HeroSectionProps) {
  const { t } = translator;
  const title = t('hero.title');
  const subtitle = t('hero.subtitle');
  const description = subtitle === 'hero.subtitle' ? t('hero.description') : subtitle;
  const badge = t('hero.badge');
  const badgeFallback = category === 'converters' ? 'Converter' : 'Compressor';

  return (
    <section className="border-b border-hairline bg-paper">
      <StandardContainer variant="content" size="xl" center className="py-14 md:py-20">
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-2">
            {experimentBadge ? (
              <span className="rounded-md border border-warning-200 bg-warning-50 px-2 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-warning-800">
                {experimentBadge}
              </span>
            ) : null}
            <span className="text-mono-label text-brand-deep">
              {badge === 'hero.badge' ? badgeFallback : badge}
            </span>
          </div>

          <h1 className="text-display-section mt-4 max-w-4xl text-ink [text-wrap:balance]">
            {title}
          </h1>

          <p className="mt-5 max-w-3xl text-[17px] leading-[1.55] text-ink-secondary">
            {description}
          </p>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5 text-[13px] text-ink-secondary">
            {TRUST_ITEMS.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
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
                {item}
              </li>
            ))}
          </ul>
        </div>
      </StandardContainer>
    </section>
  );
}
