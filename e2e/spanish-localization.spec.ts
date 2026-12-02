import { test, expect } from '@playwright/test';

const SPANISH_PAGES = [
  '/es',
  '/es/tools',
  '/es/compressor/compress-jpeg',
  '/es/compressor/compress-webp',
  '/es/compressor/compress-pdf',
  '/es/compressor/compress-video',
  '/es/compressor/resize',
  '/es/compressor/compress-gif',
  '/es/compressor/compress-bmp',
  '/es/converter/convert-jpg-to-png',
  '/es/converter/convert-webp-to-jpg',
  '/es/converter/convert-heic-to-jpg',
  '/es/converter/convert-jpg-to-avif',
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
];

test.describe('Spanish localization', () => {
  test('Spanish pages render localized content without raw keys', async ({
    page,
  }) => {
    for (const path of SPANISH_PAGES) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });

      await expect(page.locator('html')).toHaveAttribute('lang', 'es');

      const text = await page.locator('body').innerText();
      expect(text).not.toMatch(
        /\b(?:operation|common|home|footer|faq|quickLinks|compressor|converter)\.[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)*/
      );
      for (const marker of ENGLISH_UI_MARKERS) {
        expect(text).not.toContain(marker);
      }

      await expect(page.locator('h1').first()).not.toBeEmpty();
      await expect(page.locator('h1').first()).not.toHaveText('Tools');
    }
  });
});
