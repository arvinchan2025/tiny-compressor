'use client';

import BeforeAfterSlider from '@/components/workspace/BeforeAfterSlider';

interface WebpBeforeAfterProps {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  beforeLabel: string;
  afterLabel: string;
  dragLabel: string;
}

/**
 * Static before/after proof for the WebP tool page. The files are already
 * compressed and served from /public, so no object URLs or blobs are needed.
 */
export default function WebpBeforeAfter({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  beforeLabel,
  afterLabel,
  dragLabel,
}: WebpBeforeAfterProps) {
  return (
    <BeforeAfterSlider
      originalUrl={beforeSrc}
      resultUrl={afterSrc}
      originalName={beforeAlt}
      resultName={afterAlt}
      labels={{
        before: beforeLabel,
        after: afterLabel,
        drag: dragLabel,
      }}
      originalDims={{ width: 1600, height: 953 }}
      resultDims={{ width: 1600, height: 953 }}
      containerClassName="aspect-[1600/953]"
    />
  );
}
