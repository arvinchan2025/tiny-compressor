import StandardContainer from '@/components/ui/StandardContainer';
import StandardIcon from '@/components/ui/StandardIcon';
import { resolveIconName } from '@/components/ui/icon-from-emoji';
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';

interface UseCasesSectionProps {
  translator: ServerTranslator;
}

export function UseCasesSection({ translator }: UseCasesSectionProps) {
  const { t, getRecords } = translator;
  const items = getRecords('useCases.items');

  return (
    <section
      id="use-cases"
      className="border-b border-hairline bg-paper py-14 md:py-[80px]"
    >
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-8 flex flex-col items-start justify-between gap-4 md:mb-10 md:flex-row md:items-start">
          <div>
            <p className="text-mono-label text-brand-deep">Use cases</p>
            <h2 className="text-display-section mt-2.5 text-ink">
              {t('useCases.title')}
            </h2>
          </div>
          <p className="max-w-[440px] text-[15px] leading-[1.55] text-ink-secondary">
            {t('useCases.description')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item, index) => {
            const iconName = resolveIconName(item['icon']);
            return (
              <article key={index} className="card-surface p-6">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-lavender text-brand">
                    {iconName ? (
                      <StandardIcon
                        name={iconName}
                        size="md"
                        variant="brand"
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="text-lg" aria-hidden="true">
                        {item['icon'] || '•'}
                      </span>
                    )}
                  </span>
                  <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-ink">
                    {item['title']}
                  </h3>
                </div>
                <p className="text-[13.5px] font-medium leading-[1.5] text-ink-secondary">
                  {item['description']}
                </p>
                {item['content'] ? (
                  <p className="mt-3 text-[13px] leading-[1.6] text-ink-mute2">
                    {item['content']}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      </StandardContainer>
    </section>
  );
}
