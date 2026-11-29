import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const PNG = path.join(__dirname, 'fixtures', 'test-image.png');
const JPG = path.join(__dirname, 'fixtures', 'test-small.jpg');

async function upload(page: import('@playwright/test').Page, file: string) {
  await page.locator('input[type="file"]').setInputFiles(file);
  await expect(
    page.getByText(path.basename(file), { exact: true }).first()
  ).toBeVisible({ timeout: 15_000 });
}

test.describe('Default and advanced settings', () => {
  test.beforeEach(() => {
    test.skip(!fs.existsSync(PNG), 'test-image.png fixture missing');
    test.skip(!fs.existsSync(JPG), 'test-small.jpg fixture missing');
  });

  test('JPEG keeps quality visible and puts dimensions/metadata behind advanced', async ({
    page,
  }) => {
    await page.goto('/compressor/compress-jpeg');
    await upload(page, JPG);

    await expect(page.getByText('Defaults', { exact: true })).toBeVisible();
    await expect(page.locator('#workspace-quality')).toBeVisible();
    await expect(page.locator('#workspace-max-dimension')).toHaveCount(0);

    await page.getByRole('button', { name: /Advanced settings/ }).click();
    await expect(page.locator('#workspace-max-dimension')).toBeVisible();
    await expect(page.getByText('Keep Metadata', { exact: true })).toBeVisible();

    await page.locator('#workspace-quality').fill('91');
    await expect(page.getByText('Custom', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Reset to defaults' }).click();
    await expect(page.getByText('Defaults', { exact: true })).toBeVisible();
    await expect(page.locator('#workspace-quality')).toHaveValue('80');
  });

  test('PNG hides the inapplicable quality slider and shows a lossless summary', async ({
    page,
  }) => {
    await page.goto('/compressor/compress-png');
    await upload(page, PNG);

    await expect(page.getByText('Lossless', { exact: true })).toBeVisible();
    await expect(page.locator('#workspace-quality')).toHaveCount(0);
    await expect(page.locator('#workspace-max-dimension')).toHaveCount(0);

    await page.getByRole('button', { name: /Advanced settings/ }).click();
    await expect(page.locator('#workspace-max-dimension')).toBeVisible();
    await expect(page.locator('#workspace-quality')).toHaveCount(0);
  });

  test('resize keeps max dimension visible and reveals quality in advanced', async ({
    page,
  }) => {
    await page.goto('/compressor/resize');
    await upload(page, PNG);

    await expect(page.locator('#workspace-max-dimension')).toBeVisible();
    await expect(page.getByText('1920px', { exact: false }).first()).toBeVisible();
    await expect(page.locator('#workspace-quality')).toHaveCount(0);

    await page.getByRole('button', { name: /Advanced settings/ }).click();
    await expect(page.locator('#workspace-quality')).toBeVisible();
  });
});
