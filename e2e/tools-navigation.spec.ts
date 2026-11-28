import { test, expect } from '@playwright/test';

test.describe('Tools directory navigation', () => {
  test('header Tools menu links directly to a tool page', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // Wait until the home client island has hydrated before clicking the
    // header's client-side Tools button.
    await page
      .locator('#quick-compress[data-hydrated="true"]')
      .waitFor({ timeout: 30_000 });

    await page.getByRole('button', { name: 'Tools' }).click();
    const menu = page.locator('#tools-menu');
    await expect(menu).toBeVisible();

    await menu.getByRole('link', { name: /PNG Compressor/ }).click();
    await page.waitForURL('**/compressor/compress-png', { timeout: 30_000 });
    await expect(page.locator('h1')).toBeVisible();
  });

  test('/tools lists compression and conversion groups', async ({ page }) => {
    await page.goto('/tools', { waitUntil: 'domcontentloaded' });

    await expect(page.locator('h1')).toHaveText('Tools');
    await expect(page.locator('#compress')).toBeVisible();
    await expect(page.locator('#convert')).toBeVisible();

    const compressLinks = page.locator('#compress a[href^="/compressor/"]');
    const convertLinks = page.locator('#convert a[href^="/converter/"]');
    expect(await compressLinks.count()).toBeGreaterThanOrEqual(9);
    expect(await convertLinks.count()).toBeGreaterThanOrEqual(10);
  });
});
