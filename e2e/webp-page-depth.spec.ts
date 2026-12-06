import path from 'path';

import { test, expect } from '@playwright/test';

const SAMPLE_WEBP = path.join(
  __dirname,
  '..',
  'public',
  'design',
  'webp-sample-photo-before.webp'
);

test.describe('WebP page depth', () => {
  test('shows proof, formats, measured examples and FAQ', async ({ page }) => {
    await page.goto('/compressor/compress-webp');

    await expect(
      page.getByRole('heading', { name: 'The same WebP, 53% lighter.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'WebP in, WebP out.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Real measurements, not estimates.' })
    ).toBeVisible();

    const slider = page.getByRole('slider', {
      name: 'Drag to compare the original and compressed WebP',
    });
    await expect(slider).toBeVisible();
    await slider.scrollIntoViewIfNeeded();
    const beforeValue = await slider.getAttribute('aria-valuenow');
    await slider.focus();
    await slider.press('ArrowRight');
    await expect(slider).not.toHaveAttribute(
      'aria-valuenow',
      beforeValue ?? ''
    );

    const images = page.locator('#before-after img');
    await expect(images).toHaveCount(2);
    await expect
      .poll(async () =>
        images.nth(0).evaluate((image: HTMLImageElement) => image.naturalWidth)
      )
      .toBe(1600);
    await expect
      .poll(async () =>
        images.nth(1).evaluate((image: HTMLImageElement) => image.naturalWidth)
      )
      .toBe(1600);

    await expect(page.locator('#size-examples tbody tr')).toHaveCount(5);
    await expect(page.locator('#faq details')).toHaveCount(12);
    await expect(
      page.getByText('400.4 KB → 186.5 KB · 53% smaller')
    ).toBeVisible();

    const proof = page.locator('#before-after');
    await expect(proof.getByText('Original · 400.4 KB')).toBeVisible();
    await expect(proof.getByText('Compressed · 186.5 KB')).toBeVisible();
    await expect(proof.getByText('189 ms')).toBeVisible();
    await expect(
      proof.getByRole('link', { name: 'JPG → WebP' })
    ).toHaveAttribute('href', '/converter/convert-jpg-to-webp');
    await expect(
      proof.getByRole('link', { name: 'PNG → WebP' })
    ).toHaveAttribute('href', '/converter/convert-png-to-webp');
    await expect(
      proof.getByRole('link', { name: 'WebP → JPG' })
    ).toHaveAttribute('href', '/converter/convert-webp-to-jpg');
  });

  test('reports the real output size and elapsed time after a run', async ({
    page,
  }) => {
    await page.goto('/compressor/compress-webp');
    await page
      .locator('input[type="file"]')
      .setInputFiles(SAMPLE_WEBP);
    await page.getByRole('button', { name: /Start Processing/i }).click();

    const results = page.locator('section[aria-labelledby="workspace-results-title"]');
    await expect(results.getByText(/400\.4 KB → \d+\.\d KB/)).toBeVisible({
      timeout: 30_000,
    });
    await expect(results.getByText(/^\d+ms$/)).toBeVisible();
  });

  test('localized WebP depth headings render', async ({ page }) => {
    await page.goto('/pt/compressor/compress-webp');
    await expect(
      page.getByRole('heading', { name: 'O mesmo WebP, 53% mais leve.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'WebP entra, WebP sai.' })
    ).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(12);

    await page.goto('/de/compressor/compress-webp');
    await expect(
      page.getByRole('heading', { name: 'Dasselbe WebP, 53 % leichter.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'WebP rein, WebP raus.' })
    ).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(12);
  });
});
