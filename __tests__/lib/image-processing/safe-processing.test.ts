import {
  readSafeDimensions,
  assertSafeToProcess,
} from '@/lib/image-processing/safe-processing';
import { ImageDimensionError, MAX_DIMENSION } from '@/lib/image-processing/dimension-guard';
import { convertImage as canvasConvertImage } from '@/lib/image-processing/conversion';
import { compressAvif } from '@/lib/image-processing/compressors/avif';
import { headerFixtures, headerBlob } from './helpers/image-header-fixtures';
import type { ImageFile } from '@/lib/image-processing/types';

/**
 * R-15 — Pre-decode safety for metadata-less images (post external-review
 * revision).
 *
 * The safety check now reads dimensions from the image FILE HEADER WITHOUT
 * decoding. These tests prove that a metadata-less over-limit image is
 * rejected BEFORE any decode entry point is reached:
 *  - `global.Image` is never constructed (the browser never starts an image
 *    decode), and
 *  - `global.createImageBitmap` is never called (for the reviewed
 *    `convertImage` and `compressAvif` paths).
 *
 * Asserting these decode-entry spies is strictly stronger than asserting
 * `getImageData` was not called: it proves NO full image decode occurred.
 */

function spyOnDecodeEntries(): { imageCtorCalls: () => number; createImageBitmapCalls: () => number } {
  const state = { img: 0, cib: 0 };
  global.Image = jest.fn(function (this: unknown) {
    state.img += 1;
    const self = this as { src?: string; onload?: () => void; onerror?: () => void };
    Object.defineProperty(self, 'src', {
      set() {},
      get() {
        return '';
      },
      configurable: true,
    });
  }) as unknown as typeof Image;
  global.createImageBitmap = jest.fn(async () => {
    state.cib += 1;
    return { width: 1, height: 1 } as unknown as ImageBitmap;
  }) as unknown as typeof createImageBitmap;
  return {
    imageCtorCalls: () => state.img,
    createImageBitmapCalls: () => state.cib,
  };
}

function makeMetadataLessImageFile(blob: Blob, name = 'img.png'): ImageFile {
  return {
    id: 'f1',
    name,
    size: blob.size,
    type: (blob.type || 'image/png') as ImageFile['type'],
    lastModified: 0,
    data: blob as unknown as File,
    // metadata ABSENT intentionally
  };
}

afterEach(() => {
  jest.restoreAllMocks();
  // @ts-expect-error cleanup globals if mocked
  delete global.createImageBitmap;
  // @ts-expect-error cleanup
  delete global.Image;
});

describe('readSafeDimensions — metadata present path', () => {
  it('validates provided metadata directly (no header read, no decode)', async () => {
    const { imageCtorCalls, createImageBitmapCalls } = spyOnDecodeEntries();
    const meta = await readSafeDimensions(
      headerBlob(headerFixtures.png(100, 100)),
      'img.png',
      { width: 100, height: 100, colorSpace: 'srgb', hasTransparency: false, colorDepth: 8, format: 'image/png', fileSize: 100, colorMode: 'rgb' }
    );
    expect(meta.width).toBe(100);
    expect(imageCtorCalls()).toBe(0);
    expect(createImageBitmapCalls()).toBe(0);
  });

  it('rejects over-limit provided metadata with no decode', async () => {
    const { imageCtorCalls, createImageBitmapCalls } = spyOnDecodeEntries();
    await expect(
      readSafeDimensions(
        headerBlob(headerFixtures.png(100, 100)),
        'img.png',
        { width: MAX_DIMENSION, height: 10000, colorSpace: 'srgb', hasTransparency: false, colorDepth: 8, format: 'image/png', fileSize: 100, colorMode: 'rgb' }
      )
    ).rejects.toThrow(ImageDimensionError);
    expect(imageCtorCalls()).toBe(0);
    expect(createImageBitmapCalls()).toBe(0);
  });
});

