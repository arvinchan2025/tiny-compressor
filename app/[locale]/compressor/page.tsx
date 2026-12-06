import {Metadata} from 'next';
import {Locale} from '@/lib/i18n';
import {buildCanonical, buildHreflangs} from '@/lib/seo/seo-url';
import React from "react";
import ModernCompressorNavigation from "@/components/compressor/ModernCompressorNavigation";
import {
  createTranslator,
  loadServerTranslations,
} from "@/lib/i18n/ssr-optimization";

interface CompressorPageProps {
  params: {
    locale: Locale;
  };
}

export async function generateMetadata({ params }: CompressorPageProps): Promise<Metadata> {
  const { locale } = params;
  const translations = await loadServerTranslations('common/navigation', locale);
  const translator = createTranslator(translations);
  const {t} = translator
  const pathname = '/compressor'
  return {
    title: t("compressor.seo.title"),
    description: t("compressor.seo.description"),
    keywords: t("compressor.seo.keywords"),
    openGraph: {
      title: t("compressor.seo.title"),
      description: t("compressor.seo.description"),
      type: 'website',
      images: [
        {
          url: '/og-image.jpg',
          width: 1200,
          height: 630,
          alt: 'TinyCompressor - Image Compression Tool',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: t("compressor.seo.title"),
      description: t("compressor.seo.description"),
      images: ['/og-image.jpg'],
    },
    alternates: {
      canonical: buildCanonical(pathname, locale),
      languages: buildHreflangs(pathname),
    },
  };
}

export default async function CompressorPage({ params }: CompressorPageProps) {
  const { locale } = params;

  return (
    <ModernCompressorNavigation locale={locale} />
  );
}