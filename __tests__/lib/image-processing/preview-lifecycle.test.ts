import type { ImageFile } from '@/lib/image-processing/types';
import { compressJpeg } from '@/lib/image-processing/compressors/jpeg';

jest.mock('@/lib/image-processing/image-compression-loader', () => ({
  loadImageCompression: jest.fn(async () =>
    jest.fn(async () => new Blob(['small'], { type: 'image/jpeg' }))
  ),
}));

jest.mock('@/lib/image-processing/safe-processing', () => ({
  assertSafeToProcess: jest.fn(async () => ({
    width: 10,
    height: 10,
    colorSpace: 'srgb',
    hasTransparency: false,
    colorDepth: 8,
    format: 'image/jpeg',
    fileSize: 10,
    colorMode: 'rgb',
  })),
}));

function makeImageFile(): ImageFile {
  return {
    id: 'f1',
    name: 'a.jpg',
    size: 10,
    type: 'image/jpeg',
    lastModified: 0,
    data: new File([new Uint8Array(10)], 'a.jpg', { type: 'image/jpeg' }),
    preview: '',
    metadata: {
      width: 10,
      height: 10,
      colorSpace: 'srgb',
      hasTransparency: false,
      colorDepth: 8,
      format: 'image/jpeg',
      fileSize: 10,
      colorMode: 'rgb',
    },
  };
}

describe('JPEG compressor preview lifecycle', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('does not create a preview URL when preview is false', async () => {
    const result = await compressJpeg(makeImageFile(), {
      format: 'jpeg',
      quality: 80,
      preview: false,
    });

    expect(result.preview).toBeUndefined();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it('keeps the default preview behavior', async () => {
    const result = await compressJpeg(makeImageFile(), {
      format: 'jpeg',
      quality: 80,
    });

    expect(result.preview).toBe('mock-object-url');
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
  });
});
