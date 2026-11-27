import { interpolate } from '@/lib/i18n/interpolate';
import { createTranslator } from '@/lib/i18n/ssr-optimization';

describe('interpolate', () => {
  it('supports double-brace placeholders', () => {
    expect(interpolate('{{count}} files', { count: 1 })).toBe('1 files');
    expect(interpolate('Saved {{bytes}}', { bytes: '854.4 KB' })).toBe(
      'Saved 854.4 KB'
    );
  });

  it('supports single-brace placeholders', () => {
    expect(interpolate('{count} files', { count: 0 })).toBe('0 files');
    expect(interpolate('{{count}} and {total}', { count: 1, total: 2 })).toBe(
      '1 and 2'
    );
  });

  it('supports spaces inside braces and leaves missing values intact', () => {
    expect(interpolate('{{ count }} files', { count: 3 })).toBe('3 files');
    expect(interpolate('No {missing}', {})).toBe('No {missing}');
  });

  it('is used by the SSR translator for both styles', () => {
    const { t } = createTranslator({
      operation: {
        double: '{{count}} files',
        single: '{count} files',
      },
    });
    expect(t('operation.double', { count: 2 })).toBe('2 files');
    expect(t('operation.single', { count: 2 })).toBe('2 files');
  });
});
