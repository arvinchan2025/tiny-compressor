'use client';

import dynamic from 'next/dynamic';

import LoadingSpinner from '@/components/ui/LoadingSpinner';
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
  operationTranslations?: Dictionary;
}

export function PDFOperationSection({
  operationTranslations,
}: PDFOperationSectionProps) {
  return (
    <div className="w-full">
      <PdfCompressor
        {...(operationTranslations !== undefined
          ? { operationTranslations }
          : {})}
      />
    </div>
  );
}
