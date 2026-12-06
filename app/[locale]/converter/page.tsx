import {Metadata} from 'next';
import ModernConverterNavigation from '@/components/converter/ModernConverterNavigation';
import {buildCanonical, buildHreflangs} from "@/lib/seo/seo-url";
import {
  createTranslator,
  loadServerTranslations,
} from "@/lib/i18n/ssr-optimization";
import type { Locale } from '@/lib/i18n';

interface ConverterPageProps {
  params: {
    locale: Locale;
  };
}

export async function generateMetadata({params}: ConverterPageProps): Promise<Metadata> {
  const {locale} = params;
  const translations = await loadServerTranslations('common/navigation', locale);
  const translator = createTranslator(translations);
  const {t} = translator
  const pathname = '/converter'

  return {
    title: t("converter.seo.title"),
    description: t("converter.seo.description"),
    keywords: t("converter.seo.keywords"),
    openGraph: {
      title: t("converter.seo.title"),
      description: t("converter.seo.description"),
      type: 'website',
      images: [
        {
          url: '/og-image.jpg',
          width: 1200,
          height: 630,
          alt: 'TinyCompressor - Image Conversion Tool',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: t("converter.seo.title"),
      description: t("converter.seo.description"),
      images: ['/og-image.jpg'],
    },
    alternates: {
      canonical: buildCanonical(pathname, locale),
      languages: buildHreflangs(pathname),
    },
  };
}

export default async function ConverterPage({params}: ConverterPageProps) {
  const {locale} = params;

  return (
    <ModernConverterNavigation
      locale={locale}
    />
  );
}