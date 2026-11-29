'use client';

import dynamic from 'next/dynamic';

import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { Locale } from '@/lib/i18n';

const VideoCompressor = dynamic(
  () => import('@/components/compressor/VideoCompressor/VideoCompressor'),
  {
    ssr: false,
    loading: () => (
      <div className="card-glass p-12">
        <LoadingSpinner />
      </div>
    ),
  }
);

interface VideoOperationSectionProps {
  locale: Locale;
}

export function VideoOperationSection({
  locale,
}: VideoOperationSectionProps) {
  return (
    <div className="w-full">
      <VideoCompressor locale={locale} />
    </div>
  );
}
