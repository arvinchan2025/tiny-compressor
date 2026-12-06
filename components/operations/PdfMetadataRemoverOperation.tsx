'use client';

import dynamic from 'next/dynamic';

import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { Locale } from '@/lib/i18n';
import type { Dictionary } from '@/lib/i18n/ssr-optimization';

const PdfMetadataRemover = dynamic(
  () => import('@/components/compressor/PDFMetadataRemover/PdfMetadataRemover'),
  {
    loading: () => (
      <div className="card-glass p-12">
        <LoadingSpinner />
      </div>
    ),
    ssr: false, // PDF parsing and rewriting are browser-only features.
  }
);

interface PdfMetadataRemoverOperationProps {
  locale: Locale;
  translations?: Dictionary;
}

export function PdfMetadataRemoverOperation({
  locale,
  translations,
}: PdfMetadataRemoverOperationProps) {
  return (
    <div className="w-full">
      <PdfMetadataRemover
        locale={locale}
        {...(translations !== undefined ? { translations } : {})}
      />
    </div>
  );
}
