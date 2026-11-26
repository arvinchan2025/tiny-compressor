/**
 * D1-3 — Uniform resize primitive tests.
 *
 * Covers:
 *  - uniform resize across all supported formats (jpeg/png/webp/avif/gif/bmp)
 *  - BMP honoring `maxDimension` (both the standalone primitive and the BMP
 *    compressor path)
 *  - output-dimension truthfulness (returned dims reflect the actual resize,
 *    and for BMP the encoded header dimensions match)
 *
 * jsdom does not provide a real 2D canvas, so the canvas / decode entry points
 * are mocked. The `@nktkas/bmp` encoder is real, so BMP header dimensions are
 * verified against the actual encoded bytes.
 */

import { encode } from '@nktkas/bmp';
import { resizeImage } from '@/lib/image-processing/resize';
import { scaleRawPixels } from '@/lib/image-processing/resize-utils';
import { compressBmp } from '@/lib/image-processing/compressors/bmp';
import { readHeaderDimensions } from '@/lib/image-processing/dimension-reader';
import type { ImageFile } from '@/lib/image-processing/types';

type FakeCtx = {
  fillStyle: string;
  fillRect: jest.Mock;
  drawImage: jest.Mock;
  putImageData: jest.Mock;
  getImageData: (x: number, y: number, w: number, h: number) => {
    width: number;
    height: number;
    data: Uint8ClampedArray;
  };
};

type FakeCanvas = {
  width: number;
  height: number;
  getContext: (kind: string) => FakeCtx | null;
  toBlob: (cb: (b: Blob | null) => void, type: string, q?: number) => void;
};

/** Install a functional-enough canvas + decode mock for jsdom. */
function installCanvasMock(): { canvases: FakeCanvas[] } {
  installImageDataMock();
  const canvases: FakeCanvas[] = [];

  const realCreateElement = document.createElement.bind(document);
  jest.spyOn(document, 'createElement').mockImplementation(
    (tag: string, options?: ElementCreationOptions) => {
      if (tag === 'canvas') {
        const canvas: FakeCanvas = {
          width: 0,
          height: 0,
          getContext: () => {
            const ctx: FakeCtx = {
              fillStyle: '',
              fillRect: jest.fn(),
              drawImage: jest.fn(),
              putImageData: jest.fn(),
              getImageData: (_x, _y, w, h) => ({
                width: w,
                height: h,
                data: new Uint8ClampedArray(w * h * 4),
              }),
            };
            return ctx;
          },
          toBlob: (cb, type) => {
            cb(new Blob(['fake'], { type }));
          },
        };
        canvases.push(canvas);
        return canvas as unknown as HTMLCanvasElement;
      }
      return realCreateElement(tag, options);
    }
  );

  return { canvases };
}

/** Mock the image decode entry points to a known source size. */
function installDecodeMock(width: number, height: number): void {
  global.createImageBitmap = jest.fn(async () => {
    return { width, height, close: () => {} } as unknown as ImageBitmap;
  }) as unknown as typeof createImageBitmap;
}

/**
 * jsdom does not provide the `ImageData` constructor. `scaleRawPixels` uses it
 * to stage raw pixels onto a canvas, so provide a minimal stand-in.
 */
function installImageDataMock(): void {
  (global as unknown as { ImageData: unknown }).ImageData = class {
    data: Uint8ClampedArray;
    width: number;
    height: number;
    constructor(data: Uint8ClampedArray, width: number, height: number) {
      this.data = data;
      this.width = width;
      this.height = height;
    }
  };
}

function makeImageFile(
  blob: Blob,
  name: string,
  width: number,
  height: number
): ImageFile {
  return {
    id: 'f1',
    name,
    size: blob.size,
    type: (blob.type || 'image/png') as ImageFile['type'],
    lastModified: 0,
    data: blob as unknown as File,
    metadata: {
      width,
      height,
      colorSpace: 'srgb',
      hasTransparency: false,
      colorDepth: 8,
      format: name.split('.').pop() || 'png',
      fileSize: blob.size,
      colorMode: 'rgb',
    },
  };
}

function makeBmpFile(width: number, height: number): File {
  const raw = {
    width,
    height,
    channels: 3 as const,
    data: new Uint8Array(width * height * 3),
  };
  const bytes = encode(raw);
  return new File([bytes as unknown as BlobPart], 'test.bmp', {
    type: 'image/bmp',
  });
}

async function bmpHeaderDims(blob: Blob): Promise<{ width: number; height: number } | null> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const dims = readHeaderDimensions(bytes);
  if (!dims) return null;
  return { width: dims.width, height: dims.height };
}

afterEach(() => {
  jest.restoreAllMocks();
  // @ts-expect-error cleanup globals if mocked
  delete global.createImageBitmap;
});

