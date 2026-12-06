import { test, expect } from '@playwright/test';
import fs from 'fs';
import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';

const XMP = `<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/">
      <dc:creator>Alice XMP Example</dc:creator>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>`;

async function createPdfWithMetadata(): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create({ updateMetadata: false });
  pdfDoc.addPage([300, 200]);
  pdfDoc.setTitle('Quarterly plan');
  pdfDoc.setAuthor('Alice Example');
  pdfDoc.setSubject('Confidential draft');
  pdfDoc.setKeywords(['secret', 'internal']);
  pdfDoc.setCreator('Word 365');
  pdfDoc.setProducer('Contoso PDF Engine');
  pdfDoc.setCreationDate(new Date('2024-01-02T03:04:05Z'));
  pdfDoc.setModificationDate(new Date('2024-02-03T04:05:06Z'));

  const xmpStream = PDFRawStream.of(
    pdfDoc.context.obj({ Type: 'Metadata', Subtype: 'XML' }),
    new TextEncoder().encode(XMP)
  );
  const xmpRef = pdfDoc.context.register(xmpStream);
  pdfDoc.catalog.set(PDFName.of('Metadata'), xmpRef);

  const bytes = await pdfDoc.save({ useObjectStreams: false });
  return Buffer.from(bytes);
}

test.describe('PDF metadata remover', () => {
  test('removes document information and XMP metadata in the browser', async ({
    page,
  }) => {
    const input = await createPdfWithMetadata();
    const inputRaw = input.toString('latin1');
    expect(inputRaw).toContain('Alice XMP Example');

    await page.goto('/compressor/remove-pdf-metadata');
    await page.locator('[data-hydrated="true"]').waitFor();

    await expect(page).toHaveTitle(/PDF Metadata Remover/i);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'PDF Metadata Remover',
      })
    ).toBeVisible();

    await page.locator('input[type="file"]').setInputFiles({
      name: 'metadata-sample.pdf',
      mimeType: 'application/pdf',
      buffer: input,
    });

    await expect(page.getByText('Alice Example', { exact: true })).toBeVisible();
    await expect(page.getByText('Quarterly plan', { exact: true })).toBeVisible();
    await expect(page.getByText('XMP metadata', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Remove metadata' }).click();

    const downloadButton = page.getByRole('button', {
      name: 'Download clean PDF',
    });
    await expect(downloadButton).toBeVisible({ timeout: 30_000 });

    const downloadPromise = page.waitForEvent('download');
    await downloadButton.click();
    const download = await downloadPromise;
    const downloadPath = await download.path();
    expect(downloadPath).not.toBeNull();

    const outputBytes = fs.readFileSync(downloadPath as string);
    const output = await PDFDocument.load(outputBytes, {
      updateMetadata: false,
    });

    expect(output.getTitle()).toBeUndefined();
    expect(output.getAuthor()).toBeUndefined();
    expect(output.getSubject()).toBeUndefined();
    expect(output.getKeywords()).toBeUndefined();
    expect(output.getCreator()).toBeUndefined();
    expect(output.getProducer()).toBeUndefined();
    expect(output.getCreationDate()).toBeUndefined();
    expect(output.getModificationDate()).toBeUndefined();
    expect(output.catalog.has(PDFName.of('Metadata'))).toBe(false);
    expect(output.getPageCount()).toBe(1);

    const outputRaw = outputBytes.toString('latin1');
    expect(outputRaw).not.toContain('Alice XMP Example');
    expect(outputRaw).not.toContain('x:xmpmeta');
  });

  test('is linked from the PDF compressor and listed in the sitemap', async ({
    page,
    request,
  }) => {
    await page.goto('/compressor/compress-pdf');

    const link = page
      .locator('a[href="/compressor/remove-pdf-metadata"]')
      .first();
    await expect(link).toBeVisible();
    await expect(link).toContainText('PDF Metadata Remover');

    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain(
      'https://tinycompressor.com/compressor/remove-pdf-metadata'
    );
  });

  test('non-English locales redirect to the English tool page', async ({
    page,
  }) => {
    await page.goto('/de/compressor/remove-pdf-metadata');
    await expect(page).toHaveURL(
      /\/compressor\/remove-pdf-metadata$/
    );
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'PDF Metadata Remover',
      })
    ).toBeVisible();
  });
});
