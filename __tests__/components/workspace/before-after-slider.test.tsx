/**
 * BeforeAfterSlider tests (TASK-8 Phase B, F3).
 *
 * The different-dimensions guard must be independent of caller-provided
 * `resultDims`: when both dims are known and differ by more than 1px in
 * either dimension, the neutral note renders instead of the slider. The
 * on-demand result dimension decode (browser `Image`) is intentionally not
 * exercised here — jsdom never fires `onload`, so the decode path is skipped
 * and the slider renders normally when dims are unknown.
 */

import { render, screen } from '@testing-library/react';

import BeforeAfterSlider from '@/components/workspace/BeforeAfterSlider';

const t = (key: string): string => key;

const resultBlob = (): Blob => new Blob(['x'], { type: 'image/png' });

describe('BeforeAfterSlider', () => {
  it('renders the different-dimensions note when dims differ by more than 1px', () => {
    render(
      <BeforeAfterSlider
        originalUrl="mock-original"
        resultBlob={resultBlob()}
        originalName="a.png"
        resultName="b.png"
        t={t}
        originalDims={{ width: 100, height: 100 }}
        resultDims={{ width: 200, height: 100 }}
      />
    );
    expect(screen.getByText('Different dimensions')).toBeInTheDocument();
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
  });

  it('renders the slider when dims are equal', () => {
    render(
      <BeforeAfterSlider
        originalUrl="mock-original"
        resultBlob={resultBlob()}
        originalName="a.png"
        resultName="b.png"
        t={t}
        originalDims={{ width: 100, height: 100 }}
        resultDims={{ width: 100, height: 100 }}
      />
    );
    expect(screen.getByRole('slider')).toBeInTheDocument();
    expect(screen.queryByText('Different dimensions')).not.toBeInTheDocument();
  });

  it('renders the slider when dims are unknown', () => {
    render(
      <BeforeAfterSlider
        originalUrl="mock-original"
        resultBlob={resultBlob()}
        originalName="a.png"
        resultName="b.png"
        t={t}
      />
    );
    expect(screen.getByRole('slider')).toBeInTheDocument();
    expect(screen.queryByText('Different dimensions')).not.toBeInTheDocument();
  });
});