describe('readSafeDimensions — metadata-less pre-decode rejection', () => {
  it.each([
    ['png', headerFixtures.png(MAX_DIMENSION, 10000), 'image/png'],
    ['jpeg', headerFixtures.jpeg(MAX_DIMENSION, 10000), 'image/jpeg'],
    ['gif', headerFixtures.gif(20000, 20000), 'image/gif'],
    ['bmp', headerFixtures.bmp(MAX_DIMENSION, 10000), 'image/bmp'],
    ['webp', headerFixtures.webp(16000, 10000), 'image/webp'],
    ['avif', headerFixtures.avif(MAX_DIMENSION, 10000), 'image/avif'],
  ])(
    '%s over-limit metadata-less image is rejected BEFORE any decode starts',
    async (_fmt, header, type) => {
      const { imageCtorCalls, createImageBitmapCalls } = spyOnDecodeEntries();
      const blob = headerBlob(header, type);

      await expect(readSafeDimensions(blob, 'img')).rejects.toThrow(ImageDimensionError);

      // NO image decode entry was reached: proves rejection is pre-decode.
      expect(imageCtorCalls()).toBe(0);
      expect(createImageBitmapCalls()).toBe(0);
    }
  );

  it('invalid/abnormal header metadata-less input is safely rejected pre-decode', async () => {
    const { imageCtorCalls, createImageBitmapCalls } = spyOnDecodeEntries();
    // A PNG with 0 height (invalid) in the header.
    const blob = headerBlob(headerFixtures.png(100, 0));
    await expect(readSafeDimensions(blob, 'img')).rejects.toThrow(ImageDimensionError);
    expect(imageCtorCalls()).toBe(0);
    expect(createImageBitmapCalls()).toBe(0);
  });

  it('normal valid metadata-less input returns parsed metadata pre-decode', async () => {
    const { createImageBitmapCalls } = spyOnDecodeEntries();
    const blob = headerBlob(headerFixtures.png(800, 600));
    const meta = await readSafeDimensions(blob, 'img');
    expect(meta.width).toBe(800);
    expect(meta.height).toBe(600);
    expect(createImageBitmapCalls()).toBe(0);
  });
});

describe('readSafeDimensions — undeterminable header safe-rejects (no decode)', () => {
  it('rejects an unsupported/malformed metadata-less input with NO decode', async () => {
    const { imageCtorCalls, createImageBitmapCalls } = spyOnDecodeEntries();
    const junk = new Uint8Array([0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a]);
    const blob = new Blob([junk as unknown as BlobPart]);
    await expect(readSafeDimensions(blob, 'img')).rejects.toThrow();
    expect(imageCtorCalls()).toBe(0);
    expect(createImageBitmapCalls()).toBe(0);
  });
});

describe('R-15 gap fix — convertImage rejects metadata-less over-limit pre-decode', () => {
  it('does NOT call createImageBitmap or Image for a metadata-less over-limit image', async () => {
    const { imageCtorCalls, createImageBitmapCalls } = spyOnDecodeEntries();
    const img = makeMetadataLessImageFile(headerBlob(headerFixtures.png(MAX_DIMENSION, 10000), 'image/png'));

    await expect(canvasConvertImage(img, 'png', 'jpeg', { quality: 80 })).rejects.toThrow();

    expect(createImageBitmapCalls()).toBe(0);
    expect(imageCtorCalls()).toBe(0);
  });
});

describe('R-15 coverage — compressAvif pre-decode guard', () => {
  it('does NOT call createImageBitmap or Image for a metadata-less over-limit image', async () => {
    const { imageCtorCalls, createImageBitmapCalls } = spyOnDecodeEntries();
    const img = makeMetadataLessImageFile(headerBlob(headerFixtures.png(MAX_DIMENSION, 10000), 'image/png'));

    await expect(compressAvif(img, { format: 'avif', quality: 80, lossless: false })).rejects.toThrow();

    expect(createImageBitmapCalls()).toBe(0);
    expect(imageCtorCalls()).toBe(0);
  });
});
