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

/** 构建首页结构化数据区块，按语言注入可选的 SoftwareApplication 功能列表 */
export function buildHomeStructuredDataBlocks(
  locale: Locale
): { script: string }[] {
  const content = getHomeContent(locale);
  const rawFeatures = content.structuredData?.features;
  const features =
    rawFeatures !== undefined && rawFeatures.length > 0
      ? [...rawFeatures]
      : undefined;

  return [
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
      ...(features !== undefined ? { features } : {}),
    }),
    faqStructuredData(
      content.faq.items.map((item) => ({
        question: item.question,
        answer: item.answer,
      }))
    ),
  ];
}

export default function HomeClient({ locale }: HomeClientProps) {
  const blocks = buildHomeStructuredDataBlocks(locale);

  return (
    <>
      <StructuredData blocks={blocks} />
      <ModernHomePage locale={locale} />
    </>
  );
}
