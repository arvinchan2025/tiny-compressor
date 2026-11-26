import CTAQuickLinks from "@/components/shared/CTAQuickLinks";
import React from "react";
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';

export function CTASection({ translator }: { translator: ServerTranslator }) {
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
        items={items}
        maxItems={6}
      />
    </div>
  )
}