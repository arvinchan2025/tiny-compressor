/**
 * Workspace processors tests (Phase B).
 *
 * Verifies the injected `processFile` factories translate a
 * `PendingFileProcess` into the typed image-processing calls and normalize
 * the output shape. The image-processing library is mocked, so no real
 * decoding happens.
 */

import {
  createCompressProcessFile,
  createConvertProcessFile,
  createResizeProcessFile,
} from '@/components/workspace/processors';
import type { PendingFileProcess } from '@/lib/image-processing/workspace/batch';
import { compressImage } from '@/lib/image-processing/compress-image';
import { convertImage } from '@/lib/image-processing/convert-image';
import { resizeImage } from '@/lib/image-processing/resize';

// processors.ts imports these from the direct submodules, so mock those paths.
jest.mock('@/lib/image-processing/compress-image', () => ({
  compressImage: jest.fn(),
}));
jest.mock('@/lib/image-processing/convert-image', () => ({
  convertImage: jest.fn(),
}));
jest.mock('@/lib/image-processing/resize', () => ({
  resizeImage: jest.fn(),
}));

const mockedCompressImage = compressImage as jest.MockedFunction<
  typeof compressImage
>;
const mockedConvertImage = convertImage as jest.MockedFunction<
  typeof convertImage
>;
const mockedResizeImage = resizeImage as jest.MockedFunction<
  typeof resizeImage
>;

const compressedBlob = new Blob(['x'], { type: 'image/png' });
const convertedBlob = new Blob(['x'], { type: 'image/jpeg' });
const resizedBlob = new Blob(['x'], { type: 'image/png' });

const ctx = { batchId: 'b1', toolId: 'compress' as const };

function makeItem(settings: Record<string, unknown> = {}): PendingFileProcess {
  const file = new File([new Uint8Array([1, 2, 3])], 'a.png', {
    type: 'image/png',
  });
  return {
    fileId: 'f1',
    file: { id: 'f1', file, name: 'a.png', size: 3, type: 'image/png' },
    settings,
    metadata: undefined,
  };
}

beforeEach(() => {
  mockedCompressImage.mockReset();
  mockedConvertImage.mockReset();
  mockedResizeImage.mockReset();
  mockedCompressImage.mockResolvedValue({
    id: 'r1',
    originalFile: { name: 'a.png', size: 3, type: 'image/png' },
    compressedFile: {
      name: 'a-opt.png',
      size: 3,
      type: 'image/png',
      data: compressedBlob,
    },
    originalSize: 3,
    compressedSize: 3,
    compressionRatio: 1,
    processingTime: 1,
    settings: {},
  } as never);
  mockedConvertImage.mockResolvedValue({
    id: 'r2',
    originalFile: { name: 'a.png', size: 3, type: 'image/png' },
    convertedFile: {
      name: 'a.jpg',
      size: 3,
      type: 'image/jpeg',
      data: convertedBlob,
    },
    originalSize: 3,
    convertedSize: 3,
    conversionRatio: 1,
    processingTime: 1,
    settings: {
      sourceFormat: 'png',
      targetFormat: 'jpg',
      quality: 85,
      keepMetadata: true,
      optimizationLevel: 9,
    },
  } as never);
  mockedResizeImage.mockResolvedValue({
    file: new File([resizedBlob], 'a-resized.png', { type: 'image/png' }),
    width: 800,
    height: 600,
    format: 'png',
    originalWidth: 1600,
    originalHeight: 1200,
    maxDimension: 800,
  } as never);
});

describe('createCompressProcessFile', () => {
  it('returns the compressed shape and forwards the ImageFile + options', async () => {
    const item = makeItem({ quality: 85, keepMetadata: true });
    const out = await createCompressProcessFile('png')(item, ctx);

    expect(out).toEqual({
      name: 'a-opt.png',
      size: 3,
      type: 'image/png',
      data: compressedBlob,
    });
    expect(mockedCompressImage).toHaveBeenCalledTimes(1);
    const [imageFile, options] = mockedCompressImage.mock.calls[0];
    expect(imageFile.data).toBe(item.file.file);
    expect(imageFile.name).toBe('a.png');
    expect(imageFile.metadata).toBeUndefined();
    expect(options).toMatchObject({
      format: 'png',
      quality: 85,
      keepMetadata: true,
      // workspace must not create result preview object URLs
      preview: false,
    });
  });

  it('coerces string quality to a number and applies the format default', async () => {
    await createCompressProcessFile('png')(makeItem({ quality: '85' }), ctx);
    expect(mockedCompressImage.mock.calls[0][1].quality).toBe(85);

    mockedCompressImage.mockClear();
    await createCompressProcessFile('png')(makeItem({}), ctx);
    // FORMAT_DEFAULTS.png.quality === 100
    expect(mockedCompressImage.mock.calls[0][1].quality).toBe(100);
  });
});

describe('createConvertProcessFile', () => {
  it('returns the converted shape and forwards source/target + options', async () => {
    const item = makeItem({ quality: 85, keepMetadata: true });
    const out = await createConvertProcessFile('png', 'jpg')(item, ctx);

    expect(out).toEqual({
      name: 'a.jpg',
      size: 3,
      type: 'image/jpeg',
      data: convertedBlob,
    });
    expect(mockedConvertImage).toHaveBeenCalledTimes(1);
    const [imageFile, source, target, options] =
      mockedConvertImage.mock.calls[0];
    expect(imageFile.data).toBe(item.file.file);
    expect(source).toBe('png');
    expect(target).toBe('jpg');
    expect(typeof options.quality).toBe('number');
    expect(options.keepMetadata).toBe(true);
    expect(options.preview).toBe(false);
  });
});

describe('processors run without real decoding', () => {
  it('resolves both factories without errors (mocked library)', async () => {
    await expect(
      createCompressProcessFile('png')(makeItem(), ctx)
    ).resolves.toBeDefined();
    await expect(
      createConvertProcessFile('png', 'jpg')(makeItem(), ctx)
    ).resolves.toBeDefined();
  });
});

describe('createResizeProcessFile', () => {
  it('returns the resized shape and forwards the ImageFile + maxDimension', async () => {
    const item = makeItem({ maxDimension: 800 });
    const out = await createResizeProcessFile()(item, ctx);

    expect(out).toEqual({
      name: 'a-resized.png',
      size: resizedBlob.size,
      type: 'image/png',
      data: expect.any(File),
    });
    expect(mockedResizeImage).toHaveBeenCalledTimes(1);
    const [imageFile, options] = mockedResizeImage.mock.calls[0];
    expect(imageFile.data).toBe(item.file.file);
    expect(imageFile.name).toBe('a.png');
    expect(options.maxDimension).toBe(800);
  });

  it('coerces string maxDimension to a number', async () => {
    await createResizeProcessFile()(makeItem({ maxDimension: '640' }), ctx);
    expect(mockedResizeImage.mock.calls[0][1].maxDimension).toBe(640);
  });

  it('falls back to the default max dimension when absent or non-positive', async () => {
    await createResizeProcessFile()(makeItem({}), ctx);
    expect(mockedResizeImage.mock.calls[0][1].maxDimension).toBe(1920);

    mockedResizeImage.mockClear();
    await createResizeProcessFile()(makeItem({ maxDimension: 0 }), ctx);
    expect(mockedResizeImage.mock.calls[0][1].maxDimension).toBe(1920);
  });

  it('forwards an explicit output format when provided', async () => {
    await createResizeProcessFile('jpeg')(makeItem({ maxDimension: 800 }), ctx);
    expect(mockedResizeImage.mock.calls[0][1].format).toBe('jpeg');
  });
});
