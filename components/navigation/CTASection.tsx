/**
 * CTASection - hub 页底部行动号召
 *
 * 批次 7h：改为 Kraken 紫色实底 + 白色主按钮；目标链接不变，
 * 主/次按钮文案由调用方按 hub 命名空间传入。
 */

import React from 'react';
import StandardContainer from '@/components/ui/StandardContainer';

interface CTASectionProps {
  title: string;
  description: string;
  navigationPath: string;
  homePath: string;
  primaryLabel: string;
  secondaryLabel: string;
}

export default function CTASection({
  title,
  description,
  navigationPath,
  homePath,
  primaryLabel,
  secondaryLabel,
}: CTASectionProps) {
  return (
    <section className="bg-brand py-20 md:py-24">
      <StandardContainer variant="content" size="xl" center>
        <div className="text-center">
          <h2 className="text-display-xl mb-4 text-white">{title}</h2>
          <p className="text-body-lg mx-auto mb-10 max-w-3xl text-white/85">
            {description}
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <a
              href={navigationPath}
              className="inline-flex items-center justify-center rounded-surface bg-white px-6 py-[13px] text-base font-semibold text-ink shadow-card transition-colors duration-200 hover:bg-canvas-soft focus:outline-none focus:ring-2 focus:ring-white/60 focus:ring-offset-2 focus:ring-offset-brand"
            >
              {primaryLabel}
            </a>

            <a
              href={homePath}
              className="inline-flex items-center justify-center rounded-surface border border-white/40 px-6 py-[13px] text-base font-semibold text-white transition-colors duration-200 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/60 focus:ring-offset-2 focus:ring-offset-brand"
            >
              {secondaryLabel}
            </a>
          </div>
        </div>
      </StandardContainer>
    </section>
  );
}
