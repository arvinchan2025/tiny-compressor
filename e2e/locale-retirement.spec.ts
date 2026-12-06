import { test, expect } from '@playwright/test';

const RETIRED_SAMPLES = [
  ['/es/converter/convert-webp-to-jpg', '/converter/convert-webp-to-jpg'],
  ['/zh/compressor/compress-pdf', '/compressor/compress-pdf'],
  ['/fr/compressor/compress-webp', '/compressor/compress-webp'],
  ['/ar/converter/convert-heic-to-jpg', '/converter/convert-heic-to-jpg'],
  ['/ja/compressor/resize', '/compressor/resize'],
  ['/ko/tools', '/tools'],
  ['/ru/converter/convert-jpg-to-webp', '/converter/convert-jpg-to-webp'],
  ['/it/compressor/compress-jpeg', '/compressor/compress-jpeg'],
  ['/es/compressor', '/compressor'],
  ['/fr', '/'],
] as const;

const RETIRED_PREFIXES = ['/zh', '/es', '/fr', '/ar', '/ja', '/ko', '/ru', '/it'];

test.describe('retired locales', () => {
  for (const [oldPath, expectedPath] of RETIRED_SAMPLES) {
    test(`${oldPath} 301s to ${expectedPath}`, async ({ request }) => {
      const response = await request.get(oldPath, { maxRedirects: 0 });

      expect(response.status()).toBe(301);
      const location = response.headers()['location'];
      expect(location).toBeTruthy();
      expect(new URL(location as string, 'http://localhost:3000').pathname).toBe(
        expectedPath
      );
    });
  }

  test('keeps the query string when stripping a retired prefix', async ({
    request,
  }) => {
    const response = await request.get('/es/compressor/compress-webp?from=test', {
      maxRedirects: 0,
    });

    expect(response.status()).toBe(301);
    const location = response.headers()['location'];
    const url = new URL(location as string, 'http://localhost:3000');
    expect(url.pathname).toBe('/compressor/compress-webp');
    expect(url.search).toBe('?from=test');
  });

  test('keeps only en, pt, and de in hreflang', async ({ request }) => {
    const ptHtml = await (await request.get('/pt/compressor/compress-video')).text();

    expect(ptHtml).toContain('<link rel="alternate" hrefLang="en"');
    expect(ptHtml).toContain('<link rel="alternate" hrefLang="pt-BR"');
    expect(ptHtml).toContain('<link rel="alternate" hrefLang="de"');
    expect(ptHtml).toContain('<link rel="alternate" hrefLang="x-default"');
    for (const retired of ['zh', 'es', 'fr', 'ar', 'ja', 'ko', 'ru', 'it']) {
      expect(ptHtml).not.toContain(`<link rel="alternate" hrefLang="${retired}"`);
    }

    const enHtml = await (await request.get('/compressor/compress-webp')).text();
    expect(enHtml).toContain('<link rel="alternate" hrefLang="pt-BR"');
    expect(enHtml).toContain('<link rel="alternate" hrefLang="de"');
    expect(enHtml).not.toContain('<link rel="alternate" hrefLang="es"');
  });

  test('sitemap drops retired locales', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (match) => match[1] ?? ''
    );

    expect(locations.length).toBe(57);
    for (const prefix of RETIRED_PREFIXES) {
      expect(
        locations.filter((url) =>
          new URL(url).pathname.startsWith(`${prefix}/`)
        )
      ).toEqual([]);
    }
    expect(xml).toContain('https://tinycompressor.com/compressor/compress-webp');
    expect(xml).toContain('https://tinycompressor.com/pt/compressor/compress-webp');
    expect(xml).toContain('https://tinycompressor.com/de/compressor/compress-webp');
  });

  test('language switcher offers only the three kept locales', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Language: English' }).click();

    const items = page.getByRole('menuitem');
    await expect(items).toHaveCount(3);
    await expect(items.filter({ hasText: 'English' })).toHaveCount(1);
    await expect(items.filter({ hasText: 'Português' })).toHaveCount(1);
    await expect(items.filter({ hasText: 'Deutsch' })).toHaveCount(1);
    await expect(items.filter({ hasText: 'Español' })).toHaveCount(0);
  });

  test('robots.txt does not disallow retired locale prefixes', async ({
    request,
  }) => {
    const robots = await (await request.get('/robots.txt')).text();

    for (const prefix of RETIRED_PREFIXES) {
      expect(robots.toLowerCase()).not.toContain(`disallow: ${prefix}`);
    }
  });

  test('kept locale pages still render in their language', async ({ request }) => {
    const pt = await request.get('/pt/compressor/compress-webp');
    expect(pt.status()).toBe(200);
    expect(await pt.text()).toContain('lang="pt-BR"');

    const de = await request.get('/de/compressor/compress-webp');
    expect(de.status()).toBe(200);
    expect(await de.text()).toContain('lang="de"');
  });
});
