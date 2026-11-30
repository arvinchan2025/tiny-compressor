import type { Metadata } from 'next';

import LegalPage from '@/components/legal/LegalPage';
import StandardPageLayout from '@/components/layout/StandardPageLayout';
import { supportedLocales, type Locale } from '@/lib/i18n';
import { PRIVACY_DOCUMENT } from '@/lib/legal/privacy';

export const metadata: Metadata = {
  title: 'Privacy Policy - TinyCompressor',
  description:
    'How TinyCompressor handles files, cookies, analytics, and advertising on its browser-based image, PDF, and video tools.',
  robots: {
    index: false,
    follow: false,
  },
};

interface PrivacyPageProps {
  params: {
    locale: string;
  };
}

function resolveLocale(locale: string): Locale {
  return supportedLocales.includes(locale as Locale)
    ? (locale as Locale)
    : 'en';
}

export default function PrivacyPage({ params }: PrivacyPageProps) {
  const locale = resolveLocale(params.locale);

  return (
    <StandardPageLayout locale={locale}>
      <LegalPage locale={locale} document={PRIVACY_DOCUMENT} />
    </StandardPageLayout>
  );
}
