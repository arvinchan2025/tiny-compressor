import { test, expect, type Page } from '@playwright/test';

/**
 * 功能页详细测试。
 * 断言当前 tool-page shell 的结构：HowTo → Specs → FAQ → Related。
 */

const compressors = [
  { format: 'png', name: 'PNG', url: '/compressor/compress-png' },
  { format: 'jpeg', name: 'JPEG', url: '/compressor/compress-jpeg' },
  { format: 'webp', name: 'WebP', url: '/compressor/compress-webp' },
  { format: 'avif', name: 'AVIF', url: '/compressor/compress-avif' },
  { format: 'gif', name: 'GIF', url: '/compressor/compress-gif' },
  { format: 'bmp', name: 'BMP', url: '/compressor/compress-bmp' },
];

const converters = [
  { name: 'PNG to JPG', url: '/converter/convert-png-to-jpg', source: 'PNG', target: 'JPG' },
  { name: 'PNG to WebP', url: '/converter/convert-png-to-webp', source: 'PNG', target: 'WebP' },
  { name: 'PNG to AVIF', url: '/converter/convert-png-to-avif', source: 'PNG', target: 'AVIF' },
  { name: 'JPG to PNG', url: '/converter/convert-jpg-to-png', source: 'JPG', target: 'PNG' },
  { name: 'JPG to WebP', url: '/converter/convert-jpg-to-webp', source: 'JPG', target: 'WebP' },
  { name: 'JPG to AVIF', url: '/converter/convert-jpg-to-avif', source: 'JPG', target: 'AVIF' },
  { name: 'WebP to PNG', url: '/converter/convert-webp-to-png', source: 'WebP', target: 'PNG' },
  { name: 'WebP to JPG', url: '/converter/convert-webp-to-jpg', source: 'WebP', target: 'JPG' },
  { name: 'WebP to AVIF', url: '/converter/convert-webp-to-avif', source: 'WebP', target: 'AVIF' },
  { name: 'HEIC to JPG', url: '/converter/convert-heic-to-jpg', source: 'HEIC', target: 'JPG' },
];

function sourcePattern(source: string): RegExp {
  return source === 'JPG' ? /JPG|JPEG/i : new RegExp(source, 'i');
}

async function expectToolSections(page: Page): Promise<void> {
  await expect(page.locator('#how-to')).toBeVisible();
  await expect(page.locator('#specs')).toBeVisible();
  await expect(page.locator('#faq')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: /related tools|explore more tools|more tools/i })
  ).toBeVisible();
}

async function expectUploadArea(page: Page): Promise<void> {
  await expect(page.locator('input[type="file"]').first()).toBeAttached();
  await expect(
    page
      .locator('#tool')
      .getByText(/drop files here|browse|choose/i)
      .first()
  ).toBeVisible();
}

test.describe('压缩器页面测试', () => {
  compressors.forEach(({ name, url }) => {
    test(`${name}压缩器 - 完整性检查`, async ({ page }) => {
      await page.goto(url);

      const h1 = page.locator('h1').first();
      await expect(h1).toBeVisible();
      expect((await h1.textContent()) ?? '').toContain(name);

      await expectUploadArea(page);
      await expectToolSections(page);
    });
  });
});

test.describe('转换器页面测试', () => {
  converters.forEach(({ name, url, source, target }) => {
    test(`${name}转换器 - 完整性检查`, async ({ page }) => {
      await page.goto(url);

      const h1 = page.locator('h1').first();
      await expect(h1).toBeVisible();
      const h1Text = (await h1.textContent()) ?? '';
      expect(h1Text).toMatch(sourcePattern(source));
      expect(h1Text).toMatch(new RegExp(target, 'i'));

      if (name === 'HEIC to JPG') {
        await expect(
          page
            .getByText(/does not bundle a HEIC decoder|not available/i)
            .first()
        ).toBeVisible();
      } else {
        await expectUploadArea(page);
      }

      await expectToolSections(page);
    });
  });
});

test.describe('UI一致性详细测试', () => {
  test('所有页面都有可见页头和单一 H1', async ({ page }) => {
    const pagesToTest = [
      '/compressor',
      '/converter',
      '/compressor/compress-png',
      '/converter/convert-png-to-jpg',
    ];

    for (const url of pagesToTest) {
      await page.goto(url);

      await expect(page.locator('header').first()).toBeVisible();
      await expect(page.locator('h1').first()).toBeVisible();
      expect(await page.locator('h1').count()).toBe(1);
    }
  });

  test('所有导航页工具卡片使用统一 card-surface', async ({ page }) => {
    const navPages = ['/compressor', '/converter'];

    for (const url of navPages) {
      await page.goto(url);

      const cards = page.locator('main article.card-surface');
      expect(await cards.count()).toBeGreaterThan(0);

      const className = (await cards.first().getAttribute('class')) ?? '';
      expect(className).toContain('card-surface');
    }
  });

  test('所有页面 Section 标题使用统一字号 token', async ({ page }) => {
    const pagesToTest = [
      '/compressor',
      '/converter',
      '/compressor/compress-png',
      '/converter/convert-png-to-jpg',
    ];

    for (const url of pagesToTest) {
      await page.goto(url);

      const h2Elements = await page.locator('h2').all();
      expect(h2Elements.length).toBeGreaterThan(0);

      for (const h2 of h2Elements) {
        const text = (await h2.textContent())?.trim();
        // The workspace shell has its own compact component header.
        if (text === 'Image Workspace') continue;

        const className = (await h2.getAttribute('class')) ?? '';
        expect(className).toMatch(/text-display|text-(xl|2xl|3xl)/);
      }
    }
  });
});

test.describe('性能测试', () => {
  test('所有页面加载时间 < 10秒', async ({ page }) => {
    const pagesToTest = [
      '/',
      '/compressor',
      '/converter',
      '/compressor/compress-png',
      '/converter/convert-png-to-jpg',
    ];

    for (const url of pagesToTest) {
      const startTime = Date.now();
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      const loadTime = Date.now() - startTime;

      expect(loadTime).toBeLessThan(10000);
      console.log(`${url} 加载时间: ${loadTime}ms`);
    }
  });
});

test.describe('响应式测试', () => {
  test('移动端 - 导航页正常显示', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/converter');

    await expect(page.locator('h1').first()).toBeVisible();

    const firstCard = page.locator('a[href*="/convert-"]').first();
    await expect(firstCard).toBeVisible();
  });

  test('平板端 - 压缩器导航页正常显示', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/compressor');

    await expect(page.locator('h1').first()).toBeVisible();

    const cards = await page.locator('a[href*="/compress-"]').all();
    expect(cards.length).toBeGreaterThanOrEqual(6);
  });
});
