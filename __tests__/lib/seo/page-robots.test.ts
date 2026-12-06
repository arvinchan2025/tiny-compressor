import { getPageRobots } from '@/lib/seo/page-robots';

describe('getPageRobots (registry-driven noindex)', () => {
  it('returns noindex for registry tools marked indexable:false', () => {
    expect(getPageRobots('/compressor/compress-gif')).toEqual({
      index: false,
      follow: true,
    });
    expect(getPageRobots('/compressor/compress-bmp')).toEqual({
      index: false,
      follow: true,
    });
    expect(getPageRobots('/converter/convert-jpg-to-avif')).toEqual({
      index: false,
      follow: true,
    });
  });

  it('indexes HEIC to JPG in English, Portuguese, and German', () => {
    expect(getPageRobots('/converter/convert-heic-to-jpg')).toBeUndefined();
    expect(getPageRobots('/converter/convert-heic-to-jpg', 'en')).toBeUndefined();
    expect(getPageRobots('/converter/convert-heic-to-jpg', 'pt')).toBeUndefined();
    expect(getPageRobots('/converter/convert-heic-to-jpg', 'de')).toBeUndefined();
    expect(getPageRobots('/pt/converter/convert-heic-to-jpg', 'pt')).toBeUndefined();
    expect(getPageRobots('/de/converter/convert-heic-to-jpg', 'de')).toBeUndefined();
  });

  it('handles localized paths, trailing slashes, and queries', () => {
    expect(getPageRobots('/pt/compressor/compress-gif')).toEqual({
      index: false,
      follow: true,
    });
    expect(getPageRobots('/pt/compressor/compress-gif/')).toEqual({
      index: false,
      follow: true,
    });
    expect(getPageRobots('/compressor/compress-gif/?from=test')).toEqual({
      index: false,
      follow: true,
    });
  });

  it('leaves indexable tools and unknown paths to the layout default', () => {
    expect(getPageRobots('/compressor/compress-png')).toBeUndefined();
    expect(getPageRobots('/compressor/resize')).toBeUndefined();
    expect(getPageRobots('/converter/convert-jpg-to-png')).toBeUndefined();
    expect(getPageRobots('/compressor/compress-pdf')).toBeUndefined();
    expect(getPageRobots('/compressor/compress-video')).toBeUndefined();
    expect(getPageRobots('/unknown')).toBeUndefined();
    expect(getPageRobots(undefined)).toBeUndefined();
    expect(getPageRobots('')).toBeUndefined();
  });
});
