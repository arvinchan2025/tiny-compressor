/**
 * BestPracticesSection - hub 页最佳实践
 *
 * 批次 7h：迁移到 Kraken 卡片，并用 SVG check 替换字符图标；
 * 分类与 tips 文案不变。
 */

import React from 'react';
import StandardContainer from '@/components/ui/StandardContainer';
import StandardIcon from '@/components/ui/StandardIcon';
import type { NavigationBestPractice } from './types';

interface BestPracticesSectionProps {
  title: string;
  subtitle: string;
  bestPractices: NavigationBestPractice[];
}

export default function BestPracticesSection({
  title,
  subtitle,
  bestPractices,
}: BestPracticesSectionProps) {
  return (
    <section className="border-y border-hairline bg-canvas-soft py-20 dark:border-gray-800 dark:bg-gray-900 md:py-24">
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-12 text-center md:mb-16">
          <h2 className="text-display-xl mb-4 text-ink dark:text-white">
            {title}
          </h2>
          <p className="text-body-lg mx-auto max-w-3xl text-ink-secondary dark:text-gray-300">
            {subtitle}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bestPractices.map((category, index) => (
            <article key={index} className="card-surface p-6">
              <h3 className="mb-4 text-lg font-semibold text-ink dark:text-white">
                {category.category}
              </h3>
              <ul className="space-y-3">
                {category.tips.map((tip, tipIndex) => (
                  <li key={tipIndex} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                      <StandardIcon
                        name="check"
                        size="xs"
                        variant="brand"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="text-sm leading-relaxed text-ink-secondary dark:text-gray-300">
                      {tip}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </StandardContainer>
    </section>
  );
}
