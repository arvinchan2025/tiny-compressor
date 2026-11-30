'use client';

import BeforeAfterSlider from '@/components/workspace/BeforeAfterSlider';

interface ToolBeforeAfterProps {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  beforeLabel: string;
  afterLabel: string;
  dragLabel: string;
  width: number;
  height: number;
}

/**
 * Static before/after proof for a tool page. The files are already processed
 * and served from /public, so no object URLs or blobs are needed.
 */
export default function ToolBeforeAfter({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  beforeLabel,
  afterLabel,
  dragLabel,
  width,
  height,
}: ToolBeforeAfterProps) {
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
      originalDims={{ width, height }}
      resultDims={{ width, height }}
      containerClassName=""
      containerStyle={{ aspectRatio: `${width} / ${height}` }}
    />
  );
}
