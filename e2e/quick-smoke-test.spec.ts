import { test, expect } from '@playwright/test';

/**
 * 快速冒烟测试 - 5分钟内完成
 * 测试关键页面和核心功能
 */

test.describe('快速冒烟测试', () => {
  test('Home页面加载正常', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('a[href*="/compressor"]').first()).toBeVisible();
    await expect(page.locator('a[href*="/converter"]').first()).toBeVisible();
  });

  test('Compressor导航页加载正常', async ({ page }) => {
    await page.goto('/compressor');
    await expect(page.locator('h1')).toBeVisible();
    
    // 卡片内可能有重复链接，按唯一 href 计数
    const links = await page
      .locator('a[href*="/compressor/compress-"]')
      .evaluateAll((elements) =>
        Array.from(
          new Set(
            elements
              .map((element) => element.getAttribute('href'))
              .filter((href): href is string => href !== null)
          )
        )
      );
    expect(links).toHaveLength(8);
  });

  test('Converter导航页加载正常', async ({ page }) => {
    await page.goto('/converter');
    await expect(page.locator('h1')).toBeVisible();

    const links = await page
      .locator('a[href*="/converter/convert-"]')
      .evaluateAll((elements) =>
        Array.from(
          new Set(
            elements
              .map((element) => element.getAttribute('href'))
              .filter((href): href is string => href !== null)
          )
        )
      );
    expect(links).toHaveLength(10);
  });

  test('PNG压缩器页面加载正常', async ({ page }) => {
    await page.goto('/compressor/compress-png');
    
    // 检查关键元素：文件输入由 workspaces 客户端组件渲染，
    // 不依赖结果面板里的拖拽文案（未上传文件时不存在）。
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('input[type="file"]').first()).toBeAttached();
    await expect(page.locator('#features')).toBeVisible();
    await expect(page.locator('#faq')).toBeVisible();
  });

  test('PNG to JPG转换器页面加载正常', async ({ page }) => {
    await page.goto('/converter/convert-png-to-jpg');
    
    // 检查关键元素：文件输入由 workspaces 客户端组件渲染，
    // 不依赖结果面板里的拖拽文案（未上传文件时不存在）。
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('input[type="file"]').first()).toBeAttached();
    await expect(page.locator('#features')).toBeVisible();
  });

  test('所有关键页面无JavaScript错误', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => {
      errors.push(error.message);
    });

    const criticalPages = [
      '/',
      '/compressor',
      '/converter',
      '/compressor/compress-png',
      '/converter/convert-png-to-jpg',
    ];

    for (const url of criticalPages) {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(500);
    }

    expect(errors.length).toBe(0);
  });

  test('所有关键页面无翻译key显示', async ({ page }) => {
    const criticalPages = [
      '/',
      '/compressor',
      '/converter',
      '/compressor/compress-png',
      '/converter/convert-png-to-jpg',
    ];

    for (const url of criticalPages) {
      await page.goto(url);
      const bodyText = await page.locator('body').textContent();
      
      // 不应该包含具体翻译 key（不能用通配正则，会误匹配 JSON-LD URL）
      expect(bodyText).not.toContain('hero.title');
      expect(bodyText).not.toContain('hero.subtitle');
      expect(bodyText).not.toContain('features.items.');
      expect(bodyText).not.toContain('operation.upload.');
      expect(bodyText).not.toContain('technicalPrinciples.items.');
      expect(bodyText).not.toContain('useCases.items.');
      expect(bodyText).not.toContain('faq.items.');
    }
  });
});




