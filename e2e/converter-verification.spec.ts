import { test, expect } from '@playwright/test';

// Mirrors config/tools/definitions/converter.ts ROUTE_VERIFIED_PAIRS.
// Kept in sync by the SEO validation script; adjust both together.
const ROUTE_VERIFIED = [
  'convert-jpg-to-png',
  'convert-jpg-to-webp',
  'convert-png-to-jpg',
  'convert-png-to-webp',
  'convert-webp-to-jpg',
  'convert-webp-to-png',
];

const EXCLUDED = [
  'convert-heic-to-jpg',
  'convert-jpg-to-avif',
  'convert-png-to-avif',
  'convert-webp-to-avif',
];

test.describe('converter SEO/indexability', () => {
  for (const slug of ROUTE_VERIFIED) {
    test(`${slug} is indexable with JSON-LD`, async ({ page }) => {
      await page.goto(`/converter/${slug}`);

      const robots = page.locator('meta[name="robots"]');
      await expect(robots).toHaveAttribute('content', /index/i);

      expect(await page.locator('script[type="application/ld+json"]').count()).toBeGreaterThan(0);

      const canonical = page.locator('link[rel="canonical"]');
      await expect(canonical).toHaveAttribute('href', /\/converter\/convert-\w+-to-\w+$/);
    });
  }

  test('sitemap lists verified converters and excludes AVIF/HEIC pairs', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);
    const text = await res.text();

    for (const slug of ROUTE_VERIFIED) {
      expect(text).toContain(`/converter/${slug}`);
    }
    for (const slug of EXCLUDED) {
      expect(text).not.toContain(`/converter/${slug}`);
    }
  });
});
