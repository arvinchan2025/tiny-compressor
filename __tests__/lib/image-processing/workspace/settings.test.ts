import {
  createBatchSettings,
  effectiveFileSettings,
  filesInheritingKey,
  setFileOverride,
  setGlobals,
  resetFileOverride,
} from '@/lib/image-processing/workspace/settings';

/**
 * A2 — Settings engine tests (Global Defaults + Per-file Override).
 */

describe('createBatchSettings', () => {
  it('initialises globals and an empty perFile map', () => {
    const s = createBatchSettings({ quality: 80 });
    expect(s.globals).toEqual({ quality: 80 });
    expect(s.perFile).toEqual({});
  });
});

describe('effectiveFileSettings (inheritance)', () => {
  it('a file with no override inherits the global value', () => {
    const s = createBatchSettings({ quality: 80, maxDimension: 2000 });
    expect(effectiveFileSettings(s, 'f1')).toEqual({ quality: 80, maxDimension: 2000 });
  });

  it('a file with an override uses the override for that key, inheriting globals otherwise', () => {
    const s = setFileOverride(createBatchSettings({ quality: 80 }), 'f1', {
      quality: 50,
    });
    expect(effectiveFileSettings(s, 'f1').quality).toBe(50);
    expect(effectiveFileSettings(s, 'f2').quality).toBe(80);
  });

  it('keys view returns only the requested keys', () => {
    const s = setFileOverride(createBatchSettings({ quality: 80, lossless: false }), 'f1', {
      quality: 10,
    });
    expect(effectiveFileSettings(s, 'f1', ['quality', 'lossless'])).toEqual({
      quality: 10,
      lossless: false,
    });
  });
});

describe('setGlobals (changing a global updates only inheriting files)', () => {
  it('a global change is reflected for files that inherit the key', () => {
    let s = createBatchSettings({ quality: 80 });
    s = setFileOverride(s, 'f1', { quality: 50 });
    s = setGlobals(s, { quality: 90 });

    // f1 overrides quality -> keeps 50
    expect(effectiveFileSettings(s, 'f1').quality).toBe(50);
    // f2 inherits -> now 90
    expect(effectiveFileSettings(s, 'f2').quality).toBe(90);
  });

  it('filesInheritingKey tells which files would be affected by a global change', () => {
    let s = createBatchSettings({ quality: 80 });
    s = setFileOverride(s, 'f1', { quality: 50 });
    const inheriting = filesInheritingKey(s, ['f1', 'f2', 'f3'], 'quality');
    expect(inheriting).toEqual(['f2', 'f3']);
  });
});

describe('setFileOverride / resetFileOverride', () => {
  it('setFileOverride merges and does not mutate the input', () => {
    const s = createBatchSettings({ quality: 80 });
    const next = setFileOverride(s, 'f1', { quality: 10 });
    expect(s.perFile.f1).toBeUndefined();
    expect(next.perFile.f1).toEqual({ quality: 10 });
  });

  it('resetFileOverride removes a specific key', () => {
    let s = createBatchSettings({ quality: 80 });
    s = setFileOverride(s, 'f1', { quality: 10, maxDimension: 500 });
    s = resetFileOverride(s, 'f1', ['quality']);
    expect(effectiveFileSettings(s, 'f1')).toEqual({
      quality: 80,
      maxDimension: 500,
    });
  });

  it('resetFileOverride with no keys removes all overrides for the file', () => {
    let s = createBatchSettings({ quality: 80 });
    s = setFileOverride(s, 'f1', { quality: 10, maxDimension: 500 });
    s = resetFileOverride(s, 'f1');
    expect(s.perFile.f1).toBeUndefined();
    expect(effectiveFileSettings(s, 'f1')).toEqual({ quality: 80 });
  });

  it('resetFileOverride is a no-op when the file has no overrides', () => {
    const s = createBatchSettings({ quality: 80 });
    expect(resetFileOverride(s, 'nope')).toBe(s);
  });
});
