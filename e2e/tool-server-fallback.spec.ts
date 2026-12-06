import { test, expect } from '@playwright/test';

const TOOL_PATHS = [
  '/compressor/compress-avif',
  '/compressor/compress-gif',
  '/compressor/compress-jpeg',
  '/compressor/compress-png',
  '/compressor/compress-webp',
  '/compressor/compress-bmp',
  '/compressor/resize',
  '/compressor/compress-pdf',
  '/compressor/remove-pdf-metadata',
  '/compressor/compress-video',
  '/converter/convert-heic-to-jpg',
  '/converter/convert-jpg-to-avif',
  '/converter/convert-jpg-to-png',
  '/converter/convert-jpg-to-webp',
  '/converter/convert-png-to-avif',
  '/converter/convert-png-to-jpg',
  '/converter/convert-png-to-webp',
  '/converter/convert-webp-to-avif',
  '/converter/convert-webp-to-jpg',
  '/converter/convert-webp-to-png',
] as const;

const LOCALES = ['en', 'pt', 'de'] as const;

function localizedPath(locale: (typeof LOCALES)[number], path: string) {
  return locale === 'en' ? path : `/${locale}${path}`;
}

test.describe('server-rendered tool fallback', () => {
  test('every tool route has a description and native file form in raw HTML', async ({
    request,
  }) => {
    for (const locale of LOCALES) {
      for (const path of TOOL_PATHS) {
        const url = localizedPath(locale, path);
        const response = await request.get(url);
        expect(response.status(), url).toBe(200);
        const html = await response.text();

        expect(html, url).toContain('data-tool-server-fallback');
        expect(html, url).toMatch(
          /data-tool-fallback-description[^>]*>[^<]{20,}/
        );
        expect(html, url).toMatch(/data-tool-fallback-summary[^>]*>[^<]{40,}/);
        expect(html, url).toContain('data-tool-fallback-form');
        expect(html, url).toMatch(/<input[^>]+type="file"/);
        expect(html, url).toMatch(/<button[^>]+type="submit"/);
      }
    }
  });

  test('hydrated workspaces replace the fallback without leaving two UIs', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    for (const path of [
      '/compressor/compress-pdf',
      '/compressor/compress-jpeg',
      '/pt/compressor/compress-pdf',
      '/de/compressor/compress-jpeg',
    ]) {
      await page.goto(path);
      await expect(page.locator('[data-tool-server-fallback]')).toHaveCount(0);
      await expect(page.locator('#tool input[type="file"]')).toHaveCount(1);
    }

    expect(errors).toEqual([]);
  });
});
