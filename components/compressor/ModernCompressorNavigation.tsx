/**
 * ModernCompressorNavigation - 优化版压缩器导航页面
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
  getTranslationString,
  loadServerTranslations,
  type ServerTranslator,
} from "@/lib/i18n/ssr-optimization";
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
import {getFunctionalPagePath} from "@/lib/i18n/path-utils";

function getCompressorTools(
  translator: ServerTranslator,
  locale: Locale,
  resizeLabel: string
): NavigationTool[] {
  const {t, getTranslation} = translator
  const featureList = (key: string, fallback: string[] = []): string[] => {
    const value = getTranslation(key);
    if (!Array.isArray(value)) {
      return fallback;
    }
    const features = value.filter(
      (item): item is string => typeof item === 'string'
    );
    return features.length > 0 ? features : fallback;
  };
  return [
    {
      id: 'resize',
      title: resizeLabel,
      subtitle:
        t('compressorNavigation.tools.resize.subtitle') ===
        'compressorNavigation.tools.resize.subtitle'
          ? 'Resize images to a maximum dimension'
          : t('compressorNavigation.tools.resize.subtitle'),
      description:
        t('compressorNavigation.tools.resize.description') ===
        'compressorNavigation.tools.resize.description'
          ? 'Set a maximum dimension for the longest edge while preserving aspect ratio.'
          : t('compressorNavigation.tools.resize.description'),
      icon: '📐',
      href: getFunctionalPagePath('compressor', 'resize', locale),
      features: featureList('compressorNavigation.tools.resize.features', [
        'Longest-edge resize',
        'Aspect ratio preserved',
        'Browser-local',
      ]),
      stats:
        t('compressorNavigation.tools.resize.stats') ===
        'compressorNavigation.tools.resize.stats'
          ? 'Free · Fast · Private'
          : t('compressorNavigation.tools.resize.stats'),
      buttonText:
        t('compressorNavigation.tools.resize.buttonText') ===
        'compressorNavigation.tools.resize.buttonText'
          ? 'Resize Now'
          : t('compressorNavigation.tools.resize.buttonText'),
      popular: false,
      indexable: true
    },
    {
      id: 'png',
      title: t('compressor.tools.png.name'),
      subtitle: t('compressorNavigation.tools.png.subtitle'),
      description: t('compressorNavigation.tools.png.description'),
      icon: '🖼️',
      href: getFunctionalPagePath('compressor', 'compress-png', locale),
      features: featureList('compressorNavigation.tools.png.features'),
      stats: t('compressorNavigation.tools.png.stats'),
      buttonText: t('compressorNavigation.tools.png.buttonText'),
      popular: true,
      indexable: true
    },
    {
      id: 'jpeg',
      title: t('compressor.tools.jpeg.name'),
      subtitle: t('compressorNavigation.tools.jpeg.subtitle'),
      description: t('compressorNavigation.tools.jpeg.description'),
      icon: '📷',
      href: getFunctionalPagePath('compressor', 'compress-jpeg', locale),
      features: featureList('compressorNavigation.tools.jpeg.features'),
      stats: t('compressorNavigation.tools.jpeg.stats'),
      buttonText: t('compressorNavigation.tools.jpeg.buttonText'),
      popular: false,
      indexable: true
    },
    {
      id: 'webp',
      title: t('compressor.tools.webp.name'),
      subtitle: t('compressorNavigation.tools.webp.subtitle'),
      description: t('compressorNavigation.tools.webp.description'),
      icon: '🌐',
      href: getFunctionalPagePath('compressor', 'compress-webp', locale),
      features: featureList('compressorNavigation.tools.webp.features'),
      stats: t('compressorNavigation.tools.webp.stats'),
      buttonText: t('compressorNavigation.tools.webp.buttonText'),
      popular: false,
      indexable: true
    },
    {
      id: 'avif',
      title: t('compressor.tools.avif.name'),
      subtitle: t('compressorNavigation.tools.avif.subtitle'),
      description: t('compressorNavigation.tools.avif.description'),
      icon: '🚀',
      href: getFunctionalPagePath('compressor', 'compress-avif', locale),
      features: featureList('compressorNavigation.tools.avif.features', ['AVIF compression', 'Next-gen format', 'Ultra efficient']),
      stats: t('compressorNavigation.tools.avif.stats'),
      buttonText: t('compressorNavigation.tools.avif.buttonText'),
      popular: false,
      indexable: true
    },
    {
      id: 'gif',
      title: t('compressor.tools.gif.name'),
      subtitle: t('compressorNavigation.tools.gif.subtitle'),
      description: t('compressorNavigation.tools.gif.description'),
      icon: '🎬',
      href: getFunctionalPagePath('compressor', 'compress-gif', locale),
      features: featureList('compressorNavigation.tools.gif.features'),
      stats: t('compressorNavigation.tools.gif.stats'),
      buttonText: t('compressorNavigation.tools.gif.buttonText'),
      popular: false,
      indexable: false
    },
    {
      id: 'bmp',
      title: t('compressor.tools.bmp.name'),
      subtitle: t('compressorNavigation.tools.bmp.subtitle'),
      description: t('compressorNavigation.tools.bmp.description'),
      icon: '🖼️',
      href: getFunctionalPagePath('compressor', 'compress-bmp', locale),
      features: featureList('compressorNavigation.tools.bmp.features'),
      stats: t('compressorNavigation.tools.bmp.stats'),
      buttonText: t('compressorNavigation.tools.bmp.buttonText'),
      popular: false,
      indexable: false
    },
    {
      id: 'pdf',
      title: t('compressor.tools.pdf.name'),
      subtitle: t('compressorNavigation.tools.pdf.subtitle'),
      description: t('compressorNavigation.tools.pdf.description'),
      icon: '📄',
      href: getFunctionalPagePath('compressor', 'compress-pdf', locale),
      features: featureList('compressorNavigation.tools.pdf.features'),
      stats: t('compressorNavigation.tools.pdf.stats'),
      buttonText: t('compressorNavigation.tools.pdf.buttonText'),
      popular: false,
      indexable: true
    },
    {
      id: 'video',
      title: t('compressor.tools.video.name'),
      subtitle: t('compressorNavigation.tools.video.subtitle'),
      description: t('compressorNavigation.tools.video.description'),
      icon: '🎥',
      href: getFunctionalPagePath('compressor', 'compress-video', locale),
      features: featureList('compressorNavigation.tools.video.features'),
      stats: t('compressorNavigation.tools.video.stats'),
      buttonText: t('compressorNavigation.tools.video.buttonText'),
      popular: false,
      indexable: true
    }
  ];
}

interface ModernCompressorNavigationProps {
  locale: Locale;
}

export default async function ModernCompressorNavigation({locale}: ModernCompressorNavigationProps) {
  const translations = await loadServerTranslations('common/navigation', locale);
  const translator = createTranslator(translations);
  const {t, getTranslation} = translator
  // The Resize tool has its own i18n module (`resize`); use its hero title as
  // the navigation card label since `common/navigation` has no resize entry.
  const resizeTranslations = await loadServerTranslations('resize', locale);
  const resizeLabel =
    getTranslationString(resizeTranslations, 'hero.title') ??
    getTranslationString(resizeTranslations, 'seo.title') ??
    'Image Resizer';
  const tools = getCompressorTools(translator, locale, resizeLabel)
  const heroStats: NavigationStat[] = translator
    .getRecords('compressorNavigation.heroStats')
    .map((stat) => ({
      number: stat['number'] ?? '',
      label: stat['label'] ?? '',
    }));
  const toolLabels: NavigationToolLabels = {
    popular: t('compressorNavigation.labels.popular'),
    experimental: t('compressorNavigation.labels.experimental'),
    keyFeatures: t('compressorNavigation.labels.keyFeatures'),
  };
  const techniques = toTechniques(
    translator.getRecords('compressorNavigation.compressionTechniques')
  );
  const steps = toSteps(
    translator.getRecords('compressorNavigation.howItWorks')
  );
  const bestPractices = toBestPractices(
    getTranslation('compressorNavigation.bestPractices')
  );
  const faqs = toFaqs(translator.getRecords('compressorNavigation.faq'));

  return (
    <StandardPageLayout locale={locale}>
      <div className="min-h-screen bg-canvas dark:bg-gray-950">
        <HeroSection
          title={t('compressor.title')}
          subtitle={t('compressorNavigation.sections.hero.subtitle')}
          heroStats={heroStats}
        />

        {/* Tools Section - 延迟渲染，等待翻译加载完成 */}
        <ToolsSection
          title={t('compressorNavigation.toolsSection.title')}
          subtitle={t('compressorNavigation.toolsSection.subtitle')}
          tools={tools}
          labels={toolLabels}
        />

        {/* Technologies Section - 延迟渲染 */}
        <TechniquesSection
          title={t('compressorNavigation.sections.compressionTechniques.title')}
          subtitle={t('compressorNavigation.sections.compressionTechniques.subtitle')}
          techniques={techniques}
        />

        {/* How It Works Section - 延迟渲染 */}
        <HowItWorksSection
          title={t('compressorNavigation.sections.howItWorks.title')}
          subtitle={t('compressorNavigation.sections.howItWorks.subtitle')}
          steps={steps}
        />

        {/* Best Practices Section - 延迟渲染 */}
        <BestPracticesSection
          title={t('compressorNavigation.sections.bestPractices.title')}
          subtitle={t('compressorNavigation.sections.bestPractices.subtitle')}
          bestPractices={bestPractices}
        />

        {/* FAQ Section - 延迟渲染 */}
        <FAQSection
          title={t('compressorNavigation.sections.faq.title')}
          subtitle={t('compressorNavigation.sections.faq.subtitle')}
          faqs={faqs}
        />

        {/* CTA Section - 延迟渲染 */}
        <CTASection
          title={t('compressorNavigation.sections.cta.title')}
          description={t('compressorNavigation.sections.cta.description')}
          navigationPath={getLocalizedPath('/compressor/compress-png', locale)}
          homePath={getLocalizedPath('/', locale)}
          primaryLabel={t(
            'compressorNavigation.sections.cta.buttons.startCompression'
          )}
          secondaryLabel={t(
            'compressorNavigation.sections.cta.buttons.backToHome'
          )}
        />
      </div>
    </StandardPageLayout>
  );
}
