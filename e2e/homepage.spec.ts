import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test('should load the homepage successfully', async ({ page }) => {
    await page.goto('/');
    
    // Check if the page loads without errors
    await expect(page).toHaveTitle(/TinyCompressor/);
    
    // Check if the main heading is visible
    await expect(page.getByRole('heading', { name: /smaller images/i })).toBeVisible();
  });

  test('should display language switcher', async ({ page }) => {
    await page.goto('/');
    
    // Check if language switcher is present
    const languageSwitcher = page.getByRole('button', { name: /language/i });
    await expect(languageSwitcher).toBeVisible();
  });

  test('should switch languages', async ({ page }) => {
    await page.goto('/');
    
    // Click on language switcher
    const languageSwitcher = page.getByRole('button', { name: /language/i });
    await languageSwitcher.click();
    
    // Scope assertions to the dropdown: the trigger also renders the current
    // language name, so a page-wide text lookup would hit strict mode.
    const languageMenu = page.getByRole('menu', { name: 'Language' });
    await expect(languageMenu.getByText('English')).toBeVisible();
    await expect(languageMenu.getByText('中文')).toBeVisible();
    await expect(languageMenu.getByText('Español')).toBeVisible();
    await expect(languageMenu.getByText('Deutsch')).toBeVisible();
    await expect(languageMenu.getByText('Français')).toBeVisible();
    await expect(languageMenu.getByText('العربية')).toBeVisible();
  });

  test('should display quick compress entry', async ({ page }) => {
    await page.goto('/');

    const quick = page.locator('#quick-compress');
    await expect(quick).toBeVisible();
    await expect(quick.getByText(/drop an image here/i)).toBeVisible();
    await expect(quick.locator('input[type="file"]')).toBeAttached();
    for (const format of ['JPG', 'PNG', 'WebP', 'AVIF']) {
      await expect(quick.getByText(format, { exact: true }).first()).toBeVisible();
    }
  });

  test('should display tool shelf and how-to cases', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: /one shelf\. every format\./i })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /common jobs, answered\./i })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /how do i compress a jpeg for the web\?/i })
    ).toBeVisible();
  });

  test('should display FAQ section', async ({ page }) => {
    await page.goto('/');

    await page.getByText(/questions, answered\./i).scrollIntoViewIfNeeded();

    await expect(
      page.getByText(/is tinycompressor really free\?/i)
    ).toBeVisible();
    await expect(
      page.getByText(/which image formats can i compress\?/i)
    ).toBeVisible();
  });

  test('should display footer links', async ({ page }) => {
    await page.goto('/');
    
    // Scroll to footer
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
    
    // Check if footer links are visible
    await expect(page.getByRole('link', { name: /privacy policy/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /terms of service/i })).toBeVisible();
  });
});


