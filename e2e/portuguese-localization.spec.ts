import { test, expect } from '@playwright/test';

const PORTUGUESE_PAGES = [
  '/pt',
  '/pt/tools',
  '/pt/compressor/compress-jpeg',
  '/pt/compressor/compress-webp',
  '/pt/compressor/compress-pdf',
  '/pt/compressor/compress-video',
  '/pt/compressor/resize',
  '/pt/compressor/compress-gif',
  '/pt/compressor/compress-bmp',
  '/pt/converter/convert-jpg-to-png',
  '/pt/converter/convert-webp-to-jpg',
  '/pt/converter/convert-heic-to-jpg',
  '/pt/converter/convert-jpg-to-avif',
];

const ENGLISH_UI_MARKERS = [
  'Frequently Asked Questions',
  'Browse files',
  'Advanced settings',
  'Start Processing',
  'Download All',
  'Related Tools',
  'No file',
  'Choose PDF',
  'Choose video',
  'How to compress',
  'How to convert',
  'How to resize',
];

test.describe('Portuguese localization', () => {
  test('Portuguese pages render localized content without raw keys', async ({
    page,
  }) => {
    for (const path of PORTUGUESE_PAGES) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });

      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');

      const text = await page.locator('body').innerText();
      expect(text).not.toMatch(
        /\b(?:operation|common|home|footer|faq|quickLinks|compressor|converter)\.[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)*/
      );
      for (const marker of ENGLISH_UI_MARKERS) {
        expect(text).not.toContain(marker);
      }

      await expect(page.locator('h1').first()).not.toBeEmpty();
    }
  });
});
