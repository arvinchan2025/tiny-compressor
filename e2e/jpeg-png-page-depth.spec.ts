import { test, expect } from '@playwright/test';

test.describe('JPEG and JPG to PNG page depth', () => {
  test('JPEG compressor shows proof, formats, measurements and FAQ', async ({
    page,
  }) => {
    await page.goto('/compressor/compress-jpeg');

    await expect(
      page.getByRole('heading', { name: 'The same JPEG, 33% lighter.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG in, JPG out.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Real measurements, not estimates.' })
    ).toBeVisible();

    const slider = page.getByRole('slider', {
      name: 'Drag to compare the original and compressed JPEG',
    });
    await expect(slider).toBeVisible();
    await slider.scrollIntoViewIfNeeded();
    const before = await slider.getAttribute('aria-valuenow');
    await slider.focus();
    await slider.press('ArrowRight');
    await expect(slider).not.toHaveAttribute('aria-valuenow', before ?? '');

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
    await expect(page.locator('#faq details')).toHaveCount(15);
    await expect(
      page.getByText('378.3 KB → 251.8 KB · 33% smaller')
    ).toBeVisible();
  });

  test('JPG to PNG converter shows proof, formats, measurements and FAQ', async ({
    page,
  }) => {
    await page.goto('/converter/convert-jpg-to-png');

    await expect(
      page.getByRole('heading', { name: 'Same pixels. Larger file.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG in, PNG out.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Real measurements, not estimates.' })
    ).toBeVisible();

    const slider = page.getByRole('slider', {
      name: 'Drag to compare the JPG and the converted PNG',
    });
    await expect(slider).toBeVisible();
    await slider.scrollIntoViewIfNeeded();
    const before = await slider.getAttribute('aria-valuenow');
    await slider.focus();
    await slider.press('ArrowRight');
    await expect(slider).not.toHaveAttribute('aria-valuenow', before ?? '');

    const images = page.locator('#before-after img');
    await expect(images).toHaveCount(2);
    await expect
      .poll(async () =>
        images.nth(0).evaluate((image: HTMLImageElement) => image.naturalWidth)
      )
      .toBe(800);
    await expect
      .poll(async () =>
        images.nth(1).evaluate((image: HTMLImageElement) => image.naturalWidth)
      )
      .toBe(800);

    await expect(page.locator('#size-examples tbody tr')).toHaveCount(5);
    await expect(page.locator('#faq details')).toHaveCount(10);
    await expect(
      page.getByText('79.8 KB → 124.0 KB · 55% larger')
    ).toBeVisible();
  });

  test('localized JPEG and conversion depth headings render', async ({
    page,
  }) => {
    await page.goto('/fr/compressor/compress-jpeg');
    await expect(
      page.getByRole('heading', { name: 'Le même JPEG, 33 % plus léger.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG en entrée, JPG en sortie.' })
    ).toBeVisible();

    await page.goto('/ru/compressor/compress-jpeg');
    await expect(
      page.getByRole('heading', { name: 'Тот же JPEG, на 33 % легче.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG на входе, JPG на выходе.' })
    ).toBeVisible();

    await page.goto('/fr/converter/convert-jpg-to-png');
    await expect(
      page.getByRole('heading', {
        name: 'Les mêmes pixels. Un fichier plus lourd.',
      })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG en entrée, PNG en sortie.' })
    ).toBeVisible();

    await page.goto('/ru/converter/convert-jpg-to-png');
    await expect(
      page.getByRole('heading', { name: 'Те же пиксели. Файл больше.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG на входе, PNG на выходе.' })
    ).toBeVisible();
  });
});
