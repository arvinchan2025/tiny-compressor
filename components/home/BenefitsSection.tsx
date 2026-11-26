/**
 * BenefitsSection - 功能特性展示区域组件
 *
 * 性能优化版本：
 * - 延迟渲染，等待翻译加载完成
 * - 简化动画，减少渲染复杂度
 * - 按需加载，提升首屏性能
 *
 * 批次 7b：迁移到 DESIGN.md (Kraken) 的卡片、字号与配色 token；
 * 文案与四列布局保持不变，缺失数据时安全降级为空列表。
 */

import React from 'react';
import StandardContainer from '@/components/ui/StandardContainer';
import StandardIcon from '@/components/ui/StandardIcon';
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';

interface BenefitsSectionProps {
  translator: ServerTranslator;
}

const benefitIconNames = ['security', 'speed', 'gift', 'quality'];

export default function BenefitsSection({ translator }: BenefitsSectionProps) {
  const { t } = translator;
  const benefits = translator.getRecords('benefits');

  return (
    <section className="border-y border-hairline bg-canvas-soft py-20 dark:border-gray-800 dark:bg-gray-900 md:py-24">
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-12 text-center md:mb-16">
          <h2 className="text-display-xl mb-4 text-ink dark:text-white">
            {t('sections.benefits.title')}
          </h2>
          <p className="text-body-lg mx-auto max-w-3xl text-ink-secondary dark:text-gray-300">
            {t('sections.benefits.subtitle')}
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, index) => (
            <div key={index} className="card-surface h-full p-6 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-surface bg-brand/5 text-brand dark:bg-brand/10 dark:text-brand-soft">
                <StandardIcon
                  name={benefitIconNames[index] ?? 'sparkles'}
                  size="xl"
                  variant="brand"
                  aria-hidden="true"
                  fallback={benefit['icon']}
                />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-ink dark:text-white">
                {benefit['title']}
              </h3>
              <p className="text-sm leading-relaxed text-ink-secondary dark:text-gray-300">
                {benefit['description']}
              </p>
            </div>
          ))}
        </div>
      </StandardContainer>
    </section>
  );
}
