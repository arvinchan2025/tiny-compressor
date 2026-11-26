import { compressVideo } from '@/lib/video-processing/compression';
import { loadFFmpeg } from '@/lib/video-processing/ffmpeg-loader';

jest.mock('@/lib/video-processing/ffmpeg-loader', () => ({
  loadFFmpeg: jest.fn(),
}));

jest.mock('@ffmpeg/util', () => ({
  fetchFile: jest.fn(async () => new Uint8Array([1, 2, 3])),
}));

const mockedLoadFFmpeg = loadFFmpeg as jest.MockedFunction<typeof loadFFmpeg>;

function makeFakeFFmpeg() {
  return {
    on: jest.fn(),
    off: jest.fn(),
    exec: jest.fn().mockResolvedValue(undefined),
    writeFile: jest.fn().mockResolvedValue(undefined),
    readFile: jest.fn().mockResolvedValue(new Uint8Array([1, 2, 3, 4])),
    deleteFile: jest.fn().mockResolvedValue(undefined),
  };
}

function makeVideoFile(): File {
  return new File([new Uint8Array([1, 2, 3])], 'clip.mp4', {
    type: 'video/mp4',
  });
}

describe('compressVideo progress listener lifecycle', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('removes its progress listener after a successful run', async () => {
    const fakeFFmpeg = makeFakeFFmpeg();
    mockedLoadFFmpeg.mockResolvedValue(fakeFFmpeg as never);
    const onProgress = jest.fn();

    const file = makeVideoFile();
    const result = await compressVideo(
      {
        id: 'v1',
        name: file.name,
        size: file.size,
        type: file.type,
        file,
      },
      { quality: 'medium' },
      onProgress
    );

    expect(result.compressedSize).toBeGreaterThan(0);
    const progressRegistration = fakeFFmpeg.on.mock.calls.find(
      ([event]) => event === 'progress'
    );
    expect(progressRegistration).toBeDefined();
    const handler = progressRegistration?.[1] as (event: {
      progress: number;
      time: number;
    }) => void;

    handler({ progress: 0.5, time: 1_000_000 });
    expect(onProgress).toHaveBeenCalledWith(
      expect.objectContaining({ stage: 'processing', progress: 50 })
    );
    expect(fakeFFmpeg.off).toHaveBeenCalledWith('progress', handler);
  });

  it('removes the listener even when ffmpeg.exec fails', async () => {
    const fakeFFmpeg = makeFakeFFmpeg();
    fakeFFmpeg.exec.mockRejectedValueOnce(new Error('exec failed'));
    mockedLoadFFmpeg.mockResolvedValue(fakeFFmpeg as never);

    const file = makeVideoFile();

    await expect(
      compressVideo(
        {
          id: 'v2',
          name: file.name,
          size: file.size,
          type: file.type,
          file,
        },
        { quality: 'medium' }
      )
    ).rejects.toThrow(/Video compression failed/);

    const progressRegistration = fakeFFmpeg.on.mock.calls.find(
      ([event]) => event === 'progress'
    );
    expect(progressRegistration).toBeDefined();
    expect(fakeFFmpeg.off).toHaveBeenCalledWith(
      'progress',
      progressRegistration?.[1]
    );
  });
});
