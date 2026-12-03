import { test, expect } from '@playwright/test';

const GERMAN_PAGES = [
  '/de',
  '/de/tools',
  '/de/compressor/compress-jpeg',
  '/de/compressor/compress-webp',
  '/de/compressor/compress-pdf',
  '/de/compressor/compress-video',
  '/de/compressor/resize',
  '/de/compressor/compress-gif',
  '/de/compressor/compress-bmp',
  '/de/converter/convert-jpg-to-png',
  '/de/converter/convert-webp-to-jpg',
  '/de/converter/convert-heic-to-jpg',
  '/de/converter/convert-jpg-to-avif',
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

test.describe('German localization', () => {
  test('German pages render localized content without raw keys', async ({
    page,
  }) => {
    for (const path of GERMAN_PAGES) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });

      await expect(page.locator('html')).toHaveAttribute('lang', 'de');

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
