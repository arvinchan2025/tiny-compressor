import { test, expect } from '@playwright/test';

/**
 * 全站页面冒烟测试
 * 确保所有页面能正常加载，无JavaScript错误，翻译正常显示
 */

// 所有需要测试的页面
const pages = {
  home: '/',
  
  // 导航页
  compressorNav: '/compressor',
  converterNav: '/converter',
  
  // 压缩器功能页（6个）
  compressPng: '/compressor/compress-png',
  compressJpeg: '/compressor/compress-jpeg',
  compressWebp: '/compressor/compress-webp',
  compressAvif: '/compressor/compress-avif',
  compressGif: '/compressor/compress-gif',
  compressBmp: '/compressor/compress-bmp',
  
  // 转换器功能页（10个）
  pngToJpg: '/converter/convert-png-to-jpg',
  pngToWebp: '/converter/convert-png-to-webp',
  pngToAvif: '/converter/convert-png-to-avif',
  jpgToPng: '/converter/convert-jpg-to-png',
  jpgToWebp: '/converter/convert-jpg-to-webp',
  jpgToAvif: '/converter/convert-jpg-to-avif',
  webpToPng: '/converter/convert-webp-to-png',
  webpToJpg: '/converter/convert-webp-to-jpg',
  webpToAvif: '/converter/convert-webp-to-avif',
  heicToJpg: '/converter/convert-heic-to-jpg',
};

test.describe('全站页面冒烟测试', () => {
  // 测试每个页面
  Object.entries(pages).forEach(([name, url]) => {
    test(`${name} - 页面加载正常`, async ({ page }) => {
      // 监听控制台错误
      const consoleErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });

      // 监听页面错误
      const pageErrors: Error[] = [];
      page.on('pageerror', (error) => {
        pageErrors.push(error);
      });

      // 访问页面
      const response = await page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout: 60000,
      });

      // 1. 检查HTTP状态
      expect(response?.status()).toBe(200);

      // 2. 检查页面标题存在
      const title = await page.title();
      expect(title).toBeTruthy();
      expect(title.length).toBeGreaterThan(0);

      // 3. 检查没有JavaScript错误
      expect(pageErrors.length).toBe(0);
      
      // 4. 检查没有严重的控制台错误
      const criticalErrors = consoleErrors.filter(err => 
        err.includes('SyntaxError') || 
        err.includes('ReferenceError') ||
        err.includes('TypeError')
      );
      expect(criticalErrors.length).toBe(0);

      // 5. 检查主要内容元素存在
      const h1 = await page.locator('h1').first();
      await expect(h1).toBeVisible();

      // 6. 检查没有显示翻译key（如 "hero.title"）
      const h1Text = await h1.textContent();
      expect(h1Text).not.toContain('hero.');
      expect(h1Text).not.toContain('features.');
      expect(h1Text).not.toContain('operation.');
    });
  });
});

test.describe('导航页特定测试', () => {
  test('Compressor导航页 - 显示8个工具', async ({ page }) => {
    await page.goto('/compressor');

    // 卡片内可能有多个链接，按唯一 href 校验，避免重复计数。
    const hrefs = await page
      .locator('a[href*="/compressor/compress-"]')
      .evaluateAll((elements) =>
        Array.from(
          new Set(
            elements
              .map((element) => element.getAttribute('href'))
              .filter((href): href is string => href !== null)
          )
        ).sort()
      );

    expect(hrefs).toEqual(
      [
        '/compressor/compress-avif',
        '/compressor/compress-bmp',
        '/compressor/compress-gif',
        '/compressor/compress-jpeg',
        '/compressor/compress-pdf',
        '/compressor/compress-png',
        '/compressor/compress-video',
        '/compressor/compress-webp',
      ].sort()
    );
  });

  test('Converter导航页 - 显示10个工具', async ({ page }) => {
    await page.goto('/converter');

    const hrefs = await page
      .locator('a[href*="/converter/convert-"]')
      .evaluateAll((elements) =>
        Array.from(
          new Set(
            elements
              .map((element) => element.getAttribute('href'))
              .filter((href): href is string => href !== null)
          )
        ).sort()
      );

    expect(hrefs).toEqual(
      [
        '/converter/convert-heic-to-jpg',
        '/converter/convert-jpg-to-avif',
        '/converter/convert-jpg-to-png',
        '/converter/convert-jpg-to-webp',
        '/converter/convert-png-to-avif',
        '/converter/convert-png-to-jpg',
        '/converter/convert-png-to-webp',
        '/converter/convert-webp-to-avif',
        '/converter/convert-webp-to-jpg',
        '/converter/convert-webp-to-png',
      ].sort()
    );
  });
});

