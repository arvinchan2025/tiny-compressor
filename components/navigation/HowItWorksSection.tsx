/**
 * HowItWorksSection - hub 页使用步骤
 *
 * 批次 7h：迁移到 Kraken 卡片与品牌紫步骤编号；步骤顺序与文案不变。
 */

import React from 'react';
import StandardContainer from '@/components/ui/StandardContainer';
import type { NavigationStep } from './types';

interface HowItWorksSectionProps {
  title: string;
  subtitle: string;
  steps: NavigationStep[];
}

export default function HowItWorksSection({
  title,
  subtitle,
  steps,
}: HowItWorksSectionProps) {
  return (
    <section className="bg-canvas py-20 dark:bg-gray-950 md:py-24">
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-12 text-center md:mb-16">
          <h2 className="text-display-xl mb-4 text-ink dark:text-white">
            {title}
          </h2>
          <p className="text-body-lg mx-auto max-w-3xl text-ink-secondary dark:text-gray-300">
            {subtitle}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={index} className="card-surface p-6 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-base font-semibold text-white">
                {step.step}
              </div>
              <h3 className="mb-2 text-lg font-semibold text-ink dark:text-white">
                {step.title}
              </h3>
              <p className="text-body-md text-ink-secondary dark:text-gray-300">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </StandardContainer>
    </section>
  );
}
