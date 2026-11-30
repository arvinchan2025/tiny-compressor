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
import { getHomeContent } from './homeContent';

interface HomeClientProps {
  locale: Locale;
}

export default function HomeClient({ locale }: HomeClientProps) {
  const content = getHomeContent(locale);
  const blocks = [
    organizationStructuredData(),
    websiteStructuredData(),
    webPageStructuredData({
      name: 'TinyCompressor',
      description: content.seo.description,
      path: '/',
      locale,
    }),
    breadcrumbStructuredData([{ name: 'Home', path: '/' }], locale),
    softwareApplicationStructuredData({
      name: 'TinyCompressor',
      description: content.seo.description,
      path: '/',
      locale,
    }),
    faqStructuredData(
      content.faq.items.map((item) => ({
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
