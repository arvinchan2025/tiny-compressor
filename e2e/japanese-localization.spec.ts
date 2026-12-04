import { test, expect } from '@playwright/test';

const JAPANESE_PAGES = [
  '/ja',
  '/ja/tools',
  '/ja/compressor/compress-jpeg',
  '/ja/compressor/compress-webp',
  '/ja/compressor/compress-pdf',
  '/ja/compressor/compress-video',
  '/ja/compressor/resize',
  '/ja/compressor/compress-gif',
  '/ja/compressor/compress-bmp',
  '/ja/converter/convert-jpg-to-png',
  '/ja/converter/convert-webp-to-jpg',
  '/ja/converter/convert-heic-to-jpg',
  '/ja/converter/convert-jpg-to-avif',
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

test.describe('Japanese localization', () => {
  test('Japanese pages render localized content without raw keys', async ({
    page,
  }) => {
    for (const path of JAPANESE_PAGES) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });

      await expect(page.locator('html')).toHaveAttribute('lang', 'ja');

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
