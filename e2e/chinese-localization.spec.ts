import { test, expect } from '@playwright/test';

const CHINESE_PAGES = [
  '/zh',
  '/zh/tools',
  '/zh/compressor/compress-jpeg',
  '/zh/compressor/compress-webp',
  '/zh/compressor/compress-pdf',
  '/zh/compressor/compress-video',
  '/zh/compressor/resize',
  '/zh/compressor/compress-gif',
  '/zh/compressor/compress-bmp',
  '/zh/converter/convert-jpg-to-png',
  '/zh/converter/convert-webp-to-jpg',
  '/zh/converter/convert-heic-to-jpg',
  '/zh/converter/convert-jpg-to-avif',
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

test.describe('Chinese localization', () => {
  test('Chinese pages render localized content without raw keys', async ({
    page,
  }) => {
    for (const path of CHINESE_PAGES) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });

      await expect(page.locator('html')).toHaveAttribute('lang', 'zh');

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
