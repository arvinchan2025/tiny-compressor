// 'use client';

import React from 'react';
import { Locale } from '@/lib/i18n';
import ModernHomePage from './ModernHomePage';
import StructuredData from '@/components/seo/StructuredData';
import {
  organizationStructuredData,
  websiteStructuredData,
  softwareApplicationStructuredData,
  webPageStructuredData,
  faqStructuredData,
  breadcrumbStructuredData,
} from '@/lib/seo/structured-data';
import {
  getTranslationArray,
  getTranslationString,
  isFaqTranslationItem,
  loadServerTranslations,
} from "@/lib/i18n/ssr-optimization";

interface HomeClientProps {
  locale: Locale;
}

export default async function HomeClient({ locale }: HomeClientProps) {
  const translations = await loadServerTranslations('home', locale);
  const faqs = getTranslationArray(translations, 'faq.items');
  const blocks = [
    organizationStructuredData(),
    websiteStructuredData(),
    webPageStructuredData({
      name: 'TinyCompressor',
      description: getTranslationString(translations, 'hero.description') ?? '',
      path: '/',
      locale,
    }),
    breadcrumbStructuredData([{ name: 'Home', path: '/' }], locale),
    softwareApplicationStructuredData({
      name: 'TinyCompressor',
      description: getTranslationString(translations, 'hero.description') ?? '',
      path: '/',
      locale,
    }),
  ];
  if (faqs !== undefined && faqs.length > 0) {
    blocks.push(
      faqStructuredData(
        faqs.filter(isFaqTranslationItem).map((item) => ({
          question: item.question,
          answer: item.answer,
        })),
      ),
    );
  }
  return (
    <>
      <StructuredData blocks={blocks} />
      <ModernHomePage
        translations={translations}
        locale={locale}
      />
    </>
  );
}