test.describe('功能页特定测试', () => {
  test('压缩器功能页 - 包含所有必需sections', async ({ page }) => {
    await page.goto('/compressor/compress-png');
    
    // 检查必需的sections（按语义 id，避免依赖各语言标题内容）
    await expect(page.locator('h1')).toBeVisible(); // Hero
    await expect(page.locator('#tool')).toBeVisible(); // Interactive tool
    await expect(page.locator('#how-to')).toBeVisible(); // How-to steps
    await expect(page.locator('#features')).toBeVisible(); // Features
    await expect(page.locator('#technical')).toBeVisible(); // Technical Principles
    await expect(page.locator('#use-cases')).toBeVisible(); // Use Cases
    await expect(page.locator('#faq')).toBeVisible(); // FAQ
  });

  test('转换器功能页 - 包含所有必需sections', async ({ page }) => {
    await page.goto('/converter/convert-png-to-jpg');

    // 检查必需的sections（按语义 id，避免依赖各语言标题内容）
    await expect(page.locator('h1')).toBeVisible(); // Hero
    await expect(page.locator('#tool')).toBeVisible(); // Interactive tool
    await expect(page.locator('#how-to')).toBeVisible(); // How-to steps
    await expect(page.locator('#features')).toBeVisible(); // Features
    await expect(page.locator('#technical')).toBeVisible(); // Technical Principles
    await expect(page.locator('#use-cases')).toBeVisible(); // Use Cases
    await expect(page.locator('#faq')).toBeVisible(); // FAQ
  });
});

test.describe('UI一致性测试', () => {
  test('页面不会把 CSS 当作脚本加载', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();

    // R-17 回归：构建分包不能把 CSS 并入 rootMainFiles。
    expect(await page.locator('script[src*=".css"]').count()).toBe(0);
    expect(
      consoleErrors.filter(
        (message) =>
          message.includes('MIME type') || message.includes('text/css')
      )
    ).toHaveLength(0);
  });

  test('所有页面使用统一的Hero字体大小', async ({ page }) => {
    const pagesToTest = [
      '/',
      '/compressor',
      '/converter',
      '/compressor/compress-png',
      '/converter/convert-png-to-jpg',
    ];

    for (const url of pagesToTest) {
      await page.goto(url);
      const h1 = await page.locator('h1').first();
      
      // 检查h1存在且可见
      await expect(h1).toBeVisible();
      
      // 检查字体大小类（旧页面 text-4xl/5xl；首页使用 display-hero/xxl）
      const className = await h1.getAttribute('class');
      expect(className).toMatch(/text-(display-hero|display-section|display-xxl|4xl|5xl)/);
    }
  });

  test('所有导航页CTA Section使用品牌背景', async ({ page }) => {
    const navPages = ['/compressor', '/converter'];

    for (const url of navPages) {
      await page.goto(url);

      // 检查CTA section存在
      const ctaSection = await page.locator('section').filter({
        has: page.locator('h2').filter({ hasText: /ready|start|get/i })
      }).first();

      await expect(ctaSection).toBeVisible();

      // 7h: hub CTA 已由蓝紫渐变迁移为 Kraken 品牌紫实底
      const className = await ctaSection.getAttribute('class');
      expect(className).toContain('bg-brand');
    }
  });
});

test.describe('翻译完整性测试', () => {
  test('所有页面没有显示翻译key', async ({ page }) => {
    const pagesToTest = Object.values(pages);

    for (const url of pagesToTest) {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(250);

      // 获取页面文本内容
      const bodyText = await page.locator('body').textContent();
      
      // 检查是否包含翻译key模式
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




