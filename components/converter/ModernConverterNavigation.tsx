/**
 * ModernConverterNavigation - 优化版转换器导航页面
 *
 * 性能优化版本：
 * - LCP优化：关键内容立即渲染，不等待翻译加载
 * - 渐进式加载：非关键内容延迟渲染
 * - 组件化架构：模块化结构，易于维护
 * - 按需加载：减少初始包大小
 */

// 'use client';

import React from 'react';
import {getLocalizedPath, Locale} from '@/lib/i18n';
import StandardPageLayout from '@/components/layout/StandardPageLayout';
// import HowItWorksSection from './HowItWorksSection';
// import BestPracticesSection from './BestPracticesSection';
// import FAQSection from './FAQSection';
// import CTASection from './CTASection';
import {
  createTranslator,
  loadServerTranslations,
  type ServerTranslator,
} from "@/lib/i18n/ssr-optimization";
import { getToolById } from "@/config/tools";
import type {
  NavigationStat,
  NavigationTool,
  NavigationToolLabels,
} from "@/components/navigation/types";
import {
  toBestPractices,
  toFaqs,
  toSteps,
  toTechniques,
} from "@/components/navigation/section-data";
import HeroSection from "@/components/navigation/HeroSection";
import ToolsSection from "@/components/navigation/ToolsSection";
import TechniquesSection from "@/components/navigation/TechniquesSection";
import HowItWorksSection from "@/components/navigation/HowItWorksSection";
import BestPracticesSection from "@/components/navigation/BestPracticesSection";
import FAQSection from "@/components/navigation/FAQSection";
import CTASection from "@/components/navigation/CTASection";

interface ModernConverterNavigationProps {
  locale: Locale;
}

function getConverterTools(
  translator: ServerTranslator,
  locale: Locale
): NavigationTool[] {
  const rawTools = translator.getTranslation('converterNavigation.tools');
  if (!Array.isArray(rawTools)) {
    return [];
  }

  return rawTools.flatMap((entry) => {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      return [];
    }

    const id = typeof entry['id'] === 'string' ? entry['id'] : '';
    const title = typeof entry['title'] === 'string' ? entry['title'] : '';
    if (!id || !title) {
      return [];
    }

    const featureValues = entry['features'];
    const features = Array.isArray(featureValues)
      ? featureValues.filter((item): item is string => typeof item === 'string')
      : [];
    const registryTool = getToolById(`convert-${id}`);
    const buttonText = entry['buttonText'];

    return [
      {
        id,
        title,
        subtitle:
          typeof entry['subtitle'] === 'string' ? entry['subtitle'] : '',
        description:
          typeof entry['description'] === 'string' ? entry['description'] : '',
        icon: typeof entry['icon'] === 'string' ? entry['icon'] : '🔄',
        href: getLocalizedPath(`/converter/convert-${id}`, locale),
        features,
        stats: typeof entry['stats'] === 'string' ? entry['stats'] : '',
        ...(typeof buttonText === 'string' ? { buttonText } : {}),
        popular: entry['popular'] === true,
        indexable: registryTool ? registryTool.indexable : false,
      },
    ];
  });
}

export default async function ModernConverterNavigation({locale}: ModernConverterNavigationProps) {
  const translations = await loadServerTranslations('common/navigation', locale);
  const translator = createTranslator(translations);
  const {t, getTranslation} = translator
  const tools = getConverterTools(translator, locale)
  const heroStats: NavigationStat[] = translator
    .getRecords('converterNavigation.heroStats')
    .map((stat) => ({
      number: stat['number'] ?? '',
      label: stat['label'] ?? '',
    }));
  const toolLabels: NavigationToolLabels = {
    popular: t('converterNavigation.labels.popular'),
    experimental: t('converterNavigation.labels.experimental'),
    keyFeatures: t('converterNavigation.labels.keyFeatures'),
  };
  const techniques = toTechniques(
    translator.getRecords('converterNavigation.conversionTechnologies')
  );
  const steps = toSteps(
    translator.getRecords('converterNavigation.howItWorks')
  );
  const bestPractices = toBestPractices(
    getTranslation('converterNavigation.bestPractices')
  );
  const faqs = toFaqs(translator.getRecords('converterNavigation.faq'));

  return (
    <StandardPageLayout locale={locale}>
      <div className="min-h-screen bg-canvas dark:bg-gray-950">
        {/* Hero Section - 立即渲染，LCP优化 */}
        <HeroSection
          title={t('converter.title')}
          subtitle={t('converterNavigation.sections.hero.subtitle')}
          heroStats={heroStats}
        />

        {/* Tools Section - 延迟渲染，等待翻译加载完成 */}
        <ToolsSection
          title={t('converterNavigation.sections.toolsSection.title')}
          subtitle={t('converterNavigation.sections.toolsSection.subtitle')}
          tools={tools}
          labels={toolLabels}
        />

        {/* Technologies Section - 延迟渲染 */}
        <TechniquesSection
          title={t('converterNavigation.sections.conversionTechnologies.title')}
          subtitle={t('converterNavigation.sections.conversionTechnologies.subtitle')}
          techniques={techniques}
        />

        {/* How It Works Section - 延迟渲染 */}
        <HowItWorksSection
          title={t('converterNavigation.sections.howItWorks.title')}
          subtitle={t('converterNavigation.sections.howItWorks.subtitle')}
          steps={steps}
        />

        {/* Best Practices Section - 延迟渲染 */}
        <BestPracticesSection
          title={t('converterNavigation.sections.bestPractices.title')}
          subtitle={t('converterNavigation.sections.bestPractices.subtitle')}
          bestPractices={bestPractices}
        />

        {/* FAQ Section - 延迟渲染 */}
        <FAQSection
          title={t('converterNavigation.sections.faq.title')}
          subtitle={t('converterNavigation.sections.faq.subtitle')}
          faqs={faqs}
        />

        {/* CTA Section - 延迟渲染 */}
        <CTASection
          title={t('converterNavigation.sections.cta.title')}
          description={t('converterNavigation.sections.cta.description')}
          navigationPath={getLocalizedPath('/converter/convert-png-to-jpg', locale)}
          homePath={getLocalizedPath('/', locale)}
          primaryLabel={t(
            'converterNavigation.sections.cta.buttons.startConversion'
          )}
          secondaryLabel={t(
            'converterNavigation.sections.cta.buttons.backToHome'
          )}
        />
      </div>
    </StandardPageLayout>
  );
}
