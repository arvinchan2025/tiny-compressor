import {SupportedLanguage} from '@/types/i18n';
import {Metadata} from 'next';
import {SUPPORTED_LANGUAGES} from '@/lib/language-config';
import ModernConverterNavigation from '@/components/converter/ModernConverterNavigation';
import {buildCanonical, buildHreflangs} from "@/lib/seo/seo-url";
import {createTranslator, loadServerTranslations} from "@/lib/i18n/ssr-optimization";

interface ConverterPageProps {
  params: {
    locale: string;
  };
}

export async function generateMetadata({params}: ConverterPageProps): Promise<Metadata> {
  const {locale} = params;
  const validLocale: SupportedLanguage = SUPPORTED_LANGUAGES.includes(locale as SupportedLanguage)
    ? (locale as SupportedLanguage)
    : 'en';
  const translations = await loadServerTranslations('common/navigation', validLocale);
  const translator = createTranslator(translations);
  const {t, getTranslation} = translator
  const pathname = '/converter'

  return {
    title: t("converter.seo.title"),
    description: t("converter.seo.description"),
    keywords: t("converter.seo.keywords"),
    openGraph: {
      title: t("converter.seo.title"),
      description: t("converter.seo.description"),
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: t("converter.seo.title"),
      description: t("converter.seo.description"),
    },
    alternates: {
      canonical: buildCanonical(pathname, locale as any),
      languages: buildHreflangs(pathname),
    },
  };
}

export default async function ConverterPage({params}: ConverterPageProps) {
  const {locale} = params;
  const validLocale: SupportedLanguage = SUPPORTED_LANGUAGES.includes(locale as SupportedLanguage)
    ? (locale as SupportedLanguage)
    : 'en';

  return (
    <ModernConverterNavigation
      locale={validLocale}
    />
  );
}