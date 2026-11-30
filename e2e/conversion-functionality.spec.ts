import { test, expect } from '@playwright/test';

/**
 * 转换器页面结构与内容测试。
 * 页面结构以当前 tool-page shell 为准：HowTo → Specs → FAQ → Related。
 */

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

test.describe('转换器功能测试', () => {
  converters.forEach(({ name, url, source, target }) => {
    test(`${name} - 页面结构和功能元素`, async ({ page }) => {
      await page.goto(url);

      const h1 = page.locator('h1').first();
      await expect(h1).toBeVisible();
      const h1Text = (await h1.textContent()) ?? '';
      expect(h1Text).toMatch(sourcePattern(source));
      expect(h1Text).toMatch(new RegExp(target, 'i'));

      await expect(page.locator('#how-to')).toBeVisible();
      await expect(page.locator('#specs')).toBeVisible();
      await expect(page.locator('#faq')).toBeVisible();
      await expect(
        page.getByRole('heading', { name: /related tools|explore more tools|more tools/i })
      ).toBeVisible();

      if (name === 'HEIC to JPG') {
        await expect(
          page
            .getByText(/does not bundle a HEIC decoder|not available/i)
            .first()
        ).toBeVisible();
      } else {
        await expect(page.locator('input[type="file"]').first()).toBeAttached();
        await expect(
          page
            .locator('#tool')
            .getByText(/drop files here|browse|choose/i)
            .first()
        ).toBeVisible();
      }
    });
  });
});

test.describe('转换器内容质量测试', () => {
  test('PNG to JPG - 内容完整性', async ({ page }) => {
    await page.goto('/converter/convert-png-to-jpg');

    const bodyText = (await page.locator('body').textContent()) ?? '';
    expect(bodyText).toMatch(/transparency/i);
    expect(bodyText).toMatch(/compression/i);
    expect(bodyText).toMatch(/quality/i);

    const faqItems = await page.locator('#faq details').count();
    expect(faqItems).toBeGreaterThanOrEqual(4);
  });

  test('PNG to WebP - 内容完整性', async ({ page }) => {
    await page.goto('/converter/convert-png-to-webp');

    const bodyText = (await page.locator('body').textContent()) ?? '';
    expect(bodyText).toContain('WebP');
    expect(bodyText).toMatch(/transparency|alpha/i);
    expect(bodyText).toMatch(/browser/i);
  });

  test('PNG to AVIF - 内容完整性', async ({ page }) => {
    await page.goto('/converter/convert-png-to-avif');

    const bodyText = (await page.locator('body').textContent()) ?? '';
    expect(bodyText).toMatch(/next.*generation/i);
    expect(bodyText).toContain('AV1');
    expect(bodyText).toMatch(/HDR|10.*bit|12.*bit/i);
  });

  test('JPG to PNG - 内容完整性', async ({ page }) => {
    await page.goto('/converter/convert-jpg-to-png');

    const bodyText = (await page.locator('body').textContent()) ?? '';
    expect(bodyText).toMatch(/cannot.*restore|quality.*lost/i);
    expect(bodyText).toMatch(/lossless/i);
    expect(bodyText).toMatch(/larger|size.*depend/i);
  });

  test('HEIC to JPG - 内容完整性', async ({ page }) => {
    await page.goto('/converter/convert-heic-to-jpg');

    const bodyText = (await page.locator('body').textContent()) ?? '';
    expect(bodyText).toMatch(/Apple|iPhone|iOS/i);
    expect(bodyText).toMatch(/HEVC|H\.265/i);
    expect(bodyText).toMatch(/cross.*platform|compatibility/i);
  });
});

test.describe('转换器Operation区域测试', () => {
  test('所有转换器 - Upload区域正常显示', async ({ page }) => {
    for (const { name, url, source } of converters) {
      await page.goto(url);

      if (name === 'HEIC to JPG') {
        await expect(
          page
            .getByText(/does not bundle a HEIC decoder|not available/i)
            .first()
        ).toBeVisible();
        continue;
      }

      await expect(page.locator('input[type="file"]').first()).toBeAttached();
      await expect(
        page
          .locator('#tool')
          .getByText(/drop files here|browse|choose/i)
          .first()
      ).toBeVisible();

      const bodyText = (await page.locator('body').textContent()) ?? '';
      expect(bodyText).toMatch(sourcePattern(source));
    }
  });

  test('转换器 - Settings选项提示正常', async ({ page }) => {
    await page.goto('/converter/convert-png-to-jpg');

    const bodyText = (await page.locator('body').textContent()) ?? '';
    expect(bodyText).toMatch(/quality|settings|options/i);
  });
});

test.describe('Quick Links功能测试', () => {
  test('所有转换器 - Related tools可点击', async ({ page }) => {
    await page.goto('/converter/convert-png-to-jpg');

    const relatedHeading = page.getByRole('heading', {
      name: /related tools|explore more tools|more tools/i,
    });
    await expect(relatedHeading).toBeVisible();

    const links = page.locator(
      'a[href*="/converter/"], a[href*="/compressor/"]'
    );
    expect(await links.count()).toBeGreaterThanOrEqual(3);
  });
});

test.describe('翻译完整性测试', () => {
  test('所有转换器 - 无翻译key显示', async ({ page }) => {
    for (const { url } of converters) {
      await page.goto(url);

      const bodyText = (await page.locator('body').textContent()) ?? '';
      expect(bodyText).not.toContain('hero.title');
      expect(bodyText).not.toContain('hero.subtitle');
      expect(bodyText).not.toContain('features.items.');
      expect(bodyText).not.toContain('operation.upload.');
      expect(bodyText).not.toContain('.icon');
      expect(bodyText).not.toContain('.description');
    }
  });
});
