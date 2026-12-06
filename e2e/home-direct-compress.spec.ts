import path from 'path';
import { test, expect } from '@playwright/test';

const PNG = path.join(__dirname, 'fixtures', 'test-image.png');
const JPG = path.join(__dirname, 'fixtures', 'test-small.jpg');

test.describe('首页直传压缩入口', () => {
  test('单张 PNG 在首页原地压缩并出现下载入口', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await page
      .locator('#quick-compress[data-hydrated="true"]')
      .waitFor({ timeout: 30_000 });
    const quick = page.locator('#quick-compress');
    const input = quick.locator('input[type="file"]');
    await expect(input).toBeAttached();
    await input.setInputFiles(PNG);

    const compress = quick.getByRole('button', { name: 'Compress image' });
    await expect(compress).toBeVisible({ timeout: 30_000 });
    await compress.click();

    const download = quick.getByRole('button', { name: /Download PNG/i });
    await expect(download).toBeVisible({ timeout: 120_000 });
    await expect(quick.getByText(/% smaller/i).first()).toBeVisible();
    await expect(page).toHaveURL(/\/$|\/en$|\/pt$|\/de$/);
  });

  test('同格式多文件交给完整 workspace', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await page
      .locator('#quick-compress[data-hydrated="true"]')
      .waitFor({ timeout: 30_000 });
    const input = page.locator('#quick-compress input[type="file"]');
    await expect(input).toBeAttached();
    await input.setInputFiles([PNG, PNG]);

    await page.waitForURL('**/compressor/compress-png', { timeout: 30_000 });
    await expect(page.getByText('test-image.png').first()).toBeVisible();
  });

  test('混合格式在同一入口被拦截，不跳转到错误工具', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await page
      .locator('#quick-compress[data-hydrated="true"]')
      .waitFor({ timeout: 30_000 });
    const input = page.locator('#quick-compress input[type="file"]');
    await expect(input).toBeAttached();
    await input.setInputFiles([JPG, PNG]);

    await expect(
      page
        .locator('#quick-compress')
        .getByRole('alert')
        .filter({ hasText: 'same format' })
    ).toBeVisible();
    await expect(page).toHaveURL(/\/$|\/en$|\/pt$|\/de$/);
  });
});
