import path from 'path';
import { test, expect } from '@playwright/test';

const PNG = path.join(__dirname, 'fixtures', 'test-image.png');
const JPG = path.join(__dirname, 'fixtures', 'test-small.jpg');

test.describe('首页直传压缩入口', () => {
  test('PNG 上传后进入 PNG 压缩器并保留文件', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const input = page.locator('div[role="button"] input[type="file"]');
    await expect(input).toBeAttached();
    await input.setInputFiles(PNG);

    await page.waitForURL('**/compressor/compress-png', { timeout: 30_000 });
    await expect(page.getByText('test-image.png').first()).toBeVisible();
  });

  test('混合格式在同一入口被拦截，不跳转到错误工具', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const input = page.locator('div[role="button"] input[type="file"]');
    await expect(input).toBeAttached();
    await input.setInputFiles([JPG, PNG]);

    await expect(
      page.getByRole('alert').filter({ hasText: 'same format' })
    ).toBeVisible();
    await expect(page).toHaveURL(/\/$|\/en$/);
  });
});
