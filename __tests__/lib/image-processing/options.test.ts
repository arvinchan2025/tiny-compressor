import { applyMaxDimension, normalizeCompressionOptions } from '@/lib/image-processing/options';
import { nextTargetQuality } from '@/lib/image-processing/compress-image';

describe('applyMaxDimension (pure resize helper)', () => {
  it('returns original dimensions when maxDimension is undefined', () => {
    expect(applyMaxDimension(4000, 3000, undefined)).toEqual({ width: 4000, height: 3000 });
  });

  it('returns original dimensions when already within the limit', () => {
    expect(applyMaxDimension(800, 600, 4096)).toEqual({ width: 800, height: 600 });
  });

  it('scales down proportionally when the long edge exceeds the limit', () => {
    const result = applyMaxDimension(8000, 4000, 2000);
    expect(result.width).toBe(2000);
    expect(result.height).toBe(1000);
  });

  it('guards against invalid inputs', () => {
    expect(applyMaxDimension(0, 500, 1000)).toEqual({ width: 0, height: 500 });
    expect(applyMaxDimension(500, 500, -1)).toEqual({ width: 500, height: 500 });
    expect(applyMaxDimension(500, 500, NaN)).toEqual({ width: 500, height: 500 });
  });

  it('never produces zero dimensions when downscaling', () => {
    const result = applyMaxDimension(100, 50, 2);
    expect(result.width).toBeGreaterThan(0);
    expect(result.height).toBeGreaterThan(0);
  });
});

describe('nextTargetQuality (target-size iteration helper)', () => {
  it('returns 0 when already at or under target size', () => {
    expect(nextTargetQuality(80, 100, 1000)).toBe(0);
    expect(nextTargetQuality(80, 999, 1000)).toBe(0);
  });

  it('returns 0 when quality is already at the floor', () => {
    expect(nextTargetQuality(10, 1000, 100)).toBe(0);
  });

  it('returns 0 for invalid target size', () => {
    expect(nextTargetQuality(80, 1000, 0)).toBe(0);
  });

  it('reduces quality monotonically below the current value', () => {
    const next = nextTargetQuality(80, 2000, 1000);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThan(80);
  });

  it('clamps to a minimum of 10', () => {
    // Very large ratio should hit the 10 floor (also bounded by current-5)
    const next = nextTargetQuality(80, 10000, 100);
    expect(next).toBeGreaterThanOrEqual(10);
    expect(next).toBeLessThan(80);
  });
});

describe('normalizeCompressionOptions (format defaults)', () => {
  it('returns format-specific quality defaults', () => {
    expect(normalizeCompressionOptions({ format: 'jpeg' }).quality).toBe(85);
    expect(normalizeCompressionOptions({ format: 'png' }).lossless).toBe(true);
    expect(normalizeCompressionOptions({ format: 'avif' }).speed).toBe(6);
  });

  it('honors explicitly provided quality', () => {
    expect(normalizeCompressionOptions({ format: 'jpeg', quality: 50 }).quality).toBe(50);
  });

  it('preserves an explicit preview flag and leaves it absent by default', () => {
    expect(
      normalizeCompressionOptions({ format: 'jpeg', preview: false }).preview
    ).toBe(false);
    expect(normalizeCompressionOptions({ format: 'jpeg' }).preview).toBeUndefined();
  });
});
