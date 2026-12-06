import { test, expect } from '@playwright/test';

const ACCEPTANCE_PAGES = [
  '/pt',
  '/pt/tools',
  '/pt/compressor/compress-pdf',
  '/de',
  '/de/converter/convert-heic-to-jpg',
] as const;

const ENGLISH_RESIDUE =
  /No upload|No sign-up|No watermark|How to|Use the tool|At a glance|Open tool|Need a smaller/i;

test.describe('round 2 pt/de regressions', () => {
  test('acceptance pages contain no shared English UI residue', async ({
    page,
  }) => {
    for (const path of ACCEPTANCE_PAGES) {
      await page.goto(path);
      const text = await page.locator('body').innerText();
      expect(text, path).not.toMatch(ENGLISH_RESIDUE);
    }
  });

  test('English homepage H1 contains image compressor', async ({ page }) => {
    await page.goto('/');
    const h1 = await page.locator('h1').first().innerText();
    expect(h1.toLowerCase()).toContain('image compressor');
    await expect(page).toHaveTitle(/Free Online Image Compressor/i);
  });

  test('homepages and tools pages show indexable plus experimental counts', async ({
    page,
  }) => {
    for (const [path, label] of [
      ['/tools', '15 tools + 5 experimental'],
      ['/pt/tools', '15 ferramentas + 5 experimentais'],
      ['/de/tools', '15 Tools + 5 experimentell'],
      ['/', 'Browse all 15 tools + 5 experimental'],
      ['/pt', 'Ver todas as 15 ferramentas + 5 experimentais'],
      ['/de', 'Alle 15 Tools + 5 experimentell entdecken'],
    ] as const) {
      await page.context().clearCookies();
      await page.context().addCookies([
        {
          name: 'NEXT_LOCALE',
          value: 'en',
          url: 'http://localhost:3000',
        },
      ]);
      await page.goto(path);
      const text = await page.locator('body').innerText();
      expect(text, path).toContain(label);
    }
  });

  test('pt/de pages use the localized conjunction instead of English or', async ({
    page,
  }) => {
    for (const path of [
      '/pt/compressor/remove-pdf-metadata',
      '/de/compressor/remove-pdf-metadata',
      '/pt',
    ]) {
      await page.goto(path);
      const text = await page.locator('body').innerText();
      expect(text, path).not.toMatch(/\bor\b/i);
    }
  });

  test('pt pages use pt-BR metadata and label', async ({ page, request }) => {
    await page.goto('/pt');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(
      page.getByRole('button', { name: /Português \(BR\)/ })
    ).toBeVisible();

    const html = await (await request.get('/pt')).text();
    expect(html).toContain('<link rel="alternate" hrefLang="en"');
    expect(html).toContain('<link rel="alternate" hrefLang="pt-BR"');
    expect(html).toContain('<link rel="alternate" hrefLang="de"');
    expect(html).toContain('<link rel="alternate" hrefLang="x-default"');
    expect(html).not.toContain('<link rel="alternate" hrefLang="pt"');
  });

  test('pt/de remove-pdf-metadata pages are localized and indexable', async ({
    page,
    request,
  }) => {
    const cases = [
      {
        path: '/pt/compressor/remove-pdf-metadata',
        h1: 'Remover metadados de PDF',
        forbidden: /Remove metadata|Metadata found|Download clean PDF|Good to know/i,
      },
      {
        path: '/de/compressor/remove-pdf-metadata',
        h1: 'PDF-Metadaten entfernen',
        forbidden:
          /Remove metadata|Metadata found|Download clean PDF|Good to know/i,
      },
    ] as const;

    for (const entry of cases) {
      await page.goto(entry.path);
      await expect(
        page.getByRole('heading', { level: 1, name: entry.h1 })
      ).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        /index, follow/i
      );

      const body = await page.locator('body').innerText();
      expect(body.length).toBeGreaterThanOrEqual(800);
      expect(body).not.toMatch(entry.forbidden);

      const html = await (await request.get(entry.path)).text();
      expect(html).toContain(
        `<link rel="canonical" href="https://tinycompressor.com${entry.path}"`
      );
      expect(html).toContain('<link rel="alternate" hrefLang="en"');
      expect(html).toContain('<link rel="alternate" hrefLang="pt-BR"');
      expect(html).toContain('<link rel="alternate" hrefLang="de"');
      expect(html).toContain('<link rel="alternate" hrefLang="x-default"');
    }
  });

  test('sitemap lists 57 URLs including three remove-pdf-metadata locales', async ({
    request,
  }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (match) => match[1] ?? ''
    );

    expect(locations.length).toBe(57);
    expect(xml).toContain(
      'https://tinycompressor.com/compressor/remove-pdf-metadata'
    );
    expect(xml).toContain(
      'https://tinycompressor.com/pt/compressor/remove-pdf-metadata'
    );
    expect(xml).toContain(
      'https://tinycompressor.com/de/compressor/remove-pdf-metadata'
    );
  });

  test('sitemap lastmod comes from per-page dates, not one build timestamp', async ({
    request,
  }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(
      (match) => match[1] ?? ''
    );
    const lastmods = entries.map(
      (entry) => entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? ''
    );

    const presentLastmods = lastmods.filter(Boolean);
    expect(lastmods.length).toBe(57);
    expect(presentLastmods.length).toBeGreaterThan(0);
    for (const value of presentLastmods) {
      expect(value).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(new Set(presentLastmods).size).toBeGreaterThan(1);
  });

  test('HEIC H1 and first H2 are not identical', async ({ page }) => {
    for (const path of [
      '/converter/convert-heic-to-jpg',
      '/pt/converter/convert-heic-to-jpg',
      '/de/converter/convert-heic-to-jpg',
    ]) {
      await page.goto(path);
      const h1 = await page.locator('h1').first().innerText();
      const h2 = await page.locator('h2').first().innerText();
      expect(h1.trim(), path).not.toBe(h2.trim());
    }
  });

  test('experimental gif/bmp links stay reachable', async ({ page }) => {
    for (const path of [
      '/pt/compressor/compress-gif',
      '/pt/compressor/compress-bmp',
      '/de/compressor/compress-gif',
      '/de/compressor/compress-bmp',
    ]) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      const text = await page.locator('body').innerText();
      expect(text.toLowerCase()).toMatch(/experimental|experimentell/);
    }
  });
});
