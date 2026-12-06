import fs from 'fs';
import path from 'path';

import { getToolByPath } from '@/config/tools';

const LOCALES = [
  'en',
  'zh',
  'es',
  'de',
  'fr',
  'ar',
  'ja',
  'ko',
  'pt',
  'ru',
  'it',
] as const;

const WEBP_MODULES = [
  'converters/webp-to-jpg',
  'converters/jpg-to-webp',
  'converters/png-to-webp',
  'converters/webp-to-png',
  'converters/webp-to-avif',
  'compressors/webp',
] as const;

interface PageJson {
  seo?: {
    title?: string;
    description?: string;
  };
  hero?: {
    title?: string;
  };
  quickLinks?: {
    items?: Array<{
      url?: string;
      path?: string;
    }>;
  };
}

function readPage(locale: string, moduleId: string): PageJson {
  const file = path.join(
    process.cwd(),
    'lib/i18n/translations',
    locale,
    `${moduleId}.json`
  );
  return JSON.parse(fs.readFileSync(file, 'utf8')) as PageJson;
}

function titleOf(locale: string, moduleId: string): string {
  return readPage(locale, moduleId).seo?.title ?? '';
}

function h1Of(locale: string, moduleId: string): string {
  return readPage(locale, moduleId).hero?.title ?? '';
}

describe('WebP keyword focus', () => {
  it('every locale has unique WebP titles and H1s', () => {
    for (const locale of LOCALES) {
      const titles = WEBP_MODULES.map((moduleId) =>
        titleOf(locale, moduleId)
      );
      const h1s = WEBP_MODULES.map((moduleId) => h1Of(locale, moduleId));

      expect(titles.every((title) => title.length > 0)).toBe(true);
      expect(h1s.every((h1) => h1.length > 0)).toBe(true);
      expect(new Set(titles).size).toBe(WEBP_MODULES.length);
      expect(new Set(h1s).size).toBe(WEBP_MODULES.length);
    }
  });

  it('the canonical WebP page owns the webp-to-jpg intent', () => {
    const title = titleOf('en', 'converters/webp-to-jpg').toLowerCase();
    const h1 = h1Of('en', 'converters/webp-to-jpg').toLowerCase();

    expect(title).toContain('webp to jpg');
    expect(h1).toContain('webp to jpg');
  });

  it('sibling WebP pages target their own pair, not webp-to-jpg', () => {
    const cases = [
      ['converters/jpg-to-webp', 'jpg to webp'],
      ['converters/png-to-webp', 'png to webp'],
      ['converters/webp-to-png', 'webp to png'],
    ] as const;

    for (const [moduleId, pair] of cases) {
      const title = titleOf('en', moduleId).toLowerCase();
      const h1 = h1Of('en', moduleId).toLowerCase();

      expect(title).toContain(pair);
      expect(h1).toContain(pair);
      expect(title).not.toContain('webp to jpg');
      expect(h1).not.toContain('webp to jpg');
    }

    const compressorTitle = titleOf('en', 'compressors/webp').toLowerCase();
    expect(compressorTitle).toContain('compress webp');
    expect(compressorTitle).not.toContain('webp to jpg');
  });

  it('WebP quick links point to existing routes in every locale', () => {
    const nonToolPaths = new Set(['/', '/tools', '/compressor', '/converter']);

    for (const locale of LOCALES) {
      for (const moduleId of WEBP_MODULES) {
        const page = readPage(locale, moduleId);

        for (const item of page.quickLinks?.items ?? []) {
          const href = item.url ?? item.path;
          if (href === undefined) {
            continue;
          }

          expect(
            nonToolPaths.has(href) || getToolByPath(href) !== undefined
          ).toBe(true);
        }
      }
    }
  });

  it('WebP descriptions are unique and do not share a template sentence', () => {
    const descriptions = WEBP_MODULES.map(
      (moduleId) => readPage('en', moduleId).seo?.description ?? ''
    );

    expect(descriptions.every((description) => description.length > 0)).toBe(
      true
    );
    expect(new Set(descriptions).size).toBe(WEBP_MODULES.length);
    expect(
      descriptions.filter((description) =>
        description.includes('Free, fast, and easy to use')
      )
    ).toEqual([]);
  });
});
