import { FFmpeg } from '@ffmpeg/ffmpeg';

import {
  isFFmpegLoaded,
  loadFFmpeg,
  unloadFFmpeg,
} from '@/lib/video-processing/ffmpeg-loader';

jest.mock('@ffmpeg/ffmpeg', () => ({
  FFmpeg: jest.fn(),
}));

const MockFFmpeg = FFmpeg as jest.MockedClass<typeof FFmpeg>;

function makeFakeFFmpeg(load: jest.Mock) {
  return {
    on: jest.fn(),
    off: jest.fn(),
    load,
    terminate: jest.fn(),
  };
}

describe('loadFFmpeg error handling', () => {
  beforeEach(() => {
    MockFFmpeg.mockReset();
    unloadFFmpeg();
  });

  it('preserves the detailed CDN/CORS failure instead of masking it', async () => {
    MockFFmpeg.mockImplementation(
      () =>
        makeFakeFFmpeg(
          jest.fn().mockRejectedValue(new Error('Failed to fetch: CORS'))
        ) as unknown as FFmpeg
    );

    await expect(loadFFmpeg()).rejects.toThrow(/FFmpeg 文件下载失败/);
    expect(isFFmpegLoaded()).toBe(false);
  });

  it('loads and caches the FFmpeg instance on success', async () => {
    const terminate = jest.fn();
    MockFFmpeg.mockImplementation(
      () =>
        ({
          ...makeFakeFFmpeg(jest.fn().mockResolvedValue(undefined)),
          terminate,
        }) as unknown as FFmpeg
    );

    const instance = await loadFFmpeg();

    expect(instance).toBeDefined();
    expect(isFFmpegLoaded()).toBe(true);

    unloadFFmpeg();
    expect(terminate).toHaveBeenCalledTimes(1);
  });
});
