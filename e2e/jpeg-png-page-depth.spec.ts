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
    await expect(page.locator('#faq details')).toHaveCount(19);
    await expect(
      page.getByText('378.3 KB → 251.8 KB · 33% smaller')
    ).toBeVisible();

    await expect(
      page.getByRole('heading', {
        name: 'Compress JPEG to 50 KB, 100 KB, 200 KB, or 500 KB',
      })
    ).toBeVisible();
    await expect(page.locator('#target-size article')).toHaveCount(4);
    await expect(
      page.getByRole('heading', { name: 'Compress JPEG to 100 KB' })
    ).toBeVisible();
    await expect(
      page.getByText('106.6 KB at q40 · 85.1 KB at q30')
    ).toBeVisible();

    // The JPEG page must not link to itself with the new cross-link anchor.
    await expect(
      page.getByRole('link', { name: 'compress jpeg', exact: true })
    ).toHaveCount(0);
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

  test('every compression and conversion entry point links to the JPEG compressor', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const englishLink = page.getByRole('link', {
      name: 'compress jpeg',
      exact: true,
    });

    for (const path of [
      '/',
      '/compressor',
      '/compressor/compress-avif',
      '/compressor/compress-bmp',
      '/compressor/compress-gif',
      '/compressor/compress-pdf',
      '/compressor/compress-png',
      '/compressor/compress-video',
      '/compressor/compress-webp',
      '/compressor/resize',
      '/converter',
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
    ]) {
      await page.goto(path);
      await expect(englishLink).toHaveCount(1);
      await expect(englishLink).toHaveAttribute(
        'href',
        '/compressor/compress-jpeg'
      );
    }

    const ptLink = page.getByRole('link', {
      name: 'comprimir JPEG',
      exact: true,
    });
    await page.goto('/pt');
    await expect(ptLink).toHaveCount(1);
    await expect(ptLink).toHaveAttribute(
      'href',
      '/pt/compressor/compress-jpeg'
    );

    await page.goto('/pt/compressor/compress-png');
    await expect(ptLink).toHaveCount(1);
    await expect(ptLink).toHaveAttribute(
      'href',
      '/pt/compressor/compress-jpeg'
    );

    const deLink = page.getByRole('link', {
      name: 'JPEG komprimieren',
      exact: true,
    });
    await page.goto('/de');
    await expect(deLink).toHaveCount(1);
    await expect(deLink).toHaveAttribute(
      'href',
      '/de/compressor/compress-jpeg'
    );

    await page.goto('/de/converter/convert-png-to-jpg');
    await expect(deLink).toHaveCount(1);
    await expect(deLink).toHaveAttribute(
      'href',
      '/de/compressor/compress-jpeg'
    );
  });

  test('localized JPEG and conversion depth headings render', async ({
    page,
  }) => {
    await page.goto('/pt/compressor/compress-jpeg');
    await expect(
      page.getByRole('heading', { name: 'O mesmo JPEG, 33% mais leve.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG entra, JPG sai.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Comprimir JPEG para 50 KB, 100 KB, 200 KB ou 500 KB',
      })
    ).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(19);

    await page.goto('/pt/converter/convert-jpg-to-png');
    await expect(
      page.getByRole('heading', { name: 'Os mesmos pixels. Um arquivo maior.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG entra, PNG sai.' })
    ).toBeVisible();

    await page.goto('/de/compressor/compress-jpeg');
    await expect(
      page.getByRole('heading', { name: 'Dasselbe JPEG, 33 % leichter.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG rein, JPG raus.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'JPEG auf 50 KB, 100 KB, 200 KB oder 500 KB komprimieren',
      })
    ).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(19);

    await page.goto('/de/converter/convert-jpg-to-png');
    await expect(
      page.getByRole('heading', { name: 'Gleiche Pixel. Größere Datei.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG rein, PNG raus.' })
    ).toBeVisible();

  });
});
