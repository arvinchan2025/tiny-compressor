import { test, expect } from '@playwright/test';

const PAGES = [
  {
    path: '/converter/convert-webp-to-jpg',
    pair: 'webp to jpg',
    h1: 'WebP to JPG Converter',
  },
  {
    path: '/converter/convert-jpg-to-webp',
    pair: 'jpg to webp',
    h1: 'JPG to WebP Converter',
  },
  {
    path: '/converter/convert-png-to-webp',
    pair: 'png to webp',
    h1: 'PNG to WebP Converter',
  },
  {
    path: '/converter/convert-webp-to-png',
    pair: 'webp to png',
    h1: 'WebP to PNG Converter',
  },
] as const;

test.describe('WebP keyword focus', () => {
  test('each WebP converter title and H1 targets its own pair', async ({
    page,
  }) => {
    const titles: string[] = [];

    for (const entry of PAGES) {
      await page.goto(entry.path);

      const title = await page.title();
      const h1 = await page.locator('h1').first().textContent();

      expect(title.toLowerCase()).toContain(entry.pair);
      expect(h1?.toLowerCase()).toContain(entry.pair);
      expect(h1).toBe(entry.h1);
      titles.push(title);
    }

    expect(new Set(titles).size).toBe(PAGES.length);
  });

  test('localized WebP pages do not link to translated URL segments', async ({
    page,
  }) => {
    for (const path of [
      '/es/compressor/compress-webp',
      '/es/converter/convert-webp-to-avif',
    ]) {
      await page.goto(path);
      const hrefs = await page
        .locator('a[href^="/"]')
        .evaluateAll((elements) =>
          elements.map((element) => element.getAttribute('href') ?? '')
        );

      expect(
        hrefs.filter(
          (href) =>
            href.startsWith('/compresor/') || href.startsWith('/convertidor/')
        )
      ).toEqual([]);
    }
  });

  test('the WebP to JPG page is the canonical WebP landing page', async ({
    page,
    request,
  }) => {
    await page.goto('/converter/convert-webp-to-jpg');

    await expect(
      page.getByRole('heading', {
        level: 2,
        name: 'When to convert WebP to JPG',
      })
    ).toBeVisible();

    await expect(
      page.getByRole('link', { name: 'compress the WebP instead' })
    ).toHaveAttribute('href', '/compressor/compress-webp');
    await expect(
      page.getByRole('link', { name: 'keep transparency with WebP to PNG' })
    ).toHaveAttribute('href', '/converter/convert-webp-to-png');

    const html = await (await request.get('/converter/convert-webp-to-jpg')).text();
    expect(html).toContain(
      '<link rel="canonical" href="https://tinycompressor.com/converter/convert-webp-to-jpg"'
    );

    await page.goto('/compressor/compress-webp');
    await expect(
      page.getByRole('link', { name: 'WebP to JPG Converter' }).first()
    ).toHaveAttribute('href', '/converter/convert-webp-to-jpg');
  });
});
