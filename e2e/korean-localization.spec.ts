import { test, expect } from '@playwright/test';

const KOREAN_PAGES = [
  '/ko',
  '/ko/tools',
  '/ko/compressor/compress-jpeg',
  '/ko/compressor/compress-webp',
  '/ko/compressor/compress-pdf',
  '/ko/compressor/compress-video',
  '/ko/compressor/resize',
  '/ko/compressor/compress-gif',
  '/ko/compressor/compress-bmp',
  '/ko/converter/convert-jpg-to-png',
  '/ko/converter/convert-webp-to-jpg',
  '/ko/converter/convert-heic-to-jpg',
  '/ko/converter/convert-jpg-to-avif',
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

test.describe('Korean localization', () => {
  test('Korean pages render localized content without raw keys', async ({
    page,
  }) => {
    for (const path of KOREAN_PAGES) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });

      await expect(page.locator('html')).toHaveAttribute('lang', 'ko');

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
