/**
 * CTASection - 行动号召区域组件
 *
 * 性能优化版本：
 * - 延迟渲染，等待翻译加载完成
 * - 简化动画，减少渲染复杂度
 * - 按需加载，提升首屏性能
 *
 * 批次 7b：去掉旧蓝紫渐变，改为 Kraken 紫色实底 + 白色主按钮；
 * 文案与两个目标链接保持不变。
 */

import React from 'react';
import StandardContainer from '@/components/ui/StandardContainer';
import { getLocalizedPath, type Locale } from '@/lib/i18n';
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';

interface CTASectionProps {
  locale: Locale;
  translator: ServerTranslator;
}

export default function CTASection({ locale, translator }: CTASectionProps) {
  const { t } = translator;

  return (
    <section className="bg-brand py-20 md:py-24">
      <StandardContainer variant="content" size="lg" center>
        <div className="text-center">
          <h2 className="text-display-xl mb-4 text-white">{t('cta.title')}</h2>
          <p className="text-body-lg mx-auto mb-10 max-w-3xl text-white/85">
            {t('cta.description')}
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <a
              href={`${getLocalizedPath('/tools', locale)}#compress`}
              className="inline-flex items-center justify-center rounded-surface bg-white px-6 py-[13px] text-base font-semibold text-ink shadow-card transition-colors duration-200 hover:bg-canvas-soft focus:outline-none focus:ring-2 focus:ring-white/60 focus:ring-offset-2 focus:ring-offset-brand"
            >
              {t('cta.buttons.startCompression')}
            </a>

            <a
              href={`${getLocalizedPath('/tools', locale)}#convert`}
              className="inline-flex items-center justify-center rounded-surface border border-white/40 px-6 py-[13px] text-base font-semibold text-white transition-colors duration-200 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/60 focus:ring-offset-2 focus:ring-offset-brand"
            >
              {t('cta.buttons.convertFormats')}
            </a>
          </div>
        </div>
      </StandardContainer>
    </section>
  );
}
