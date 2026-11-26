/**
 * FAQSection - 常见问题解答区域组件
 *
 * 性能优化版本：
 * - 延迟渲染，等待翻译加载完成
 * - 简化动画，减少渲染复杂度
 * - 按需加载，提升首屏性能
 *
 * 批次 7b：迁移到 DESIGN.md (Kraken) 的卡片与字号 token；
 * 仍为静态问答卡片，不改变交互行为，缺失数据时安全降级为空列表。
 */

import React from 'react';
import StandardContainer from '@/components/ui/StandardContainer';
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';

interface FAQSectionProps {
  translator: ServerTranslator;
}

export default function FAQSection({ translator }: FAQSectionProps) {
  const { t } = translator;
  const faqs = translator.getRecords('faq.items');

  return (
    <section className="bg-canvas py-20 dark:bg-gray-950 md:py-24">
      <StandardContainer variant="content" size="lg" center>
        <div className="mb-12 text-center md:mb-16">
          <h2 className="text-display-xl mb-4 text-ink dark:text-white">
            {t('faq.title')}
          </h2>
          <p className="text-body-lg mx-auto max-w-3xl text-ink-secondary dark:text-gray-300">
            {t('faq.subtitle')}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {faqs.map((faq, index) => (
            <div key={index} className="card-surface p-6">
              <h3 className="mb-3 text-lg font-semibold text-ink dark:text-white">
                {faq['question']}
              </h3>
              <p className="text-body-md text-ink-secondary dark:text-gray-300">
                {faq['answer']}
              </p>
            </div>
          ))}
        </div>
      </StandardContainer>
    </section>
  );
}
