import { test, expect } from '@playwright/test';

const CASES = [
  {
    path: '/compressor/compress-jpeg',
    title: 'Compress JPEG Online Free – Before/After Examples',
    h1: 'Compress JPEG Online',
    titlePrefix: 'compress jpeg',
  },
  {
    path: '/pt/compressor/compress-jpeg',
    title: 'Comprimir JPEG Online Grátis – Antes/Depois',
    h1: 'Comprimir JPEG Online',
    titlePrefix: 'comprimir jpeg',
  },
  {
    path: '/de/compressor/compress-jpeg',
    title: 'JPEG online komprimieren kostenlos – Vorher/Nachher',
    h1: 'JPEG online komprimieren',
    titlePrefix: 'jpeg online komprimieren',
  },
] as const;

test.describe('JPEG compressor SEO fixes', () => {
  test('title stays under 60 chars and starts with the full action phrase', async ({
    page,
  }) => {
    for (const entry of CASES) {
      await page.goto(entry.path);
      const title = await page.title();
      expect(title, entry.path).toBe(entry.title);
      expect(title.length, entry.path).toBeLessThanOrEqual(60);
      expect(title.toLowerCase(), entry.path).toContain(entry.titlePrefix);
      await expect(
        page.getByRole('heading', { level: 1, name: entry.h1 }),
        entry.path
      ).toBeVisible();
    }
  });

  test('both before/after images declare intrinsic dimensions', async ({
    page,
  }) => {
    for (const entry of CASES) {
      await page.goto(entry.path);
      const images = page.locator('#before-after img');
      await expect(images, entry.path).toHaveCount(2);
      for (let index = 0; index < 2; index += 1) {
        await expect(images.nth(index), entry.path).toHaveAttribute(
          'width',
          '1600'
        );
        await expect(images.nth(index), entry.path).toHaveAttribute(
          'height',
          '953'
        );
      }
    }
  });
});
