/**
 * TechniquesSection - hub 页压缩/转换技术展示
 *
 * 批次 7h：迁移到 Kraken 卡片与 SVG 图标；标题与条目文案不变。
 */

import React from 'react';
import StandardContainer from '@/components/ui/StandardContainer';
import StandardIcon from '@/components/ui/StandardIcon';
import { resolveIconName } from '@/components/ui/icon-from-emoji';
import type { NavigationTechnique } from './types';

interface TechniquesSectionProps {
  title: string;
  subtitle: string;
  techniques: NavigationTechnique[];
}

export default function TechniquesSection({
  title,
  subtitle,
  techniques,
}: TechniquesSectionProps) {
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
          {techniques.map((technique, index) => {
            const iconName = resolveIconName(technique.icon);
            return (
              <article key={index} className="card-surface p-6">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-surface border border-hairline bg-canvas text-2xl text-brand dark:border-gray-700 dark:bg-gray-800">
                  {iconName ? (
                    <StandardIcon
                      name={iconName}
                      size="lg"
                      variant="brand"
                      aria-hidden="true"
                    />
                  ) : (
                    <span>{technique.icon}</span>
                  )}
                </div>
                <h3 className="mb-2 text-lg font-semibold text-ink dark:text-white">
                  {technique.title}
                </h3>
                <p className="text-body-md text-ink-secondary dark:text-gray-300">
                  {technique.description}
                </p>
              </article>
            );
          })}
        </div>
      </StandardContainer>
    </section>
  );
}
