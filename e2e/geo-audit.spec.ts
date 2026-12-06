import { test, expect } from '@playwright/test';

const TOOL_PATHS = [
  '/compressor/compress-avif',
  '/compressor/compress-jpeg',
  '/compressor/compress-png',
  '/compressor/compress-webp',
  '/compressor/compress-pdf',
  '/compressor/compress-video',
  '/compressor/resize',
  '/converter/convert-heic-to-jpg',
  '/converter/convert-jpg-to-png',
  '/converter/convert-jpg-to-webp',
  '/converter/convert-png-to-jpg',
  '/converter/convert-png-to-webp',
  '/converter/convert-webp-to-jpg',
  '/converter/convert-webp-to-png',
] as const;

const EN_ONLY_TOOL_PATHS = ['/compressor/remove-pdf-metadata'] as const;

const LOCALES = ['en', 'pt', 'de'] as const;

function localizedPath(locale: string, path: string): string {
  return locale === 'en' ? path : `/${locale}${path}`;
}

interface JsonLdObject {
  '@type'?: string | string[];
  mainEntity?: unknown[];
}

function typesOf(object: JsonLdObject): string[] {
  const type = object['@type'];
  return Array.isArray(type) ? type : type === undefined ? [] : [type];
}

function jsonLdBlocks(html: string): JsonLdObject[] {
  return [
    ...html.matchAll(
      /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
    ),
  ].map((match) => JSON.parse(match[1] ?? '{}') as JsonLdObject);
}

test.describe('GEO endpoints and tool-page JSON-LD', () => {
  test('robots.txt explicitly allows the requested AI crawlers', async ({
    request,
  }) => {
    const response = await request.get('/robots.txt');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/plain');

    const text = await response.text();
    const blocks = text.split(/\r?\n\s*\r?\n/);
    for (const bot of [
      'GPTBot',
      'OAI-SearchBot',
      'PerplexityBot',
      'ClaudeBot',
      'Google-Extended',
    ]) {
      const block = blocks.find((candidate) =>
        candidate
          .split(/\r?\n/)
          .some((line) => line.trim() === `User-Agent: ${bot}`)
      );
      expect(block, `${bot} block`).toBeTruthy();
      expect(
        block
          ?.split(/\r?\n/)
          .some((line) => line.trim() === 'Allow: /'),
        `${bot} Allow: /`
      ).toBe(true);
    }
    expect(text).not.toMatch(/^Disallow:\s*\/\s*$/im);
  });

  test('llms.txt is real plain text, not an SPA fallback', async ({
    request,
  }) => {
    const response = await request.get('/llms.txt');
    expect(response.status()).toBe(200);
    const contentType = response.headers()['content-type'] ?? '';
    expect(contentType.toLowerCase()).toContain('text/plain');
    expect(contentType.toLowerCase()).not.toContain('text/html');

    const text = await response.text();
    expect(text.split(/\r?\n/)[0]).toBe('# TinyCompressor');
    expect(text).toContain(
      'https://tinycompressor.com/compressor/compress-webp'
    );
    expect(text.toLowerCase()).not.toContain('<!doctype html');
    expect(text.toLowerCase()).not.toContain('<html');
  });

  test('every indexable en/pt/de tool page emits WebApplication and FAQPage JSON-LD', async ({
    request,
  }) => {
    for (const locale of LOCALES) {
      const paths =
        locale === 'en'
          ? [...TOOL_PATHS, ...EN_ONLY_TOOL_PATHS]
          : TOOL_PATHS;

      for (const path of paths) {
        const response = await request.get(localizedPath(locale, path));
        expect(response.status(), `${locale}${path}`).toBe(200);

        const blocks = jsonLdBlocks(await response.text());
        const types = blocks.flatMap(typesOf);
        const faq = blocks.find((block) => typesOf(block).includes('FAQPage'));

        expect(types, `${locale}${path} WebApplication`).toContain(
          'WebApplication'
        );
        expect(faq, `${locale}${path} FAQPage`).toBeTruthy();
        expect(
          Array.isArray(faq?.mainEntity) ? faq.mainEntity.length : 0,
          `${locale}${path} FAQ questions`
        ).toBeGreaterThan(0);
      }
    }
  });
});
