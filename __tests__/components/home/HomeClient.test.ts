import { buildHomeStructuredDataBlocks } from '@/components/home/HomeClient';
import { getHomeContent } from '@/components/home/homeContent';

jest.mock('@/components/home/ModernHomePage', () => () => null);
jest.mock('@/components/seo/StructuredData', () => () => null);

interface ParsedStructuredBlock {
  '@type'?: string | string[];
  '@id'?: string;
  featureList?: unknown;
  mainEntity?: unknown;
}

function parseBlocks(locale: 'de' | 'en' | 'pt'): ParsedStructuredBlock[] {
  return buildHomeStructuredDataBlocks(locale).map(
    (block) => JSON.parse(block.script) as ParsedStructuredBlock
  );
}

function hasType(block: ParsedStructuredBlock, expected: string): boolean {
  const type = block['@type'];
  if (Array.isArray(type)) {
    return type.includes(expected);
  }
  return type === expected;
}

describe('buildHomeStructuredDataBlocks', () => {
  it.each([
    { locale: 'en' as const, idPattern: /\/#softwareapplication$/ },
    { locale: 'pt' as const, idPattern: /\/pt#softwareapplication$/ },
    { locale: 'de' as const, idPattern: /\/de#softwareapplication$/ },
  ])(
    '为 $locale 首页输出 5 条本地化 SoftwareApplication.featureList 并保留 FAQPage',
    ({ locale, idPattern }) => {
      const blocks = parseBlocks(locale);
      const expectedFeatures = [
        ...(getHomeContent(locale).structuredData?.features ?? []),
      ];
      const softwareApp = blocks.find((block) =>
        hasType(block, 'SoftwareApplication')
      );
      const faq = blocks.find((block) => hasType(block, 'FAQPage'));

      expect(softwareApp).toBeDefined();
      expect(softwareApp?.['@id']).toMatch(idPattern);
      expect(expectedFeatures).toHaveLength(5);
      expect(softwareApp?.featureList).toEqual(expectedFeatures);
      for (const item of expectedFeatures) {
        expect(typeof item).toBe('string');
        expect(item.trim().length).toBeGreaterThan(0);
      }

      expect(faq).toBeDefined();
      expect(Array.isArray(faq?.mainEntity)).toBe(true);
      expect((faq?.mainEntity as unknown[]).length).toBeGreaterThan(0);
    }
  );
});
