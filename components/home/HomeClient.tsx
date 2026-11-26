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
import {loadServerTranslations} from "@/lib/i18n/ssr-optimization";

interface HomeClientProps {
  locale: Locale;
}

export default async function HomeClient({ locale }: HomeClientProps) {
  const translations = await loadServerTranslations('home', locale);
  const faqs = translations?.['faq']?.['items'];
  const blocks = [
    organizationStructuredData(),
    websiteStructuredData(),
    webPageStructuredData({
      name: 'TinyCompressor',
      description: translations?.['hero']?.['description'],
      path: '/',
      locale,
    }),
    breadcrumbStructuredData([{ name: 'Home', path: '/' }], locale),
    softwareApplicationStructuredData({
      name: 'TinyCompressor',
      description: translations?.['hero']?.['description'],
      path: '/',
      locale,
    }),
  ];
  if (Array.isArray(faqs) && faqs.length) {
    blocks.push(
      faqStructuredData(
        faqs
          .filter((item) => item?.question && item?.answer)
          .map((item) => ({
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