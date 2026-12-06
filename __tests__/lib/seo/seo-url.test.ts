import { buildHreflangs, getHreflangCode } from '@/lib/seo/seo-url';

describe('hreflang locale codes', () => {
  it('maps the pt URL locale to pt-BR', () => {
    expect(getHreflangCode('pt')).toBe('pt-BR');
    expect(getHreflangCode('en')).toBe('en');
    expect(getHreflangCode('de')).toBe('de');
  });

  it('emits en, pt-BR, de and x-default without a bare pt entry', () => {
    const languages = buildHreflangs('/compressor/compress-webp');

    expect(Object.keys(languages)).toEqual([
      'en',
      'pt-BR',
      'de',
      'x-default',
    ]);
    expect(languages['pt-BR']).toBe(
      'https://tinycompressor.com/pt/compressor/compress-webp'
    );
    expect(languages['pt']).toBeUndefined();
    expect(languages['x-default']).toBe(
      'https://tinycompressor.com/compressor/compress-webp'
    );
  });
});
