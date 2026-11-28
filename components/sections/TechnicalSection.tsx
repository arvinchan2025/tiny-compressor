import StandardContainer from '@/components/ui/StandardContainer';
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';

interface TechnicalSectionProps {
  translator: ServerTranslator;
}

export function TechnicalSection({ translator }: TechnicalSectionProps) {
  const { t, getRecords } = translator;
  const items = getRecords('technicalPrinciples.items');

  return (
    <section
      id="technical"
      className="border-b border-hairline bg-canvas-soft py-14 md:py-[80px]"
    >
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-8 flex flex-col items-start justify-between gap-4 md:mb-10 md:flex-row md:items-start">
          <div>
            <p className="text-mono-label text-brand-deep">Technical</p>
            <h2 className="text-display-section mt-2.5 text-ink">
              {t('technicalPrinciples.title')}
            </h2>
          </div>
          <p className="max-w-[440px] text-[15px] leading-[1.55] text-ink-secondary">
            {t('technicalPrinciples.description')}
          </p>
        </div>

        <div className="grid grid-cols-1 border-t border-hairline md:grid-cols-2 md:gap-x-14">
          {items.map((item, index) => (
            <article
              key={index}
              className="border-b border-hairline py-5 md:py-6"
            >
              <span className="font-mono text-[10px] font-semibold tracking-[0.08em] text-brand">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-1.5 text-[16px] font-semibold tracking-[-0.01em] text-ink">
                {item['title']}
              </h3>
              <p className="mt-1.5 max-w-[520px] text-[13.5px] leading-[1.55] text-ink-secondary">
                {item['description']}
              </p>
            </article>
          ))}
        </div>
      </StandardContainer>
    </section>
  );
}
