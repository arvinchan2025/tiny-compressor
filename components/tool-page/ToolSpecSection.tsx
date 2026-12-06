import StandardContainer from '@/components/ui/StandardContainer';
import type { Locale } from '@/lib/i18n';

import { getToolSpecs } from './toolPageContent';

interface ToolSpecSectionProps {
  category: string;
  format: string;
  targetFormat?: string | undefined;
  locale: Locale;
}

export default function ToolSpecSection({
  category,
  format,
  targetFormat,
  locale,
}: ToolSpecSectionProps) {
  const specs = getToolSpecs(category, format, targetFormat, locale);

  return (
    <section
      id="specs"
      className="border-b border-hairline bg-white py-14 md:py-[72px]"
    >
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-7 flex flex-col items-start justify-between gap-4 md:mb-8 md:flex-row md:items-start">
          <div>
            <p className="text-mono-label text-brand-deep">
              {locale === 'fr'
                ? 'En bref'
                : locale === 'ru'
                  ? 'Кратко'
                  : locale === 'ar'
                    ? 'لمحة سريعة'
                    : locale === 'pt'
                      ? 'Em resumo'
                      : locale === 'de'
                        ? 'Auf einen Blick'
                        : 'At a glance'}
            </p>
            <h2 className="text-display-section mt-2.5 text-ink">
              {specs.title}
            </h2>
          </div>
          <p className="max-w-[420px] text-[14px] leading-[1.55] text-ink-secondary">
            {specs.subtitle}
          </p>
        </div>

        <table className="w-full border-collapse border-t border-hairline text-left">
          <tbody>
            {specs.rows.map((row) => (
              <tr key={row.label} className="border-b border-hairline">
                <th className="w-[150px] py-2.5 pr-3 text-[12px] font-medium text-ink-mute md:w-[188px] md:py-3">
                  {row.label}
                </th>
                <td
                  className={`py-2.5 pl-3 text-[12px] leading-[1.5] md:py-3 ${
                    row.strong
                      ? 'font-semibold text-ink'
                      : 'text-ink-secondary'
                  }`}
                >
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </StandardContainer>
    </section>
  );
}
