import { test, expect } from '@playwright/test';

const CASES = [
  {
    path: '/compressor',
    jpegPhrase: 'compress jpeg',
    pdfPhrase: 'compress pdf',
  },
  {
    path: '/pt/compressor',
    jpegPhrase: 'comprimir jpeg',
    pdfPhrase: 'comprimir pdf',
  },
  {
    path: '/de/compressor',
    jpegPhrase: 'jpeg komprimieren',
    pdfPhrase: 'pdf komprimieren',
  },
] as const;

test.describe('compressor directory anchors', () => {
  test('JPEG and PDF links use the full action phrase', async ({ page }) => {
    for (const entry of CASES) {
      await page.goto(entry.path);

      const jpegLinks = page.locator(
        'a[href*="/compressor/compress-jpeg"]'
      );
      await expect(jpegLinks).not.toHaveCount(0);
      for (const text of await jpegLinks.allInnerTexts()) {
        expect(text.toLowerCase(), entry.path).toContain(entry.jpegPhrase);
      }

      const pdfLinks = page.locator('a[href*="/compressor/compress-pdf"]');
      await expect(pdfLinks).not.toHaveCount(0);
      for (const text of await pdfLinks.allInnerTexts()) {
        expect(text.toLowerCase(), entry.path).toContain(entry.pdfPhrase);
      }
    }
  });
});
