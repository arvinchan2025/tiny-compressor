import { test, expect } from '@playwright/test';

const ARABIC_PAGES = [
  '/ar',
  '/ar/tools',
  '/ar/compressor/compress-jpeg',
  '/ar/compressor/compress-webp',
  '/ar/compressor/compress-pdf',
  '/ar/compressor/compress-video',
  '/ar/compressor/resize',
  '/ar/compressor/compress-gif',
  '/ar/compressor/compress-bmp',
  '/ar/converter/convert-jpg-to-png',
  '/ar/converter/convert-webp-to-jpg',
  '/ar/converter/convert-heic-to-jpg',
  '/ar/converter/convert-jpg-to-avif',
];

const ENGLISH_UI_MARKERS = [
  'Frequently Asked Questions',
  'Browse files',
  'Advanced settings',
  'Start Processing',
  'Download All',
  'Related Tools',
  'Related tools',
  'At a glance',
  'Open tool',
  'No upload',
  'No sign-up',
  'No watermark',
  'How to',
  'Use the tool',
  'No file',
  'Choose PDF',
  'Choose video',
  'How to compress',
  'How to convert',
  'How to resize',
];

test.describe('Arabic localization', () => {
  test('Arabic pages render RTL localized content without raw keys', async ({
    page,
  }) => {
    for (const path of ARABIC_PAGES) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });

      await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

      const text = await page.locator('body').innerText();
      expect(text).not.toMatch(
        /\b(?:operation|common|home|footer|faq|quickLinks|compressor|converter|toolsPage|navigation|resize)\.[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)*/
      );
      for (const marker of ENGLISH_UI_MARKERS) {
        expect(text).not.toContain(marker);
      }

      await expect(page.locator('h1').first()).not.toBeEmpty();
    }
  });

  test('Arabic tool pages show localized depth content and FAQ counts', async ({
    page,
  }) => {
    await page.goto('/ar/compressor/compress-jpeg');
    await expect(
      page.getByRole('heading', { name: 'نفس JPEG، أخف بنسبة 33%.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG يدخل، JPG يخرج.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'اضغط JPEG إلى 50 KB أو 100 KB أو 200 KB أو 500 KB',
      })
    ).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(19);

    await page.goto('/ar/compressor/compress-webp');
    await expect(
      page.getByRole('heading', { name: 'نفس WebP، أخف بنسبة 53%.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'WebP يدخل، WebP يخرج.' })
    ).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(12);

    await page.goto('/ar/converter/convert-jpg-to-png');
    await expect(
      page.getByRole('heading', { name: 'نفس البكسلات. ملف أكبر.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG يدخل، PNG يخرج.' })
    ).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(10);
  });

  test('Arabic pages have no horizontal overflow at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    for (const path of [
      '/ar',
      '/ar/tools',
      '/ar/compressor/compress-jpeg',
      '/ar/converter/convert-jpg-to-png',
      '/ar/compressor/compress-gif',
    ]) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await page.waitForLoadState('networkidle');

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow, `${path} overflows horizontally by ${overflow}px`).toBeLessThanOrEqual(1);
    }
  });
});
