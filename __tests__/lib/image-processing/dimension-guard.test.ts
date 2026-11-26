import {
  MAX_DIMENSION,
  MAX_PIXELS,
  ImageDimensionError,
  checkDimensions,
  isDimensionAllowed,
} from '@/lib/image-processing/dimension-guard';
import { getImageMetadata } from '@/lib/image-processing/image-file';
import { headerFixtures, headerBlob } from './helpers/image-header-fixtures';

/**
 * A3 — Pixel-buffer pre-allocation safety tests (R-15).
 *
 * Required coverage:
 *  1. over-limit image is rejected
 *  2. exact boundary values behave as defined
 *  3. invalid / abnormal dimensions are safely rejected
 *  4. a normal valid image still processes
 *  5. evidence that a rejected image did NOT allocate the full pixel buffer
 *
 * Tests (1)-(3) run against the pure `isDimensionAllowed` / `checkDimensions`
 * gate. Tests (4)-(5) run `getImageMetadata`, which is the intake path where
 * the guard is applied BEFORE the canvas `getImageData` full-buffer allocation.
 *
 * The jest environment is jsdom without the native `canvas` package, so we
 * mock `global.Image` and the canvas 2d context / `getImageData` to (a) control
 * image dimensions and (b) prove whether a full pixel buffer would be allocated.
 */

class ControlledImage {
  static pending: ControlledImage[] = [];
  width = 0;
  height = 0;
  naturalWidth = 0;
  naturalHeight = 0;
  src = '';
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor() {
    ControlledImage.pending.push(this);
  }
}

type InstalledImage = typeof Image & { __flush: () => void };

/** Installs a controllable `global.Image`; call `__flush()` to fire onload/onerror. */
function installImageMock(opts: {
  width: number;
  height: number;
  shouldError?: boolean;
}): InstalledImage {
  const ctor = class extends ControlledImage {
    static __flush(): void {
      for (const img of ControlledImage.pending.splice(0)) {
        img.width = opts.width;
        img.height = opts.height;
        img.naturalWidth = opts.width;
        img.naturalHeight = opts.height;
        if (opts.shouldError) {
          img.onerror?.();
        } else {
          img.onload?.();
        }
      }
    }

    override set src(_: string) {
      // `getImageMetadata` performs an async header read before constructing
      // the Image, so a synchronous `__flush()` may run before the Image
      // exists. Auto-fire `onload` asynchronously when `src` is set instead.
      Promise.resolve().then(() => {
        this.width = opts.width;
        this.height = opts.height;
        this.naturalWidth = opts.width;
        this.naturalHeight = opts.height;
        if (opts.shouldError) {
          this.onerror?.();
        } else {
          this.onload?.();
        }
      });
    }
  } as unknown as InstalledImage;

  global.Image = ctor as unknown as typeof Image;
  return ctor;
}

/** Returns a fake canvas whose 2d context records `getImageData` calls. */
function installCanvasSpy(): { getImageDataCalls: () => number } {
  const calls = { count: 0 };

  const fakeCtx = {
    drawImage: jest.fn(),
    getImageData: jest.fn(() => {
      calls.count += 1;
      return { width: 0, height: 0, data: new Uint8ClampedArray(0) };
    }),
    fillStyle: '',
    fillRect: jest.fn(),
  };

  const canvas = {
    width: 0,
    height: 0,
    getContext: jest.fn(() => fakeCtx),
  } as unknown as HTMLCanvasElement;

  jest.spyOn(document, 'createElement').mockImplementation(((tag: string) => {
    if (tag === 'canvas') return canvas;
    return document.createElement(tag);
  }) as unknown as typeof document.createElement);

  return { getImageDataCalls: () => calls.count };
}

function fileFixture(name = 'img.png', size = 1024): File {
  return new File([new Uint8Array(size)], name, { type: 'image/png' });
}

afterEach(() => {
  jest.restoreAllMocks();
  ControlledImage.pending = [];
});

