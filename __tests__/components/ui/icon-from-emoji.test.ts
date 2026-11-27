import { resolveIconName } from '@/components/ui/icon-from-emoji';

describe('resolveIconName', () => {
  it('maps known translation emoji to StandardIcon names', () => {
    expect(resolveIconName('🎨')).toBe('palette');
    expect(resolveIconName('📱')).toBe('smartphone');
    expect(resolveIconName('🌐')).toBe('globe');
    expect(resolveIconName('🔄')).toBe('convert');
    expect(resolveIconName('🎬')).toBe('video');
    expect(resolveIconName('📦')).toBe('package');
    expect(resolveIconName('🧠')).toBe('sparkles');
    expect(resolveIconName('🔍')).toBe('search');
  });

  it('trims surrounding whitespace', () => {
    expect(resolveIconName('  🔒  ')).toBe('security');
  });

  it('returns null for unknown, empty or missing values', () => {
    expect(resolveIconName('🦄')).toBeNull();
    expect(resolveIconName('')).toBeNull();
    expect(resolveIconName(undefined)).toBeNull();
  });
});
