/**
 * TASK-8 Phase C — Review #8 fix: `operation.workspace.reuse` translations must
 * use the runtime-compatible SINGLE-brace `{var}` placeholder format.
 *
 * The runtime `createTranslationFunction` (hooks/useTranslation.ts) interpolates
 * with `value.replace(/\{(\w+)\}/g, ...)`, which only replaces single-brace
 * placeholders. Phase C shipped `{{var}}` (double braces), so real pages rendered
 * literal braces (e.g. "From {Batch 1}"). These tests guard the 4 reuse keys
 * across all 11 locales against regressing to `{{...}}`.
 */

import en from '@/lib/i18n/translations/en/common/operation.json';
import ar from '@/lib/i18n/translations/ar/common/operation.json';
import de from '@/lib/i18n/translations/de/common/operation.json';
import es from '@/lib/i18n/translations/es/common/operation.json';
import fr from '@/lib/i18n/translations/fr/common/operation.json';
import itLocale from '@/lib/i18n/translations/it/common/operation.json';
import ja from '@/lib/i18n/translations/ja/common/operation.json';
import ko from '@/lib/i18n/translations/ko/common/operation.json';
import pt from '@/lib/i18n/translations/pt/common/operation.json';
import ru from '@/lib/i18n/translations/ru/common/operation.json';
import zh from '@/lib/i18n/translations/zh/common/operation.json';

// Exact replica of the runtime interpolation in hooks/useTranslation.ts:50.
const interpolate = (value: string, params?: Record<string, unknown>): string =>
  value.replace(/\{(\w+)\}/g, (m, k) => (params?.[k] !== undefined ? String(params[k]) : m));

const LOCALES = { en, ar, de, es, fr, itLocale, ja, ko, pt, ru, zh } as const;
type LocaleName = keyof typeof LOCALES;

const REUSE_KEYS = ['sourceMarker', 'batchLabel', 'groupHeading', 'count'] as const;
type ReuseKey = (typeof REUSE_KEYS)[number];

interface ReuseTranslations {
  sourceMarker: string;
  batchLabel: string;
  groupHeading: string;
  count: string;
}

const reuseOf = (locale: (typeof LOCALES)[LocaleName]): ReuseTranslations =>
  locale.operation.workspace.reuse;

// Collect every `{var}` placeholder name (in order) in a string.
const placeholderNames = (value: string): string[] => {
  const names: string[] = [];
  const re = /\{(\w+)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(value)) !== null) {
    names.push(m[1]);
  }
  return names;
};

describe('workspace.reuse translations — single-brace runtime format (TASK-8 Phase C)', () => {
  // 1. No double braces in any of the 4 keys across all 11 locales.
  it.each(Object.keys(LOCALES) as LocaleName[])(
    '%s: reuse keys contain no double braces',
    (localeName) => {
      const reuse = reuseOf(LOCALES[localeName]);
      for (const key of REUSE_KEYS) {
        expect(reuse[key]).not.toContain('{{');
        expect(reuse[key]).not.toContain('}}');
      }
    },
  );

  // 2. Placeholder name sets are identical across all 11 locales for each key.
  it.each(REUSE_KEYS)('%s: placeholder names identical across all locales', (key) => {
    const names = Object.values(LOCALES).map((locale) =>
      [...placeholderNames(reuseOf(locale)[key])].sort().join(','),
    );
    const first = names[0];
    for (const name of names) {
      expect(name).toBe(first);
    }
  });

  // 3. en renders exact strings through the runtime interpolation.
  it('en: renders exact interpolated strings', () => {
    const reuse = reuseOf(en);
    expect(interpolate(reuse.batchLabel, { n: 1 })).toBe('Batch 1');
    expect(interpolate(reuse.groupHeading, { batch: 'Batch 1' })).toBe('From Batch 1');
    expect(interpolate(reuse.sourceMarker, { batch: 'Batch 1' })).toBe('Reused from Batch 1');
    expect(interpolate(reuse.count, { count: 2 })).toBe('2 assets');
  });

  // 4. en, zh, ar: rendered output contains no `{` or `}` characters, proving the
  //    runtime format works for those locales' actual files.
  it.each(['en', 'zh', 'ar'] as LocaleName[])(
    '%s: rendered output contains no braces',
    (localeName) => {
      const reuse = reuseOf(LOCALES[localeName]);
      const samples: Array<[ReuseKey, Record<string, unknown>]> = [
        ['sourceMarker', { batch: 'Batch 1' }],
        ['batchLabel', { n: 1 }],
        ['groupHeading', { batch: 'Batch 1' }],
        ['count', { count: 2 }],
      ];
      for (const [key, params] of samples) {
        const rendered = interpolate(reuse[key], params);
        expect(rendered).not.toContain('{');
        expect(rendered).not.toContain('}');
      }
    },
  );
});
