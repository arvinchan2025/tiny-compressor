import {
  createTranslator,
  getTranslationArray,
  getTranslationRecords,
  getTranslationString,
  isFaqTranslationItem,
  type Dictionary,
} from '@/lib/i18n/ssr-optimization';

const dictionary: Dictionary = {
  seo: { title: 'PNG Compressor' },
  faq: {
    items: [
      { question: 'Is it free?', answer: 'Yes.' },
      { question: 'Is it local?', answer: 'Yes, in your browser.' },
    ],
  },
  count: 3,
  empty: null,
};

describe('ssr-optimization translation helpers', () => {
  it('reads nested string values', () => {
    expect(getTranslationString(dictionary, 'seo.title')).toBe('PNG Compressor');
  });

  it('returns undefined for missing or non-string values', () => {
    expect(getTranslationString(dictionary, 'seo.missing')).toBeUndefined();
    expect(getTranslationString(dictionary, 'count')).toBeUndefined();
    expect(getTranslationString(dictionary, 'empty')).toBeUndefined();
  });

  it('reads nested arrays', () => {
    expect(getTranslationArray(dictionary, 'faq.items')).toHaveLength(2);
    expect(getTranslationArray(dictionary, 'seo.title')).toBeUndefined();
    expect(getTranslationArray(dictionary, 'missing')).toBeUndefined();
  });

  it('reads nested records and filters malformed items', () => {
    const withMalformed: Dictionary = {
      faq: {
        items: [
          { question: 'Q1', answer: 'A1' },
          'not-an-object',
          { question: 'Q2' },
          null,
        ],
      },
    };

    expect(getTranslationRecords(withMalformed, 'faq.items')).toEqual([
      { question: 'Q1', answer: 'A1' },
      { question: 'Q2' },
    ]);
    expect(getTranslationRecords(withMalformed, 'missing')).toEqual([]);
    expect(getTranslationRecords(withMalformed, 'seo.title')).toEqual([]);
  });

  it('guards FAQ translation items', () => {
    expect(
      isFaqTranslationItem({ question: 'Q', answer: 'A' })
    ).toBe(true);
    expect(isFaqTranslationItem({ question: 'Q' })).toBe(false);
    expect(isFaqTranslationItem('Q')).toBe(false);
    expect(isFaqTranslationItem(['Q', 'A'])).toBe(false);
    expect(isFaqTranslationItem(null)).toBe(false);
  });

  it('keeps missing-key behavior in createTranslator', () => {
    const { t } = createTranslator(dictionary);
    expect(t('missing.key')).toBe('missing.key');
  });

  it('replaces double-brace placeholders', () => {
    const { t } = createTranslator({ greeting: 'Hello {{name}}' });
    expect(t('greeting', { name: 'Ada' })).toBe('Hello Ada');
  });
});
