import StandardContainer from '@/components/ui/StandardContainer';
import { getLocalizedPath, type Locale } from '@/lib/i18n';
import {
  getTranslationString,
  loadServerTranslations,
  type ServerTranslator,
} from '@/lib/i18n/ssr-optimization';

import { getToolBreadcrumb, getToolTabs } from './toolPageContent';

interface ToolPageHeaderProps {
  locale: Locale;
  category: string;
  format: string;
  targetFormat?: string | undefined;
  translator: ServerTranslator;
  experimentBadge?: string | undefined;
}

const TRUST_ITEMS_EN = ['No upload', 'No sign-up', 'No watermark'];
const TRUST_ITEMS_FR = ['Aucun envoi', 'Sans inscription', 'Sans filigrane'];
const TRUST_ITEMS_RU = ['Без загрузки', 'Без регистрации', 'Без водяных знаков'];
const TRUST_ITEMS_AR = ['بلا رفع', 'بلا تسجيل', 'بلا علامة مائية'];
const TRUST_ITEMS_PT = ['Sem upload', 'Sem cadastro', "Sem marca d'água"];
const TRUST_ITEMS_DE = ['Kein Upload', 'Keine Anmeldung', 'Kein Wasserzeichen'];

export default async function ToolPageHeader({
  locale,
  category,
  format,
  targetFormat,
  translator,
  experimentBadge,
}: ToolPageHeaderProps) {
  const { t } = translator;
  const navigationTranslations = await loadServerTranslations(
    'common/navigation',
    locale
  );
  const actionLabel = (toolFormat: string): string | undefined =>
    getTranslationString(
      navigationTranslations,
      `compressorNavigation.tools.${toolFormat}.buttonText`
    );
  const trustItems =
    locale === 'fr'
      ? TRUST_ITEMS_FR
      : locale === 'ru'
        ? TRUST_ITEMS_RU
        : locale === 'ar'
          ? TRUST_ITEMS_AR
          : locale === 'pt'
            ? TRUST_ITEMS_PT
            : locale === 'de'
              ? TRUST_ITEMS_DE
              : TRUST_ITEMS_EN;
  const breadcrumbLabel =
    locale === 'fr'
      ? 'Fil d’Ariane'
      : locale === 'ru'
        ? 'Навигационная цепочка'
        : locale === 'ar'
          ? 'مسار التنقل'
          : locale === 'pt'
            ? 'Navegação estrutural'
            : locale === 'de'
              ? 'Navigationspfad'
              : 'Breadcrumb';
  const relatedToolsLabel =
    locale === 'fr'
      ? 'Outils associés'
      : locale === 'ru'
        ? 'Похожие инструменты'
        : locale === 'ar'
          ? 'أدوات ذات صلة'
          : locale === 'pt'
            ? 'Ferramentas relacionadas'
            : locale === 'de'
              ? 'Verwandte Tools'
              : 'Related tools';
  const title = t('hero.title');
  const longDescription = t('hero.description');
  const subtitle = t('hero.subtitle');
  const description =
    longDescription !== 'hero.description'
      ? longDescription
      : subtitle !== 'hero.subtitle'
        ? subtitle
        : '';
  const breadcrumb = getToolBreadcrumb(
    category,
    format,
    targetFormat,
    locale
  );
  const tabs = getToolTabs(
    category,
    format,
    targetFormat,
    locale,
    actionLabel
  );

  return (
    <section className="border-b border-hairline bg-paper">
      <StandardContainer variant="content" size="xl" center className="pb-0 pt-5">
        <nav
          aria-label={breadcrumbLabel}
          className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-[11.5px] text-ink-mute"
        >
          {breadcrumb.map((crumb, index) => {
            const isLast = index === breadcrumb.length - 1;
            return (
              <span
                key={`${crumb.label}-${index}`}
                className="inline-flex shrink-0 items-center gap-1.5"
              >
                {crumb.href !== '' && !isLast ? (
                  <a
                    href={getLocalizedPath(crumb.href, locale)}
                    className="inline-flex items-center text-ink-secondary transition-colors hover:text-brand-deep"
                  >
                    {crumb.label}
                  </a>
                ) : (
                  <span className={isLast ? 'text-ink-mute2' : ''}>{crumb.label}</span>
                )}
                {!isLast ? <span aria-hidden="true">/</span> : null}
              </span>
            );
          })}
        </nav>

        <div className="pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {experimentBadge ? (
              <span className="rounded-md border border-warning-200 bg-warning-50 px-2 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-warning-800">
                {experimentBadge}
              </span>
            ) : null}
          </div>

          <h1 className="text-display-section mt-2 max-w-4xl text-ink [text-wrap:balance]">
            {title}
          </h1>
          <p className="mt-2.5 max-w-3xl text-[15.5px] leading-[1.55] text-ink-secondary">
            {description}
          </p>

          <ul className="mt-3.5 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-ink-secondary">
            {trustItems.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <svg
                  width="14"
                  height="14"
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

        <nav
          aria-label={relatedToolsLabel}
          className="mt-4 flex gap-1 overflow-x-auto border-b border-hairline"
        >
          {tabs.map((tab) => (
            <a
              key={tab.label}
              href={tab.href}
              aria-current={tab.active ? 'page' : undefined}
              className={`inline-flex whitespace-nowrap border-b-2 px-3.5 py-2.5 text-[12.5px] font-semibold transition-colors ${
                tab.active
                  ? 'border-brand text-brand-deep'
                  : 'border-transparent text-ink-mute hover:text-ink'
              }`}
            >
              {tab.label}
            </a>
          ))}
        </nav>
      </StandardContainer>
    </section>
  );
}
