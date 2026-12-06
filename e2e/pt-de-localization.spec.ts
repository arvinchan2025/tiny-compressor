import { test, expect } from '@playwright/test';

test.describe('pt/de landing localization', () => {
  test('Portuguese homepage targets comprimir imagem', async ({
    page,
    request,
  }) => {
    await page.goto('/pt');

    await expect(page).toHaveTitle(/Comprimir Imagem/i);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Comprimir imagem' })
    ).toBeVisible();
    await expect(
      page.getByText(/Comprimir imagem no navegador/i).first()
    ).toBeVisible();

    const html = await (await request.get('/pt')).text();
    expect(html).toContain(
      '<link rel="canonical" href="https://tinycompressor.com/pt"'
    );
    expect(html).toContain('<link rel="alternate" hrefLang="pt-BR"');
    expect(html).toContain('<link rel="alternate" hrefLang="de"');
  });

  test('German homepage targets bild komprimieren', async ({
    page,
    request,
  }) => {
    await page.goto('/de');

    await expect(page).toHaveTitle(/Bild komprimieren/i);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Bild komprimieren' })
    ).toBeVisible();
    await expect(
      page.getByText(/Bild komprimieren im Browser/i).first()
    ).toBeVisible();

    const html = await (await request.get('/de')).text();
    expect(html).toContain(
      '<link rel="canonical" href="https://tinycompressor.com/de"'
    );
    expect(html).toContain('<link rel="alternate" hrefLang="pt-BR"');
    expect(html).toContain('<link rel="alternate" hrefLang="de"');
  });

  test('Portuguese HEIC page is localized and indexable', async ({
    page,
    request,
  }) => {
    await page.goto('/pt/converter/convert-heic-to-jpg');

    await expect(page).toHaveTitle(/Converter HEIC para JPG/i);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Converter HEIC para JPG',
      })
    ).toBeVisible();
    await expect(
      page.getByText(/Arraste arquivos HEIC\/HEIF/i).first()
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /index, follow/i
    );

    const html = await (
      await request.get('/pt/converter/convert-heic-to-jpg')
    ).text();
    expect(html).toContain(
      '<link rel="canonical" href="https://tinycompressor.com/pt/converter/convert-heic-to-jpg"'
    );
    expect(html).toContain(
      '<link rel="alternate" hrefLang="de" href="https://tinycompressor.com/de/converter/convert-heic-to-jpg"'
    );
    const bodyText = await page.locator('body').innerText();
    expect(bodyText.toLowerCase()).not.toContain('experimental');
  });

  test('German HEIC page is localized and indexable', async ({
    page,
    request,
  }) => {
    await page.goto('/de/converter/convert-heic-to-jpg');

    await expect(page).toHaveTitle(/HEIC in JPG umwandeln/i);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'HEIC in JPG umwandeln',
      })
    ).toBeVisible();
    await expect(
      page.getByText(/Legen Sie HEIC\/HEIF-Dateien/i).first()
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /index, follow/i
    );

    const html = await (
      await request.get('/de/converter/convert-heic-to-jpg')
    ).text();
    expect(html).toContain(
      '<link rel="canonical" href="https://tinycompressor.com/de/converter/convert-heic-to-jpg"'
    );
    expect(html).toContain(
      '<link rel="alternate" hrefLang="pt-BR" href="https://tinycompressor.com/pt/converter/convert-heic-to-jpg"'
    );
    const bodyText = await page.locator('body').innerText();
    expect(bodyText.toLowerCase()).not.toContain('experimentell');
  });

  test('sitemap lists all three HEIC locales', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();

    expect(xml).toContain(
      'https://tinycompressor.com/converter/convert-heic-to-jpg'
    );
    expect(xml).toContain(
      'https://tinycompressor.com/pt/converter/convert-heic-to-jpg'
    );
    expect(xml).toContain(
      'https://tinycompressor.com/de/converter/convert-heic-to-jpg'
    );
  });
});
