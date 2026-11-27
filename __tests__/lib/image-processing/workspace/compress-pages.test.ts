import {
  resolveCompressFormat,
} from '@/lib/image-processing/workspace/compress-pages';

function file(name: string, type: string): File {
  return new File(['x'], name, { type });
}

describe('resolveCompressFormat', () => {
  it('maps MIME types to compressor pages', () => {
    expect(resolveCompressFormat([file('a.png', 'image/png')])).toEqual({
      ok: true,
      format: 'png',
    });
    expect(resolveCompressFormat([file('a.jpg', 'image/jpeg')])).toEqual({
      ok: true,
      format: 'jpeg',
    });
    expect(resolveCompressFormat([file('a.webp', 'image/webp')])).toEqual({
      ok: true,
      format: 'webp',
    });
  });

  it('falls back to the extension when the MIME type is empty', () => {
    expect(resolveCompressFormat([file('a.PNG', '')])).toEqual({
      ok: true,
      format: 'png',
    });
    expect(resolveCompressFormat([file('a.gif', '')])).toEqual({
      ok: true,
      format: 'gif',
    });
  });

  it('accepts multiple files of the same format', () => {
    expect(
      resolveCompressFormat([
        file('a.png', 'image/png'),
        file('b.png', 'image/png'),
      ])
    ).toEqual({ ok: true, format: 'png' });
  });

  it('rejects mixed formats', () => {
    expect(
      resolveCompressFormat([
        file('a.png', 'image/png'),
        file('b.jpg', 'image/jpeg'),
      ])
    ).toEqual({ ok: false, reason: 'mixed' });
  });

  it('rejects unsupported and empty input', () => {
    expect(resolveCompressFormat([file('a.heic', 'image/heic')])).toEqual({
      ok: false,
      reason: 'unsupported',
    });
    expect(resolveCompressFormat([])).toEqual({
      ok: false,
      reason: 'unsupported',
    });
  });
});