describe('isDimensionAllowed (pure gate)', () => {
  it('1. rejects an over-limit linear dimension per side', () => {
    expect(isDimensionAllowed(MAX_DIMENSION + 1, 100)).toBe(false);
    expect(isDimensionAllowed(100, MAX_DIMENSION + 1)).toBe(false);
  });

  it('1. rejects an over-limit total pixel count (area) even when each side is within the per-side limit', () => {
    // 16384 * 10 000 = 163 840 000 pixels > MAX_PIXELS (100 000 000),
    // while both sides are <= MAX_DIMENSION (16 384).
    expect(isDimensionAllowed(MAX_DIMENSION, 10000)).toBe(false);
    // 40 000 * 40 000 also far exceeds both the per-side and area limits.
    expect(isDimensionAllowed(40000, 40000)).toBe(false);
  });

  it('2. accepts exact boundary values as defined (inclusive at the limit)', () => {
    // Per-side limit exact, area within limit -> allowed.
    expect(isDimensionAllowed(MAX_DIMENSION, 1000)).toBe(true);
    // Area exactly == MAX_PIXELS -> allowed (rejection uses strict `>`).
    expect(isDimensionAllowed(10000, 10000)).toBe(true);
    // Both sides exactly at MAX_DIMENSION but area exceeds MAX_PIXELS -> rejected.
    expect(isDimensionAllowed(MAX_DIMENSION, MAX_DIMENSION)).toBe(false);
  });

  it('3. safely rejects invalid / abnormal dimensions', () => {
    expect(isDimensionAllowed(0, 100)).toBe(false);
    expect(isDimensionAllowed(100, 0)).toBe(false);
    expect(isDimensionAllowed(-100, 100)).toBe(false);
    expect(isDimensionAllowed(100, -100)).toBe(false);
    expect(isDimensionAllowed(NaN, 100)).toBe(false);
    expect(isDimensionAllowed(100, NaN)).toBe(false);
    expect(isDimensionAllowed(Infinity, 100)).toBe(false);
    expect(isDimensionAllowed(100, Infinity)).toBe(false);
    expect(isDimensionAllowed(-Infinity, 100)).toBe(false);
    expect(isDimensionAllowed(10.5, 100)).toBe(false);
    expect(isDimensionAllowed(100, 10.5)).toBe(false);
    expect(isDimensionAllowed(0, 0)).toBe(false);
  });
});

describe('checkDimensions (throwing gate)', () => {
  it('1. throws for an over-limit image', () => {
    expect(() => checkDimensions(20000, 20000)).toThrow(ImageDimensionError);
    expect(() => checkDimensions(MAX_DIMENSION + 1, 100)).toThrow(
      ImageDimensionError
    );
    expect(() => checkDimensions(MAX_DIMENSION, 10000)).toThrow(
      ImageDimensionError
    );
  });

  it('3. throws for invalid / abnormal dimensions', () => {
    expect(() => checkDimensions(0, 100)).toThrow(ImageDimensionError);
    expect(() => checkDimensions(100, -1)).toThrow(ImageDimensionError);
    expect(() => checkDimensions(NaN, 100)).toThrow(ImageDimensionError);
    expect(() => checkDimensions(Infinity, 100)).toThrow(ImageDimensionError);
  });

  it('2. accepts exact boundary dimensions', () => {
    expect(() => checkDimensions(MAX_DIMENSION, 1000)).not.toThrow();
    expect(() => checkDimensions(10000, 10000)).not.toThrow();
  });

  it('4. accepts a normal valid image', () => {
    expect(() => checkDimensions(1920, 1080)).not.toThrow();
  });
});

describe('getImageMetadata applies the guard at intake (A3 integration)', () => {
  function spyImageCtor(): () => number {
    let calls = 0;
    const Ctor = class {
      width = 0;
      height = 0;
      naturalWidth = 0;
      naturalHeight = 0;
      src = '';
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set srcValue(_: string) {
        // set by img.src assignment
      }
    };
    Object.defineProperty(Ctor.prototype, 'src', {
      set() {
        calls += 1;
        // no-op setter; onload is driven manually by the test via the instance
      },
      get() {
        return '';
      },
      configurable: true,
    });
    global.Image = Ctor as unknown as typeof Image;
    return () => calls;
  }

  it('5. rejects an over-limit metadata-less image BEFORE any decode (Image never constructed)', async () => {
    const imageCalls = spyImageCtor();
    const { getImageDataCalls } = installCanvasSpy();

    const pending = getImageMetadata(headerBlob(headerFixtures.png(MAX_DIMENSION, 10000)) as unknown as File);

    await expect(pending).rejects.toThrow(ImageDimensionError);
    // Pre-decode: the header gate rejected the image; the browser never started
    // an image decode and the canvas `getImageData` full buffer was never
    // allocated.
    expect(imageCalls()).toBe(0);
    expect(getImageDataCalls()).toBe(0);
  });

  it('3. rejects invalid / abnormal dimensions BEFORE any decode', async () => {
    const imageCalls = spyImageCtor();
    const { getImageDataCalls } = installCanvasSpy();

    const pending = getImageMetadata(headerBlob(headerFixtures.png(100, 0)) as unknown as File);
    await expect(pending).rejects.toThrow(ImageDimensionError);
    expect(imageCalls()).toBe(0);
    expect(getImageDataCalls()).toBe(0);
  });

  it('4. a normal valid image still processes and reads its metadata', async () => {
    const image = installImageMock({ width: 800, height: 600 });
    installCanvasSpy();

    const pending = getImageMetadata(headerBlob(headerFixtures.png(800, 600)) as unknown as File);
    image.__flush();

    const meta = await pending;
    expect(meta.width).toBe(800);
    expect(meta.height).toBe(600);
  });
});
