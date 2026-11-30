import type { Metadata } from 'next';

import LegalPage from '@/components/legal/LegalPage';
import StandardPageLayout from '@/components/layout/StandardPageLayout';
import { supportedLocales, type Locale } from '@/lib/i18n';
import { TERMS_DOCUMENT } from '@/lib/legal/terms';

export const metadata: Metadata = {
  title: 'Terms of Service - TinyCompressor',
  description:
    'The terms that govern use of TinyCompressor and its browser-based image, PDF, and video tools.',
  robots: {
    index: false,
    follow: false,
  },
};

interface TermsPageProps {
  params: {
    locale: string;
  };
}

function resolveLocale(locale: string): Locale {
  return supportedLocales.includes(locale as Locale)
    ? (locale as Locale)
    : 'en';
}

export default function TermsPage({ params }: TermsPageProps) {
  const locale = resolveLocale(params.locale);

  return (
    <StandardPageLayout locale={locale}>
      <LegalPage locale={locale} document={TERMS_DOCUMENT} />
    </StandardPageLayout>
  );
}
