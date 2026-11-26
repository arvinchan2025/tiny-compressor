/**
 * ModernHomePage - 重构后的主页组件
 *
 * 组件化架构优势：
 * - 代码模块化，易于维护
 * - 性能优化，LCP优化
 * - 翻译加载优化，渐进式渲染
 * - 避免重复编辑问题
 */

// 'use client';

import React from 'react';
import HeroSection from './HeroSection';
import ToolsSection from './ToolsSection';
import BenefitsSection from './BenefitsSection';
import FAQSection from './FAQSection';
import CTASection from './CTASection';
import {
  createTranslator,
  type Dictionary,
} from '@/lib/i18n/ssr-optimization';
import type { Locale } from '@/lib/i18n';

interface ModernHomePageProps {
  translations: Dictionary;
  locale: Locale;
}

export default function ModernHomePage({translations, locale}: ModernHomePageProps) {
  const translator = createTranslator(translations);

  return (
    <div className="min-h-screen bg-canvas text-ink dark:bg-gray-950 dark:text-gray-100">

        {/* Hero Section - 关键内容优先渲染，不等待翻译 */}
        <HeroSection
          locale={locale}
          // translationLoading={translationLoading}
          translator={translator}
          // getTranslation={getTranslation}
          // getLocalizedUrl={getLocalizedUrl}
        />

        {/* Tools Section - 延迟渲染直到翻译加载完成 */}
        <ToolsSection
          locale={locale}
          translator={translator}
        />


        {/* Benefits Section - 延迟渲染直到翻译加载完成 */}
        <BenefitsSection translator={translator} />

        {/* FAQ Section - 延迟渲染直到翻译加载完成 */}
        <FAQSection translator={translator} />

        {/* CTA Section - 延迟渲染直到翻译加载完成 */}
        <CTASection
          locale={locale}
          translator={translator}
          // getLocalizedUrl={getLocalizedUrl}
        />
      </div>
  );
}
