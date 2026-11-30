import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const PNG = path.join(__dirname, 'fixtures', 'test-image.png');
const JPG = path.join(__dirname, 'fixtures', 'test-image.jpg');
const WEBP = path.join(__dirname, 'fixtures', 'test-image.webp');
const PDF = path.join(__dirname, 'fixtures', 'test-document.pdf');

test.describe('Dedicated tool format gating', () => {
  test.beforeEach(() => {
    test.skip(!fs.existsSync(PNG), 'test-image.png fixture missing');
    test.skip(!fs.existsSync(JPG), 'test-image.jpg fixture missing');
    test.skip(!fs.existsSync(WEBP), 'test-image.webp fixture missing');
  });

  test('WebP compressor limits the picker and routes a PNG to the PNG tool', async ({
    page,
  }) => {
    await page.goto('/compressor/compress-webp');

    const input = page.locator('input[type="file"]');
    await expect(input).toHaveAttribute('accept', /image\/webp/);

    await input.setInputFiles(PNG);

    const notice = page
      .locator('[role="alert"]')
      .filter({ hasText: 'Format not accepted' });
    await expect(notice).toBeVisible();
    await expect(notice).toContainText(
      '“test-image.png” is not a WebP file.'
    );

    const guide = notice.getByRole('link', {
      name: /Open the PNG compressor/,
    });
    await expect(guide).toHaveAttribute('href', '/compressor/compress-png');
    await expect(page.getByText('test-image.png', { exact: true })).toHaveCount(
      0
    );

    await input.setInputFiles(WEBP);
    await expect(
      page.getByText('test-image.webp', { exact: true }).first()
    ).toBeVisible();
    await expect(notice).toBeHidden();
  });

  test('PNG to JPG converter routes WebP and JPG inputs to the right tools', async ({
    page,
  }) => {
    await page.goto('/converter/convert-png-to-jpg');
    const input = page.locator('input[type="file"]');

    await input.setInputFiles(WEBP);
    const webpNotice = page
      .locator('[role="alert"]')
      .filter({ hasText: 'Format not accepted' });
    await expect(webpNotice).toBeVisible();
    await expect(
      webpNotice.getByRole('link', {
        name: /Open the WebP to JPG converter/,
      })
    ).toHaveAttribute('href', '/converter/convert-webp-to-jpg');

    await input.setInputFiles(JPG);
    const jpgNotice = page
      .locator('[role="alert"]')
      .filter({ hasText: 'Format not accepted' });
    await expect(jpgNotice).toBeVisible();
    await expect(
      jpgNotice.getByRole('link', { name: /Open the JPEG compressor/ })
    ).toHaveAttribute('href', '/compressor/compress-jpeg');
  });

  test('resize keeps accepting any supported image', async ({ page }) => {
    await page.goto('/compressor/resize');
    const input = page.locator('input[type="file"]');
    await expect(input).toHaveAttribute('accept', 'image/*');

    await input.setInputFiles(PNG);
    await expect(
      page.getByText('test-image.png', { exact: true }).first()
    ).toBeVisible();
  });

  test('video workspace rejects a non-video file and offers the tool index', async ({
    page,
  }) => {
    test.skip(!fs.existsSync(PDF), 'test-document.pdf fixture missing');

    await page.goto('/compressor/compress-video');
    await page.locator('[data-hydrated="true"]').waitFor();
    await page.locator('input[type="file"]').setInputFiles(PDF);

    const alert = page.getByRole('alert').filter({
      hasText: /Unsupported video format/,
    });
    await expect(alert).toBeVisible();
    await expect(
      alert.getByRole('link', { name: /Browse all tools/ })
    ).toHaveAttribute('href', '/tools');
    await expect(page.getByText('test-document.pdf', { exact: true })).toHaveCount(
      0
    );
  });

  test('PDF and video pages link rejected images to the matching compressor', async ({
    page,
  }) => {
    await page.goto('/compressor/compress-pdf');
    await page.locator('[data-hydrated="true"]').waitFor();
    await page.locator('input[type="file"]').setInputFiles(PNG);
    const pdfAlert = page.getByRole('alert').filter({
      hasText: /Please upload a PDF file/,
    });
    await expect(pdfAlert).toBeVisible();
    await expect(
      pdfAlert.getByRole('link', { name: /Open the PNG compressor/ })
    ).toHaveAttribute('href', '/compressor/compress-png');

    await page.goto('/compressor/compress-video');
    await page.locator('[data-hydrated="true"]').waitFor();
    await page.locator('input[type="file"]').setInputFiles(PNG);
    const videoAlert = page.getByRole('alert').filter({
      hasText: /Unsupported video format/,
    });
    await expect(videoAlert).toBeVisible();
    await expect(
      videoAlert.getByRole('link', { name: /Open the PNG compressor/ })
    ).toHaveAttribute('href', '/compressor/compress-png');
  });
});
