import StandardContainer from "@/components/ui/StandardContainer";
import StandardIcon from "@/components/ui/StandardIcon";
import { resolveIconName } from "@/components/ui/icon-from-emoji";
import React from "react";
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';


export function UseCasesSection({ translator }: { translator: ServerTranslator }) {
  const { t, getRecords } = translator;
  const items = getRecords('useCases.items');
  return (
    <div id="use-cases" className="section-default py-12">
      <StandardContainer variant="content" size="lg" center>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-6">
              {t('useCases.title')}
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              {t('useCases.description')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, index) => {
              const iconName = resolveIconName(item['icon']);
              return (
                <div key={index} className="card-glass p-6 hover:scale-105 transition-transform">
                  <div className="mb-4">
                    {iconName ? (
                      <StandardIcon
                        name={iconName}
                        size="xl"
                        variant="primary"
                        className="dark:text-blue-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="text-4xl">{item['icon'] || '📁'}</span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-text-primary mb-2">
                    {item['title']}
                  </h3>
                  <p className="text-sm text-text-secondary mb-3">
                    {item['description']}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {item['content']}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </StandardContainer>
    </div>
  )
}