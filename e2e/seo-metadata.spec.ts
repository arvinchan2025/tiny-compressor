import { test, expect } from '@playwright/test';

test.describe('SEO metadata', () => {
  test('homepage has canonical, robots, og:image and JSON-LD', async ({ page }) => {
    await page.goto('/');

    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute(
      'href',
      /^https?:\/\/[^/]+\/?$/
    );

    const robots = page.locator('meta[name="robots"]');
    await expect(robots).toHaveAttribute('content', /index/i);

    const ogImage = page.locator('meta[property="og:image"]');
    await expect(ogImage).toHaveAttribute('content', /og-image\.jpg$/);

    const ogTitle = page.locator('meta[property="og:title"]');
    await expect(ogTitle).toHaveAttribute('content', /TinyCompressor/i);

    const jsonLd = page.locator('script[type="application/ld+json"]');
    expect(await jsonLd.count()).toBeGreaterThan(0);
  });

  test('tool page has absolute canonical and JSON-LD', async ({ page }) => {
    await page.goto('/compressor/compress-png');

    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute('href', /^https?:\/\/.+\/compressor\/compress-png$/);

    const robots = page.locator('meta[name="robots"]');
    await expect(robots).toHaveAttribute('content', /index/i);

    expect(await page.locator('script[type="application/ld+json"]').count()).toBeGreaterThan(0);
  });

  test('sitemap.xml and robots.txt are reachable (200)', async ({ page, request }) => {
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    const sitemapText = await sitemap.text();
    expect(sitemapText).toContain('<urlset');
    expect(sitemapText).toContain('/compressor/compress-png');

    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    const robotsText = await robots.text();
    expect(robotsText).toContain('Sitemap:');
    expect(robotsText.toLowerCase()).toContain('user-agent:');
  });

  test('static compressor route renders with page-specific metadata', async ({
    page,
  }) => {
    await page.goto('/compressor/compress-png');
    await expect(page).toHaveTitle(/PNG Compressor/i);
  });
});
