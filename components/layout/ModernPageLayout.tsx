/**
 * ModernCompressorPage - 现代化压缩器页面组件
 *
 * 这是一个完整的、现代化的压缩器页面组件
 * 支持所有图像格式的压缩，具有统一的现代化设计
 * 使用增强的翻译系统，支持懒加载和多语言
 */

// 'use client';

import React from 'react';
import StandardPageLayout from '@/components/layout/StandardPageLayout';
import StandardContainer from '@/components/ui/StandardContainer';
import {
  CTASection,
  FAQSection,
  HowToSection,
} from "components/sections";
import { getToolHowTo } from "components/sections/howToContent";
import ToolPageHeader from "@/components/tool-page/ToolPageHeader";
import ToolSpecSection from "@/components/tool-page/ToolSpecSection";
import PdfCompressionLimitsSection from "@/components/tool-page/PdfCompressionLimitsSection";
import ToolHydrationGate from "@/components/tool-page/ToolHydrationGate";
import ToolServerFallback from "@/components/tool-page/ToolServerFallback";
import JpegInternalLink from "@/components/seo/JpegInternalLink";
import {
  createTranslator,
  getTranslationArray,
  getTranslationString,
  isFaqTranslationItem,
  loadServerTranslations,
} from "@/lib/i18n/ssr-optimization";
import { getLocalizedPath } from '@/lib/i18n';
import { interpolate } from '@/lib/i18n/interpolate';
import { getToolFallbackMeta } from '@/lib/tool-page/server-fallback';
import {buildCanonical, buildHreflangs, cleanSiteUrl} from "@/lib/seo/seo-url";
import StructuredData from '@/components/seo/StructuredData';
import {
  softwareApplicationStructuredData,
  webPageStructuredData,
  faqStructuredData,
  howToStructuredData,
  breadcrumbStructuredData,
} from '@/lib/seo/structured-data';
import { getToolByPath } from '@/config/tools';
import { getPageRobots } from '@/lib/seo/page-robots';
import {
  getPdfFactText,
  resolvePdfFaqItems,
} from '@/lib/pdf-processing/pdf-facts';

// 懒加载压缩管理器组件 - LCP优化版本

