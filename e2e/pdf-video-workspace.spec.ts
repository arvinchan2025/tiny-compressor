import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const PDF = path.join(__dirname, 'fixtures', 'test-document.pdf');
const VIDEO = path.join(__dirname, 'fixtures', 'test-video.webm');

test.describe('PDF workspace', () => {
  test('uploads, rebuilds, and downloads a PDF', async ({ page }) => {
    test.skip(!fs.existsSync(PDF), 'test-document.pdf fixture missing');

    await page.goto('/compressor/compress-pdf');

    await expect(
      page.getByRole('heading', { name: 'PDF workspace' })
    ).toBeVisible();
    await expect(page.getByText(/PDF up to 100 MB/).first()).toBeVisible();

    await page.locator('input[type="file"]').setInputFiles(PDF);
    await expect(
      page.getByText('test-document.pdf', { exact: true }).first()
    ).toBeVisible();
    await expect(page.getByText(/1 page/).first()).toBeVisible();

    // Defaults stay visible; the only PDF option lives in advanced settings.
    await expect(page.getByText('Defaults', { exact: true })).toBeVisible();
    await expect(page.getByText(/Metadata:/).first()).toBeVisible();
    await page.getByRole('button', { name: /Advanced settings/ }).click();
    const metadataCheckbox = page.getByRole('checkbox');
    await expect(metadataCheckbox).toBeChecked();
    await metadataCheckbox.uncheck();
    await expect(page.getByText('Custom', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Reset to defaults' }).click();
    await expect(page.getByText('Defaults', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Compress Now' }).click();
    await expect(page.getByText('Completed', { exact: true }).first()).toBeVisible({
      timeout: 30_000,
    });

    const downloadPromise = page.waitForEvent('download', { timeout: 20_000 });
    await page.getByRole('button', { name: 'Download', exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
  });
});

test.describe('Video workspace', () => {
  test('shows the preview and settings for a selected video', async ({ page }) => {
    test.skip(!fs.existsSync(VIDEO), 'test-video.webm fixture missing');

    await page.goto('/compressor/compress-video');

    await expect(
      page.getByRole('heading', { name: 'Video workspace' })
    ).toBeVisible();
    await expect(page.getByText(/up to 500 MB/)).toBeVisible();

    await page.locator('input[type="file"]').setInputFiles(VIDEO);
    await expect(
      page.getByText('test-video.webm', { exact: true }).first()
    ).toBeVisible();
    await expect(page.locator('video')).toBeVisible();

    await expect(
      page.getByRole('button', { name: 'Simple Compression' })
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'FFmpeg Compression' })
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Compress Video' })
    ).toBeVisible();

    await expect(page.getByText('Defaults', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'FFmpeg Compression' }).click();
    await expect(page.getByText('Custom', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Presets', exact: true })
    ).toHaveCount(0);

    await page.getByRole('button', { name: /Advanced settings/ }).click();
    await expect(
      page.getByRole('button', { name: 'Presets', exact: true })
    ).toBeVisible();

    await page.getByRole('button', { name: 'Reset to defaults' }).click();
    await expect(page.getByText('Defaults', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Simple Compression' })
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
