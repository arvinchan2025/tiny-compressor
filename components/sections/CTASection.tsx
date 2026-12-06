import CTAQuickLinks from "@/components/shared/CTAQuickLinks";
import React from "react";
import type { Locale } from '@/lib/i18n';
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';

interface CTASectionProps {
  translator: ServerTranslator;
  locale: Locale;
}

export function CTASection({ translator, locale }: CTASectionProps) {
  const { t, getRecords } = translator;
  const items = getRecords('quickLinks.items').map((item) => ({
    title: item['title'] ?? '',
    description: item['description'] ?? '',
    ...(item['url'] !== undefined ? { url: item['url'] } : {}),
    ...(item['path'] !== undefined ? { path: item['path'] } : {}),
    ...(item['icon'] !== undefined ? { icon: item['icon'] } : {}),
  }));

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
                : 'Related'
        }
        openToolLabel={
          locale === 'fr'
            ? 'Ouvrir l’outil'
            : locale === 'ru'
              ? 'Открыть инструмент'
              : locale === 'ar'
                ? 'فتح الأداة'
                : 'Open tool'
        }
        items={items}
        maxItems={6}
      />
    </div>
  )
}