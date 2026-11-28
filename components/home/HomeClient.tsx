import type { Locale } from '@/lib/i18n';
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
import { HOME_FAQ, HOME_SEO } from './homeV2Content';

interface HomeClientProps {
  locale: Locale;
}

export default function HomeClient({ locale }: HomeClientProps) {
  const blocks = [
    organizationStructuredData(),
    websiteStructuredData(),
    webPageStructuredData({
      name: 'TinyCompressor',
      description: HOME_SEO.description,
      path: '/',
      locale,
    }),
    breadcrumbStructuredData([{ name: 'Home', path: '/' }], locale),
    softwareApplicationStructuredData({
      name: 'TinyCompressor',
      description: HOME_SEO.description,
      path: '/',
      locale,
    }),
    faqStructuredData(
      HOME_FAQ.items.map((item) => ({
        question: item.question,
        answer: item.answer,
      }))
    ),
  ];

  return (
    <>
      <StructuredData blocks={blocks} />
      <ModernHomePage locale={locale} />
    </>
  );
}
