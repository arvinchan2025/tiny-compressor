'use client';

import dynamic from 'next/dynamic';

import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { Locale } from '@/lib/i18n';
import type { Dictionary } from '@/lib/i18n/ssr-optimization';

const PdfCompressor = dynamic(
  () => import('@/components/compressor/PDFCompressor/PdfCompressor'),
  {
    loading: () => (
      <div className="card-glass p-12">
        <LoadingSpinner />
      </div>
    ),
    ssr: false, // PDF compression is a browser-only feature.
  }
);

interface PDFOperationSectionProps {
  locale: Locale;
  operationTranslations?: Dictionary;
}

export function PDFOperationSection({
  locale,
  operationTranslations,
}: PDFOperationSectionProps) {
  return (
    <div className="w-full">
      <PdfCompressor
        locale={locale}
        {...(operationTranslations !== undefined
          ? { operationTranslations }
          : {})}
      />
    </div>
  );
}
