import { buildHomeStructuredDataBlocks } from '@/components/home/HomeClient';
import { HOME_DE } from '@/components/home/homeContent.de';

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
  it('为 /de 首页输出非空德语 SoftwareApplication.featureList 并保留 FAQPage', () => {
    const blocks = parseBlocks('de');
    const softwareApp = blocks.find((block) =>
      hasType(block, 'SoftwareApplication')
    );
    const faq = blocks.find((block) => hasType(block, 'FAQPage'));

    expect(softwareApp).toBeDefined();
    expect(softwareApp?.['@id']).toMatch(/\/de#softwareapplication$/);
    expect(softwareApp?.featureList).toEqual([
      ...(HOME_DE.structuredData?.features ?? []),
    ]);
    expect(Array.isArray(softwareApp?.featureList)).toBe(true);
    expect((softwareApp?.featureList as string[]).length).toBe(5);
    for (const item of softwareApp?.featureList as string[]) {
      expect(typeof item).toBe('string');
      expect(item.trim().length).toBeGreaterThan(0);
    }

    expect(faq).toBeDefined();
    expect(Array.isArray(faq?.mainEntity)).toBe(true);
    expect((faq?.mainEntity as unknown[]).length).toBeGreaterThan(0);
  });

  it('保持 en 与 pt 首页现有 featureList 空数组行为不变', () => {
    for (const locale of ['en', 'pt'] as const) {
      const blocks = parseBlocks(locale);
      const softwareApp = blocks.find((block) =>
        hasType(block, 'SoftwareApplication')
      );

      expect(softwareApp).toBeDefined();
      expect(softwareApp?.featureList).toEqual([]);
    }
  });
});
