import CTAQuickLinks from "@/components/shared/CTAQuickLinks";
import React from "react";
import { getLocalizedPath, type Locale } from '@/lib/i18n';
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';

interface CTASectionProps {
  translator: ServerTranslator;
  locale: Locale;
}

export function CTASection({ translator, locale }: CTASectionProps) {
  const { t, getRecords } = translator;
  const items = getRecords('quickLinks.items').map((item) => {
    // quickLinks entries in the translation JSON are language-neutral paths.
    // Always route them through the current locale so a German page never
    // links to the English tool tree (and vice versa).
    const rawUrl =
      typeof item['url'] === 'string'
        ? item['url']
        : typeof item['path'] === 'string'
          ? item['path']
          : undefined;

    return {
      title: item['title'] ?? '',
      description: item['description'] ?? '',
      ...(rawUrl !== undefined
        ? { url: getLocalizedPath(rawUrl, locale) }
        : {}),
      ...(item['icon'] !== undefined ? { icon: item['icon'] } : {}),
    };
  });

  return (
    <div className="relative z-10">
      <CTAQuickLinks
        title={t('quickLinks.title')}
        description={t('quickLinks.description')}
        eyebrow={
          locale === 'fr'
            ? 'Associés'
            : locale === 'ru'
              ? 'Похожие'
              : locale === 'ar'
                ? 'ذات صلة'
                : locale === 'pt'
                  ? 'Relacionadas'
                  : locale === 'de'
                    ? 'Verwandt'
                    : 'Related'
        }
        openToolLabel={
          locale === 'fr'
            ? 'Ouvrir l’outil'
            : locale === 'ru'
              ? 'Открыть инструмент'
              : locale === 'ar'
                ? 'فتح الأداة'
                : locale === 'pt'
                  ? 'Abrir ferramenta'
                  : locale === 'de'
                    ? 'Tool öffnen'
                    : 'Open tool'
        }
        items={items}
        maxItems={6}
      />
    </div>
  )
}