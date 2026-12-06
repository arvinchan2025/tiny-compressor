import { readHeaderDimensions } from '@/lib/image-processing/dimension-reader';
import { MAX_DIMENSION, MAX_PIXELS } from '@/lib/image-processing/dimension-guard';
import { headerFixtures } from './helpers/image-header-fixtures';

/**
 * R-15 — Pre-decode dimension reader tests.
 *
 * Proves the reader parses WIDTH/HEIGHT from image file headers WITHOUT
 * decoding, for every supported format (PNG/JPEG/GIF/BMP/WebP/AVIF), and
 * rejects/handles malformed inputs.
 */

describe('readHeaderDimensions — supported formats (normal)', () => {
  const cases: Array<[string, Uint8Array, number, number]> = [
    ['png', headerFixtures.png(1920, 1080), 1920, 1080],
    ['jpeg', headerFixtures.jpeg(4000, 3000), 4000, 3000],
    ['gif', headerFixtures.gif(800, 600), 800, 600],
    ['bmp', headerFixtures.bmp(1024, 768), 1024, 768],
    ['webp (lossy)', headerFixtures.webp(1200, 900), 1200, 900],
    ['webp (lossless)', headerFixtures.webpL(640, 480), 640, 480],
    ['avif', headerFixtures.avif(1600, 900), 1600, 900],
    ['heic', headerFixtures.heic(3024, 4032), 3024, 4032],
  ];

  it.each(cases)('%s parses dimensions from header only', (_name, bytes, w, h) => {
    const dims = readHeaderDimensions(bytes);
    expect(dims).not.toBeNull();
    expect(dims?.width).toBe(w);
    expect(dims?.height).toBe(h);
  });
});

describe('readHeaderDimensions — over-limit (area / per-side)', () => {
  it.each([
    ['png', headerFixtures.png(MAX_DIMENSION, 10000)],
    ['jpeg', headerFixtures.jpeg(MAX_DIMENSION, 10000)],
    ['gif', headerFixtures.gif(20000, 20000)],
    ['bmp', headerFixtures.bmp(MAX_DIMENSION, 10000)],
    // Lossy WebP stores dimensions in a 14-bit field, so use a size that fits
    // but still exceeds the area cap (16000*10000 = 160M > 100M).
    ['webp', headerFixtures.webp(16000, 10000)],
    ['avif', headerFixtures.avif(MAX_DIMENSION, 10000)],
    ['heic', headerFixtures.heic(MAX_DIMENSION, 10000)],
  ])('%s reports over-limit dimensions from the header', (_name, bytes) => {
    const dims = readHeaderDimensions(bytes);
    expect(dims).not.toBeNull();
    const d = dims!;
    // Must be over the area cap.
    expect(d.width * d.height).toBeGreaterThan(MAX_PIXELS);
  });

  it('per-side over-limit on a small other dimension is detected', () => {
    const dims = readHeaderDimensions(headerFixtures.png(30000, 100));
    expect(dims!.width).toBe(30000);
  });
});

