import { getWebpPageContent } from '@/components/tool-page/webpPageContent';
import { getToolByPath } from '@/config/tools';
import { supportedLocales } from '@/lib/i18n';

describe('WebP measured run', () => {
  it('shows original size, compressed size, and elapsed time in every locale', () => {
    for (const locale of supportedLocales) {
      const { proof } = getWebpPageContent(locale);

      expect(proof.beforeLabel).toMatch(/400[.,]4/);
      expect(proof.afterLabel).toMatch(/186[.,]5/);
      expect(proof.result).toMatch(/400[.,]4/);
      expect(proof.result).toMatch(/186[.,]5/);
      expect(proof.time).toMatch(/^\d+ ms$/);
    }
  });

  it('renders three valid internal converter links with the measurement', () => {
    for (const locale of supportedLocales) {
      const { proof } = getWebpPageContent(locale);

      expect(proof.links?.length).toBe(3);
      for (const link of proof.links ?? []) {
        expect(getToolByPath(link.href)).toBeDefined();
        expect(link.label).toMatch(/→/);
      }
    }
  });
});
