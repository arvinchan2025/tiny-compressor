import {Locale, supportedLocales} from '@/lib/i18n';
import {buildCanonical, buildHreflangs} from '@/lib/seo/seo-url';
import StandardPageLayout from '@/components/layout/StandardPageLayout';
import HomeClient from '@/components/home/HomeClient';
import {getHomeContent} from '@/components/home/homeContent';
import {Metadata} from "next";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale: Locale = supportedLocales.includes(params.locale as Locale)
    ? (params.locale as Locale)
    : 'en';
  const home = getHomeContent(locale);
  return {
    title: home.seo.title,
    description: home.seo.description,
    openGraph: {
      title: home.seo.title,
      description: home.seo.description,
      type: 'website',
      images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: home.seo.title,
      description: home.seo.description,
      images: ['/og-image.jpg'],
    },
    alternates: {
      canonical: buildCanonical('/', locale),
      languages: buildHreflangs('/'),
    },
  };
}

export default async function Home({params}: { params: { locale: string } }) {
  const {locale} = params;

  // 确保 locale 是有效的 Locale 类型
  const validLocale: Locale = supportedLocales.includes(locale as Locale)
    ? (locale as Locale)
    : 'en';

  // 使用标准页面布局
  return (
    <StandardPageLayout locale={validLocale}>
      <HomeClient locale={validLocale}/>
    </StandardPageLayout>
  );
}