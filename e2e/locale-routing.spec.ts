import { test, expect } from '@playwright/test';

const switchCases = [
  ['/pt/compressor/compress-video', 'Português', 'English', '/compressor/compress-video'],
  ['/de/converter/convert-heic-to-jpg', 'Deutsch', 'English', '/converter/convert-heic-to-jpg'],
  ['/compressor/compress-video', 'English', 'Deutsch', '/de/compressor/compress-video'],
] as const;

const ASSET_PREFIXES = [
  '/_next',
  '/fonts',
  '/favicon',
  '/apple-touch',
  '/site.webmanifest',
  '/og-image',
  '/design',
];

function localizedPath(locale: string, path: string): string {
  return locale === 'en' ? path || '/' : `/${locale}${path}`;
}

test.describe('locale routing consistency', () => {
  for (const [path, current, target, expected] of switchCases) {
    test(`language switcher ${path} -> ${target}`, async ({ page }) => {
      await page.goto(path);
      await page.getByRole('button', { name: `Language: ${current}` }).click();
      await page.getByRole('menuitem', { name: new RegExp(target) }).click();
      await expect(page).toHaveURL(
        new RegExp(`${expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)
      );
    });
  }

  test('localized pages keep internal links in their own locale', async ({
    page,
  }) => {
    for (const locale of ['de', 'pt']) {
      await page.goto(localizedPath(locale, '/compressor/compress-video'));
      const hrefs = await page.locator('a[href^="/"]').evaluateAll((els) =>
        els.map((el) => el.getAttribute('href') ?? '')
      );
      const leaks = hrefs.filter(
        (href) =>
          !ASSET_PREFIXES.some((prefix) => href.startsWith(prefix)) &&
          !href.startsWith(`/${locale}`)
      );
      expect(leaks, `${locale} page links outside its locale`).toEqual([]);
    }
  });

  test('canonical and hreflang are self-consistent', async ({ request }) => {
    const pt = await request.get('/pt/compressor/compress-video');
    const ptHtml = await pt.text();
    expect(ptHtml).toContain(
      '<link rel="canonical" href="https://tinycompressor.com/pt/compressor/compress-video"'
    );
    expect(ptHtml).toContain(
      '<link rel="alternate" hrefLang="en" href="https://tinycompressor.com/compressor/compress-video"'
    );
    expect(ptHtml).toContain(
      '<link rel="alternate" hrefLang="pt-BR" href="https://tinycompressor.com/pt/compressor/compress-video"'
    );
    expect(ptHtml).toContain(
      '<link rel="alternate" hrefLang="de" href="https://tinycompressor.com/de/compressor/compress-video"'
    );
    expect(ptHtml).toContain('<link rel="alternate" hrefLang="x-default"');
    expect(ptHtml).not.toContain('<link rel="alternate" hrefLang="es"');

    const deHeic = await request.get('/de/converter/convert-heic-to-jpg');
    const deHtml = await deHeic.text();
    expect(deHtml).toContain('<meta name="robots" content="index, follow"');
    expect(deHtml).toContain(
      '<link rel="canonical" href="https://tinycompressor.com/de/converter/convert-heic-to-jpg"'
    );
    expect(deHtml).toContain(
      '<link rel="alternate" hrefLang="pt-BR" href="https://tinycompressor.com/pt/converter/convert-heic-to-jpg"'
    );

    const enHeic = await request.get('/converter/convert-heic-to-jpg');
    const enHtml = await enHeic.text();
    expect(enHtml).toContain(
      '<link rel="canonical" href="https://tinycompressor.com/converter/convert-heic-to-jpg"'
    );
    expect(enHtml).toContain('<meta name="robots" content="index, follow"');
    expect(enHtml).toContain(
      '<link rel="alternate" hrefLang="de" href="https://tinycompressor.com/de/converter/convert-heic-to-jpg"'
    );
  });
});
