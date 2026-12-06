import StandardContainer from '@/components/ui/StandardContainer';
import type { Locale } from '@/lib/i18n';

import { getToolHowTo } from './howToContent';

interface HowToSectionProps {
  category: string;
  format: string;
  targetFormat?: string | undefined;
  locale: Locale;
}

/**
 * Server-rendered how-to block for tool pages. Its visible steps are the same
 * steps used by the HowTo JSON-LD in ModernPageLayout.
 */
export default function HowToSection({
  category,
  format,
  targetFormat,
  locale,
}: HowToSectionProps) {
  const howTo = getToolHowTo({ category, format, targetFormat, locale });
  const howToLabel =
    locale === 'fr'
      ? 'Comment faire'
      : locale === 'ru'
        ? 'Как это сделать'
        : locale === 'ar'
          ? 'كيفية الاستخدام'
          : locale === 'pt'
            ? 'Como fazer'
            : locale === 'de'
              ? "So funktioniert's"
              : 'How to';
  const toolLinkLabel =
    locale === 'fr'
      ? 'Utiliser l’outil'
      : locale === 'ru'
        ? 'Использовать инструмент'
        : locale === 'ar'
          ? 'استخدم الأداة'
          : locale === 'pt'
            ? 'Abrir ferramenta'
            : locale === 'de'
              ? 'Tool öffnen'
              : 'Use the tool';

  return (
    <section
      id="how-to"
      className="border-y border-hairline bg-canvas-soft py-14 md:py-[72px]"
    >
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-8 flex flex-col items-start justify-between gap-4 md:mb-9 md:flex-row md:items-start">
          <div>
            <p className="text-mono-label text-brand-deep">
              {howToLabel}
            </p>
            <h2 className="text-display-section mt-2.5 text-ink">
              {howTo.title}
            </h2>
          </div>
          <p className="max-w-[420px] text-[15px] leading-[1.55] text-ink-secondary">
            {howTo.description}
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-0 border-t border-hairline md:grid-cols-3 md:gap-8">
          {howTo.steps.map((step, index) => (
            <li
              key={step.name}
              className="border-b border-hairline py-5 md:border-b-0 md:pt-5"
            >
              <span className="font-mono text-[10px] font-semibold tracking-[0.08em] text-brand">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-2 text-[16px] font-semibold tracking-[-0.01em] text-ink">
                {step.name}
              </h3>
              <p className="mt-1.5 max-w-[360px] text-[13px] leading-[1.55] text-ink-secondary">
                {step.text}
              </p>
            </li>
          ))}
        </ol>

        <a
          href="#tool"
          className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-deep transition-colors hover:text-brand"
        >
          {toolLinkLabel}
          <span aria-hidden="true">↑</span>
        </a>
      </StandardContainer>
    </section>
  );
}