describe('resizeImage — uniform resize across formats', () => {
  const formats: Array<{ format: 'jpeg' | 'png' | 'webp' | 'avif' | 'gif' | 'bmp'; mime: string; ext: string }> = [
    { format: 'jpeg', mime: 'image/jpeg', ext: 'jpg' },
    { format: 'png', mime: 'image/png', ext: 'png' },
    { format: 'webp', mime: 'image/webp', ext: 'webp' },
    { format: 'avif', mime: 'image/avif', ext: 'avif' },
    { format: 'gif', mime: 'image/gif', ext: 'gif' },
    { format: 'bmp', mime: 'image/bmp', ext: 'bmp' },
  ];

  it.each(formats)(
    'resizes a 2000x1000 image to maxDimension 1000 for $format',
    async ({ format, mime, ext }) => {
      installCanvasMock();
      installDecodeMock(2000, 1000);
      const input = makeImageFile(
        new Blob(['x'], { type: mime }),
        `input.${ext}`,
        2000,
        1000
      );

      const result = await resizeImage(input, { maxDimension: 1000, format });

      expect(result.format).toBe(format);
      expect(result.width).toBe(1000);
      expect(result.height).toBe(500);
      expect(result.originalWidth).toBe(2000);
      expect(result.originalHeight).toBe(1000);
      expect(result.file.type).toBe(mime);
      expect(result.file.name).toBe(`input.${ext}`);
    }
  );

  it('defaults the output format to the input format when not provided', async () => {
    installCanvasMock();
    installDecodeMock(800, 600);
    const input = makeImageFile(
      new Blob(['x'], { type: 'image/png' }),
      'photo.png',
      800,
      600
    );

    const result = await resizeImage(input, { maxDimension: 400 });

    expect(result.format).toBe('png');
    expect(result.file.type).toBe('image/png');
    expect(result.width).toBe(400);
    expect(result.height).toBe(300);
  });
});

describe('resizeImage — dimension truthfulness', () => {
  it('keeps dimensions unchanged when the longest edge is already within the limit', async () => {
    installCanvasMock();
    installDecodeMock(800, 600);
    const input = makeImageFile(
      new Blob(['x'], { type: 'image/png' }),
      'photo.png',
      800,
      600
    );

    const result = await resizeImage(input, { maxDimension: 4096 });

    expect(result.width).toBe(800);
    expect(result.height).toBe(600);
  });

  it('reports truthful dimensions that reflect the actual resize', async () => {
    installCanvasMock();
    installDecodeMock(4000, 3000);
    const input = makeImageFile(
      new Blob(['x'], { type: 'image/jpeg' }),
      'photo.jpg',
      4000,
      3000
    );

    const result = await resizeImage(input, { maxDimension: 2000 });

    // Longest edge (4000) -> 2000, so height scales by 0.5 -> 1500.
    expect(result.width).toBe(2000);
    expect(result.height).toBe(1500);
    expect(result.width).not.toBe(result.originalWidth);
    expect(result.height).not.toBe(result.originalHeight);
  });
});

describe('resizeImage — BMP honors maxDimension with truthful encoded dims', () => {
  it('produces a BMP whose encoded header dimensions match the target', async () => {
    installCanvasMock();
    installDecodeMock(2000, 1000);
    const input = makeImageFile(
      new Blob(['x'], { type: 'image/bmp' }),
      'input.bmp',
      2000,
      1000
    );

    const result = await resizeImage(input, { maxDimension: 1000, format: 'bmp' });

    expect(result.format).toBe('bmp');
    expect(result.width).toBe(1000);
    expect(result.height).toBe(500);

    const dims = await bmpHeaderDims(result.file);
    expect(dims).toEqual({ width: 1000, height: 500 });
  });
});

describe('compressBmp — BMP compressor honors maxDimension', () => {
  it('resizes a BMP input to the target max dimension', async () => {
    installCanvasMock();
    const bmpFile = makeBmpFile(2000, 1000);
    const input = makeImageFile(bmpFile, 'test.bmp', 2000, 1000);

    const result = await compressBmp(input, {
      format: 'bmp',
      maxDimension: 1000,
    });

    const dims = await bmpHeaderDims(result.compressedFile.data);
    expect(dims).toEqual({ width: 1000, height: 500 });
  });

  it('keeps original dimensions when maxDimension is not set', async () => {
    installCanvasMock();
    const bmpFile = makeBmpFile(2000, 1000);
    const input = makeImageFile(bmpFile, 'test.bmp', 2000, 1000);

    const result = await compressBmp(input, { format: 'bmp' });

    const dims = await bmpHeaderDims(result.compressedFile.data);
    expect(dims).toEqual({ width: 2000, height: 1000 });
  });
});

describe('scaleRawPixels — raw pixel scaling helper', () => {
  it('returns the original buffer when target matches source', () => {
    installCanvasMock();
    const raw = {
      width: 100,
      height: 50,
      channels: 3 as const,
      data: new Uint8Array(100 * 50 * 3),
    };
    const out = scaleRawPixels(raw, 100, 50);
    expect(out).toBe(raw);
  });

  it('scales to the target dimensions as RGBA', () => {
    installCanvasMock();
    const raw = {
      width: 200,
      height: 100,
      channels: 3 as const,
      data: new Uint8Array(200 * 100 * 3),
    };
    const out = scaleRawPixels(raw, 100, 50);
    expect(out.width).toBe(100);
    expect(out.height).toBe(50);
    expect(out.channels).toBe(4);
    expect(out.data.length).toBe(100 * 50 * 4);
  });
});
