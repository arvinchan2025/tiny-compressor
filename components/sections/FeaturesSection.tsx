import StandardContainer from '@/components/ui/StandardContainer';
import StandardIcon from '@/components/ui/StandardIcon';
import { resolveIconName } from '@/components/ui/icon-from-emoji';
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';

interface FeaturesSectionProps {
  translator: ServerTranslator;
}

export function FeaturesSection({ translator }: FeaturesSectionProps) {
  const { t, getRecords } = translator;
  const features = getRecords('features.items');

  return (
    <section
      id="features"
      className="border-b border-hairline bg-white py-14 md:py-[80px]"
    >
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-8 flex flex-col items-start justify-between gap-4 md:mb-10 md:flex-row md:items-start">
          <div>
            <p className="text-mono-label text-brand-deep">Features</p>
            <h2 className="text-display-section mt-2.5 text-ink">
              {t('features.title')}
            </h2>
          </div>
          <p className="max-w-[440px] text-[15px] leading-[1.55] text-ink-secondary">
            {t('features.description')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const iconName = resolveIconName(feature['icon']);
            return (
              <article key={index} className="card-surface h-full p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-lavender text-brand">
                  {iconName ? (
                    <StandardIcon
                      name={iconName}
                      size="lg"
                      variant="brand"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="text-xl" aria-hidden="true">
                      {feature['icon'] || '✓'}
                    </span>
                  )}
                </div>
                <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
                  {feature['title']}
                </h3>
                <p className="mt-2 text-[13px] leading-[1.55] text-ink-secondary">
                  {feature['description']}
                </p>
              </article>
            );
          })}
        </div>
      </StandardContainer>
    </section>
  );
}