export async function getPageStaticProps(props: any) {
  const {params, category, format, targetFormat, pathname, i18nPath} = props
  const {locale} = params;
  const translations = await loadServerTranslations(i18nPath, locale)
  const {t} = createTranslator(translations)
  const robots = getPageRobots(pathname, locale);
  const tool = getToolByPath(pathname);

  return {
    title: t('seo.title'),
    description: t('seo.description'),
    keywords: t('seo.keywords'),
    openGraph: {
      title: t('seo.title'),
      description: t('seo.description'),
      type: 'website',
      locale: locale,
      images: [
        {
          url: `${cleanSiteUrl()}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: t('seo.title'),
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('seo.title'),
      description: t('seo.description'),
      images: [`${cleanSiteUrl()}/og-image.jpg`],
    },
    ...(robots !== undefined ? { robots } : {}),
    // A noindex page must not also declare a self-canonical (SEO config error).
    ...(robots === undefined
      ? {
          alternates: {
            canonical: buildCanonical(pathname, locale),
            languages: buildHreflangs(pathname, tool?.indexableLocales),
          },
        }
      : {}),
  };
}

export default async function ModernPageLayout(props: any) {
  const {locale, category, format, targetFormat, operation, operationProps, i18nPath, pathname} = props
  // Keep every prop the operation previously received; only exclude the new
  // server-rendered sections so they are not serialized into the client.
  const {sectionsAfterSpecs, ...operationLayoutProps} = props
  const showJpegCrossLink =
    (category === 'compressors' || category === 'converters') &&
    pathname !== '/compressor/compress-jpeg'
  const howTo = getToolHowTo({ category, format, targetFormat, locale });
  const translations = await loadServerTranslations(i18nPath, locale)
  const operationTranslations = await loadServerTranslations('common/operation', locale)
  const translator = createTranslator(translations)
  const Operation = operation
  // 关键内容优先渲染 - 不等待翻译加载
  // 翻译加载状态只影响非关键内容

  const seoTitle = getTranslationString(translations, 'seo.title');
  const heroTitle = getTranslationString(translations, 'hero.title');
  const seoDescription = getTranslationString(translations, 'seo.description');
  const faqs = getTranslationArray(translations, 'faq.items');
  const faqItems =
    faqs
      ?.filter(isFaqTranslationItem)
      .map((item) => ({
        question: item.question,
        answer: item.answer,
      })) ?? [];
  const pdfFactText =
    category === 'compressors' && format === 'pdf'
      ? getPdfFactText(translations)
      : undefined;
  const displayFaqs =
    pdfFactText !== undefined
      ? resolvePdfFaqItems(faqItems, pdfFactText)
      : faqItems;
  const structuredFeatures = getTranslationArray(
    translations,
    'structuredData.features'
  )?.filter((value): value is string => typeof value === 'string');
  const breadcrumbName = heroTitle ?? seoTitle ?? format;
  const breadcrumbs = [
    { name: 'TinyCompressor', path: '/' },
    { name: breadcrumbName, path: pathname ?? `/${format}` },
  ];

  const tool = getToolByPath(pathname ?? `/${category}/${format}`);
  const fallbackTranslations = await loadServerTranslations(
    'common/tool-fallback',
    locale
  );
  const fallbackMeta = getToolFallbackMeta(tool, format);
  const fallbackSummaryTemplate =
    getTranslationString(fallbackTranslations, 'summary') ?? '';
  const fallbackSummary = fallbackSummaryTemplate
    ? interpolate(fallbackSummaryTemplate, {
        formats: fallbackMeta.formats,
        maxSize: fallbackMeta.maxSize,
      })
    : '';
  const fallbackDescription =
    getTranslationString(translations, 'hero.description') ??
    getTranslationString(translations, 'hero.subtitle') ??
    seoDescription ??
    '';
  const fallbackAction = getLocalizedPath(
    pathname ?? `/${category}/${format}`,
    locale
  );
  const fallbackFormLabel =
    getTranslationString(fallbackTranslations, 'formLabel') ?? '';
  const fallbackFileLabel =
    getTranslationString(fallbackTranslations, 'fileLabel') ?? '';
  const fallbackSubmitLabel =
    getTranslationString(fallbackTranslations, 'submit') ?? '';
  const fallbackNote =
    getTranslationString(fallbackTranslations, 'note') ?? '';

  let experimentBadge: string | undefined;
  if (tool && getPageRobots(pathname, locale) !== undefined) {
    const navTranslations = await loadServerTranslations('common/navigation', locale);
    experimentBadge = getTranslationString(
      navTranslations,
      'compressorNavigation.labels.experimental'
    );
  }

  const blocks = [
    webPageStructuredData({
      name: seoTitle ?? format,
      description: seoDescription ?? '',
      path: pathname,
      locale,
    }),
    softwareApplicationStructuredData({
      name: seoTitle ?? format,
      description: seoDescription ?? '',
      path: pathname,
      locale,
      ...(structuredFeatures !== undefined && structuredFeatures.length > 0
        ? { features: structuredFeatures }
        : {}),
    }),
    breadcrumbStructuredData(breadcrumbs, locale),
    howToStructuredData(
      howTo.title,
      howTo.steps,
      buildCanonical(pathname, locale),
    ),
  ];
  if (displayFaqs.length > 0) {
    blocks.push(
      faqStructuredData(
        displayFaqs,
        buildCanonical(pathname, locale),
      ),
    );
  }

  // 渲染主要内容
  return (
    <>
      <StructuredData blocks={blocks} />
      <StandardPageLayout locale={locale}>
        <div className="page-base min-h-screen">
          {/* Hero Section - LCP优化版本 */}
          <ToolPageHeader
            locale={locale}
            category={category}
            format={format}
            targetFormat={targetFormat}
            translator={translator}
            experimentBadge={experimentBadge}
          />

          {/* Compression Operation Section */}
          {Operation ? (
            <StandardContainer
              id="tool"
              variant="content"
              size="xl"
              center
              className="relative z-10 py-8"
            >
              <ToolHydrationGate
                fallback={
                  <ToolServerFallback
                    action={fallbackAction}
                    description={fallbackDescription}
                    summary={fallbackSummary}
                    formLabel={fallbackFormLabel}
                    fileLabel={fallbackFileLabel}
                    submitLabel={fallbackSubmitLabel}
                    note={fallbackNote}
                    {...(fallbackMeta.accept !== undefined
                      ? { accept: fallbackMeta.accept }
                      : {})}
                  />
                }
              >
                <Operation
                  translations={translations}
                  operationTranslations={operationTranslations}
                  {...operationLayoutProps}
                  {...operationProps}
                />
              </ToolHydrationGate>
            </StandardContainer>
          ) : null}

          {/* How-to steps - visible content shared with HowTo JSON-LD */}
          <HowToSection
            category={category}
            format={format}
            targetFormat={targetFormat}
            locale={locale}
          />

          {/* At a glance - visible specs shared with GEO/llms content */}
          <ToolSpecSection
            category={category}
            format={format}
            targetFormat={targetFormat}
            locale={locale}
          />

          {category === 'compressors' && format === 'pdf' ? (
            <PdfCompressionLimitsSection locale={locale} />
          ) : null}

          {sectionsAfterSpecs}

          {showJpegCrossLink ? (
            <JpegInternalLink locale={locale} />
          ) : null}

          {/* FAQ Section - 延迟渲染直到翻译加载完成 */}
          <FAQSection
            translator={translator}
            locale={locale}
            items={displayFaqs}
          />

          {/* Related tools - white hairline cards */}
          <CTASection translator={translator} locale={locale}/>
        </div>
      </StandardPageLayout>
    </>
  );
}