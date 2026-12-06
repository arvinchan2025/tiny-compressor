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

    await page.goto('/fr');
    const frenchLink = page.getByRole('link', {
      name: 'compresser jpeg',
      exact: true,
    });
    await expect(frenchLink).toHaveCount(1);
    await expect(frenchLink).toHaveAttribute(
      'href',
      '/fr/compressor/compress-jpeg'
    );

    await page.goto('/fr/compressor/compress-png');
    await expect(frenchLink).toHaveCount(1);

    await page.goto('/ru');
    const russianLink = page.getByRole('link', {
      name: 'сжать jpeg',
      exact: true,
    });
    await expect(russianLink).toHaveCount(1);
    await expect(russianLink).toHaveAttribute(
      'href',
      '/ru/compressor/compress-jpeg'
    );

    await page.goto('/ru/converter/convert-png-to-jpg');
    await expect(russianLink).toHaveCount(1);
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

    await page.goto('/ja/compressor/compress-jpeg');
    await expect(
      page.getByRole('heading', { name: '同じJPEG、33%軽量化。' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG入力、JPG出力。' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'JPEGを50KB、100KB、200KB、500KBに圧縮',
      })
    ).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(19);

    await page.goto('/ja/converter/convert-jpg-to-png');
    await expect(
      page.getByRole('heading', { name: '同じピクセル、より大きいファイル。' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG入力、PNG出力。' })
    ).toBeVisible();

    await page.goto('/zh/compressor/compress-jpeg');
    await expect(
      page.getByRole('heading', { name: '同一张 JPEG，体积小 33%。' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG 输入，JPG 输出。' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: '将 JPEG 压缩到 50KB、100KB、200KB 或 500KB',
      })
    ).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(19);

    await page.goto('/zh/converter/convert-jpg-to-png');
    await expect(
      page.getByRole('heading', { name: '相同像素，更大文件。' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG 输入，PNG 输出。' })
    ).toBeVisible();

    await page.goto('/ko/compressor/compress-jpeg');
    await expect(
      page.getByRole('heading', { name: '같은 JPEG, 33% 더 가볍게.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG 입력, JPG 출력.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'JPEG를 50KB, 100KB, 200KB 또는 500KB로 압축',
      })
    ).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(19);

    await page.goto('/ko/converter/convert-jpg-to-png');
    await expect(
      page.getByRole('heading', { name: '같은 픽셀. 더 큰 파일.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG 입력, PNG 출력.' })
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

    await page.goto('/es/compressor/compress-jpeg');
    await expect(
      page.getByRole('heading', { name: 'El mismo JPEG, 33 % más ligero.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG entra, JPG sale.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Comprimir JPEG a 50 KB, 100 KB, 200 KB o 500 KB',
      })
    ).toBeVisible();

    await page.goto('/es/converter/convert-jpg-to-png');
    await expect(
      page.getByRole('heading', {
        name: 'Los mismos píxeles. Un archivo más grande.',
      })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG entra, PNG sale.' })
    ).toBeVisible();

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

    await page.goto('/ar/compressor/compress-jpeg');
    await expect(
      page.getByRole('heading', { name: 'نفس JPEG، أخف بنسبة 33%.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG يدخل، JPG يخرج.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'اضغط JPEG إلى 50 KB أو 100 KB أو 200 KB أو 500 KB',
      })
    ).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(19);

    await page.goto('/ar/converter/convert-jpg-to-png');
    await expect(
      page.getByRole('heading', { name: 'نفس البكسلات. ملف أكبر.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'JPG يدخل، PNG يخرج.' })
    ).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(10);
  });
});