describe('WebP regression — corrected VP8L / VP8 parsers (P1 fixes)', () => {
  it('parses a hand-built VP8L byte sequence (2x2) via the 32-bit LE formula', () => {
    // VP8L header for 2x2: value = (2-1) | ((2-1) << 14) = 16385 = 0x00004001
    // LE bytes after the 0x2f signature: 01 40 00 00
    const out = new Uint8Array(12 + 8 + 5);
    const riff = 'RIFF';
    const webp = 'WEBP';
    for (let i = 0; i < 4; i++) out[i] = riff.charCodeAt(i);
    for (let i = 8; i < 12; i++) out[i] = webp.charCodeAt(i - 8);
    out[12] = 0x56;
    out[13] = 0x50;
    out[14] = 0x38;
    out[15] = 0x4c; // 'L'
    out[16] = 5;
    out[20] = 0x2f; // signature
    out[21] = 0x01;
    out[22] = 0x40;
    out[23] = 0x00;
    out[24] = 0x00;

    const dims = readHeaderDimensions(out);
    expect(dims).not.toBeNull();
    expect(dims!.width).toBe(2);
    expect(dims!.height).toBe(2);
    expect(dims!.format).toBe('webp');
  });

  it('reports true dimensions for an over-limit LOSSLESS WebP (security regression P1-1)', () => {
    // 16000 * 10000 = 160M px > MAX_PIXELS (100M); both fit the 14-bit fields.
    const dims = readHeaderDimensions(headerFixtures.webpL(16000, 10000));
    expect(dims).not.toBeNull();
    expect(dims!.width).toBe(16000);
    expect(dims!.height).toBe(10000);
    expect(dims!.width * dims!.height).toBeGreaterThan(MAX_PIXELS);
  });

  it('parses lossy VP8 with the keyframe bit set (regression P1-2)', () => {
    const dims = readHeaderDimensions(headerFixtures.webp(1200, 900));
    expect(dims).not.toBeNull();
    expect(dims!.width).toBe(1200);
    expect(dims!.height).toBe(900);
  });

  it('does not require the whole chunk in the bounded header read (regression P1-3)', () => {
    // A large declared payloadSize (> header window) must still parse if the
    // needed bytes are present. Build a VP8X chunk with a large payload size.
    const out = new Uint8Array(12 + 8 + 10);
    const riff = 'RIFF';
    const webp = 'WEBP';
    for (let i = 0; i < 4; i++) out[i] = riff.charCodeAt(i);
    for (let i = 8; i < 12; i++) out[i] = webp.charCodeAt(i - 8);
    out[12] = 0x56;
    out[13] = 0x50;
    out[14] = 0x38;
    out[15] = 0x58; // 'X'
    // payloadSize = 0xFFFF (larger than what we stored); parser must not bail.
    out[16] = 0xff;
    out[17] = 0xff;
    out[18] = 0xff;
    out[19] = 0x7f;
    let p = 20;
    const w = 800 - 1;
    const h = 600 - 1;
    out[p + 4] = w & 0xff;
    out[p + 5] = (w >> 8) & 0xff;
    out[p + 6] = (w >> 16) & 0xff;
    out[p + 7] = h & 0xff;
    out[p + 8] = (h >> 8) & 0xff;
    out[p + 9] = (h >> 16) & 0xff;

    const dims = readHeaderDimensions(out);
    expect(dims).not.toBeNull();
    expect(dims!.width).toBe(800);
    expect(dims!.height).toBe(600);
  });

  it('terminates on chunk sizes >= 0x80000000 instead of looping (security P1 DoS)', () => {
    // Signed 32-bit coercion used to make such sizes negative, which sent the
    // chunk scan offset backwards and looped forever. Use an UNKNOWN fourCC so
    // the scan must advance by `payloadSize`; with unsigned sizes the advance
    // stays forward past the buffer end and returns null instead of looping.
    const out = new Uint8Array(12 + 8 + 10);
    const riff = 'RIFF';
    const webp = 'WEBP';
    for (let i = 0; i < 4; i++) out[i] = riff.charCodeAt(i);
    for (let i = 8; i < 12; i++) out[i] = webp.charCodeAt(i - 8);
    out[12] = 0x58;
    out[13] = 0x58;
    out[14] = 0x58;
    out[15] = 0x58; // 'XXXX' (unknown chunk)
    // payloadSize = 0x80000004 (overflowed to a negative int32 pre-fix).
    out[16] = 0x04;
    out[17] = 0x00;
    out[18] = 0x00;
    out[19] = 0x80;

    const dims = readHeaderDimensions(out);
    expect(dims).toBeNull();
  });

  it('parses VP8L with version bits set and does not let them inflate height (P2)', () => {
    // VP8L 32-bit value: bits 0..13 = w-1, bits 14..27 = h-1, bits 28..30 =
    // version. A version of 1 must not leak into the decoded height.
    const out = new Uint8Array(12 + 8 + 5);
    const riff = 'RIFF';
    const webp = 'WEBP';
    for (let i = 0; i < 4; i++) out[i] = riff.charCodeAt(i);
    for (let i = 8; i < 12; i++) out[i] = webp.charCodeAt(i - 8);
    out[12] = 0x56;
    out[13] = 0x50;
    out[14] = 0x38;
    out[15] = 0x4c; // 'L'
    out[16] = 5;
    out[20] = 0x2f; // signature
    // 2x2 with version=1 in bits 28..30: (1 | (1 << 14) | (1 << 28)).
    const value = (2 - 1) | ((2 - 1) << 14) | (1 << 28);
    out[21] = value & 0xff;
    out[22] = (value >>> 8) & 0xff;
    out[23] = (value >>> 16) & 0xff;
    out[24] = (value >>> 24) & 0xff;

    const dims = readHeaderDimensions(out);
    expect(dims).not.toBeNull();
    expect(dims!.width).toBe(2);
    expect(dims!.height).toBe(2);
  });

  it('rejects a lossy VP8 inter-frame (no reliable dimensions)', () => {
    const out = new Uint8Array(12 + 8 + 10);
    const riff = 'RIFF';
    const webp = 'WEBP';
    for (let i = 0; i < 4; i++) out[i] = riff.charCodeAt(i);
    for (let i = 8; i < 12; i++) out[i] = webp.charCodeAt(i - 8);
    out[12] = 0x56;
    out[13] = 0x50;
    out[14] = 0x38;
    out[15] = 0x20; // ' '
    out[16] = 10;
    out[20] = 0x91; // frame-type LSB = 1 => inter-frame
    expect(readHeaderDimensions(out)).toBeNull();
  });

  it('rejects a lossy VP8 with a wrong key-frame start code', () => {
    const out = new Uint8Array(12 + 8 + 10);
    const riff = 'RIFF';
    const webp = 'WEBP';
    for (let i = 0; i < 4; i++) out[i] = riff.charCodeAt(i);
    for (let i = 8; i < 12; i++) out[i] = webp.charCodeAt(i - 8);
    out[12] = 0x56;
    out[13] = 0x50;
    out[14] = 0x38;
    out[15] = 0x20; // ' '
    out[16] = 10;
    out[20] = 0x90; // key-frame bit set (LSB 0)
    // start code at payload+3..5 wrong (real key frames use 9d 01 2a)
    out[23] = 0x00;
    out[24] = 0x00;
    out[25] = 0x00;
    expect(readHeaderDimensions(out)).toBeNull();
  });

  it('rejects a VP8L with a wrong signature byte', () => {
    const out = new Uint8Array(12 + 8 + 5);
    const riff = 'RIFF';
    const webp = 'WEBP';
    for (let i = 0; i < 4; i++) out[i] = riff.charCodeAt(i);
    for (let i = 8; i < 12; i++) out[i] = webp.charCodeAt(i - 8);
    out[12] = 0x56;
    out[13] = 0x50;
    out[14] = 0x38;
    out[15] = 0x4c; // 'L'
    out[16] = 5;
    out[20] = 0x00; // must be 0x2f
    expect(readHeaderDimensions(out)).toBeNull();
  });
});

describe('readHeaderDimensions — invalid / undeterminable', () => {
  it('returns null for a blank / too-short buffer', () => {
    expect(readHeaderDimensions(new Uint8Array(0))).toBeNull();
    expect(readHeaderDimensions(new Uint8Array([1, 2, 3]))).toBeNull();
  });

  it('returns null for an unknown/unsupported signature', () => {
    const junk = new Uint8Array([0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09]);
    expect(readHeaderDimensions(junk)).toBeNull();
  });

  it('returns null for a malformed PNG (bad IHDR position)', () => {
    const bad = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
    expect(readHeaderDimensions(bad)).toBeNull();
  });

  it('returns null for a JPEG with no SOF segment in range', () => {
    // SOI only, no segments
    const soIOnly = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
    expect(readHeaderDimensions(soIOnly)).toBeNull();
  });
});
