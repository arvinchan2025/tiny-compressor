/**
 * Test fixture builders for image FILE HEADERS (no pixel data needed).
 *
 * These produce byte arrays whose headers encode real dimensions, so the
 * pre-decode header reader (`dimension-reader.ts`) can parse them WITHOUT
 * decoding. Pixel payloads are intentionally omitted/blank — the header reader
 * only reads the header region.
 */

function pngHeader(width: number, height: number): Uint8Array {
  // 8-byte signature + IHDR chunk (length, 'IHDR', w, h, bitdepth, colortype, comp, filter, interlace, crc)
  const out = new Uint8Array(8 + 4 + 4 + 4 + 4 + 4 + 4 + 4 + 1 + 4);
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  sig.forEach((b, i) => (out[i] = b));
  // length = 13
  out[8] = 0;
  out[9] = 0;
  out[10] = 0;
  out[11] = 13;
  out[12] = 0x49; // I
  out[13] = 0x48; // H
  out[14] = 0x44; // D
  out[15] = 0x52; // R
  // width big-endian at 16..19
  out[16] = (width >>> 24) & 0xff;
  out[17] = (width >>> 16) & 0xff;
  out[18] = (width >>> 8) & 0xff;
  out[19] = width & 0xff;
  // height big-endian at 20..23
  out[20] = (height >>> 24) & 0xff;
  out[21] = (height >>> 16) & 0xff;
  out[22] = (height >>> 8) & 0xff;
  out[23] = height & 0xff;
  return out;
}

function jpegHeader(width: number, height: number): Uint8Array {
  // SOI (FFD8) + APP0 segment (FF E0 len 16) + SOF0 segment (FF C0 len 17)
  // SOF0: precision(1) height(2) width(2)
  const out = new Uint8Array(2 + 2 + 16 + 2 + 17);
  let o = 0;
  out[o++] = 0xff;
  out[o++] = 0xd8; // SOI
  // APP0
  out[o++] = 0xff;
  out[o++] = 0xe0;
  out[o++] = 0x00;
  out[o++] = 16;
  o += 16 - 2; // pad
  // SOF0
  out[o++] = 0xff;
  out[o++] = 0xc0;
  out[o++] = 0x00;
  out[o++] = 17;
  out[o++] = 8; // precision
  out[o++] = (height >> 8) & 0xff;
  out[o++] = height & 0xff;
  out[o++] = (width >> 8) & 0xff;
  out[o++] = width & 0xff;
  return out;
}

function gifHeader(width: number, height: number): Uint8Array {
  // 'GIF89a' + LSD (w u16le, h u16le, ...)
  const out = new Uint8Array(13);
  const sig = 'GIF89a';
  for (let i = 0; i < 6; i++) out[i] = sig.charCodeAt(i);
  out[6] = width & 0xff;
  out[7] = (width >> 8) & 0xff;
  out[8] = height & 0xff;
  out[9] = (height >> 8) & 0xff;
  return out;
}

function bmpHeader(width: number, height: number): Uint8Array {
  // 'BM' + BITMAPINFOHEADER (size 40) at 14; width at 18, height at 22 (u32le)
  const out = new Uint8Array(54);
  out[0] = 0x42; // B
  out[1] = 0x4d; // M
  // DIB size at 14
  out[14] = 40;
  // width at 18
  out[18] = width & 0xff;
  out[19] = (width >> 8) & 0xff;
  out[20] = (width >> 16) & 0xff;
  out[21] = (width >>> 24) & 0xff;
  // height at 22
  out[22] = height & 0xff;
  out[23] = (height >> 8) & 0xff;
  out[24] = (height >> 16) & 0xff;
  out[25] = (height >>> 24) & 0xff;
  return out;
}

function webpLossyHeader(width: number, height: number): Uint8Array {
  // RIFF....WEBP + VP8  chunk: frame tag, start code 0x9D 0x01 0x2A,
  // then w at payload+6 (u16le), h at +8 (14-bit, 2 scale bits each).
  const out = new Uint8Array(12 + 8 + 10);
  const riff = 'RIFF';
  const webp = 'WEBP';
  for (let i = 0; i < 4; i++) out[i] = riff.charCodeAt(i);
  for (let i = 8; i < 12; i++) out[i] = webp.charCodeAt(i - 8);
  // RIFF file size field at 4..7 (little-endian); placeholder 0 is fine.
  // 'WEBP' signature preserved at 8..11.
  // VP8  chunk header
  out[12] = 0x56; // V
  out[13] = 0x50; // P
  out[14] = 0x38; // 8
  out[15] = 0x20; // space
  out[16] = 10; // payloadSize
  let p = 20;
  // Frame tag: key frame bit (LSB) = 0, version 0, show_frame 1 -> 0x90.
  out[p] = 0x90;
  // Start code identifying a key frame, per libwebp.
  out[p + 3] = 0x9d;
  out[p + 4] = 0x01;
  out[p + 5] = 0x2a;
  out[p + 6] = width & 0xff;
  out[p + 7] = (width >> 8) & 0xff;
  out[p + 8] = height & 0xff;
  out[p + 9] = (height >> 8) & 0xff;
  return out;
}

function webpLosslessHeader(width: number, height: number): Uint8Array {
  // VP8L chunk: signature 0x2f, then a 32-bit LITTLE-ENDIAN value:
  //   bits 0..13 = width - 1, bits 14..27 = height - 1.
  const out = new Uint8Array(12 + 8 + 5);
  const riff = 'RIFF';
  const webp = 'WEBP';
  for (let i = 0; i < 4; i++) out[i] = riff.charCodeAt(i);
  for (let i = 8; i < 12; i++) out[i] = webp.charCodeAt(i - 8);
  out[12] = 0x56;
  out[13] = 0x50;
  out[14] = 0x38;
  out[15] = 0x4c; // 'L'
  out[16] = 5; // payloadSize
  let p = 20;
  out[p] = 0x2f; // signature

  const value = (width - 1) | ((height - 1) << 14);
  out[p + 1] = value & 0xff;
  out[p + 2] = (value >>> 8) & 0xff;
  out[p + 3] = (value >>> 16) & 0xff;
  out[p + 4] = (value >>> 24) & 0xff;
  return out;
}

function avifHeader(width: number, height: number): Uint8Array {
  // ftyp (avif) + meta > iprp > ipco > ispe{ w, h }
  // Layout (small): ftyp, mdat placeholder not needed.
  const ftyp = bytes(
    box('ftyp', [0x61, 0x76, 0x69, 0x66, 0x00, 0x00, 0x00, 0x00])
  );
  const ispe = bytes(
    box('ispe', [0x00, 0x00, 0x00, 0x00, // full box version/flags
      (width >>> 24) & 0xff, (width >>> 16) & 0xff, (width >>> 8) & 0xff, width & 0xff,
      (height >>> 24) & 0xff, (height >>> 16) & 0xff, (height >>> 8) & 0xff, height & 0xff])
  );
  const ipco = bytes(box('ipco', Array.from(ispe)));
  const iprp = bytes(box('iprp', Array.from(ipco)));
  const metaBody = concat([0x00, 0x00, 0x00, 0x00], Array.from(iprp)); // full box header
  const meta = bytes(box('meta', metaBody));
  return concat(ftyp, meta);
}

function heicHeader(width: number, height: number): Uint8Array {
  // ftyp (mif1 + compatible heic) + meta > iprp > ipco > two ispe boxes:
  // a 512×512 thumbnail first and the full-size image second. The reader must
  // choose the largest ispe, not the first one.
  const brand = (value: string) => value.split('').map((c) => c.charCodeAt(0));
  const ftyp = bytes(
    box('ftyp', [...brand('mif1'), 0x00, 0x00, 0x00, 0x00, ...brand('mif1'), ...brand('heic')])
  );
  const ispePayload = (w: number, h: number) => [
    0x00, 0x00, 0x00, 0x00,
    (w >>> 24) & 0xff, (w >>> 16) & 0xff, (w >>> 8) & 0xff, w & 0xff,
    (h >>> 24) & 0xff, (h >>> 16) & 0xff, (h >>> 8) & 0xff, h & 0xff,
  ];
  const thumbnail = bytes(box('ispe', ispePayload(512, 512)));
  const full = bytes(box('ispe', ispePayload(width, height)));
  const ipco = bytes(box('ipco', [...thumbnail, ...full]));
  const iprp = bytes(box('iprp', [...ipco]));
  const metaBody = [0x00, 0x00, 0x00, 0x00, ...iprp];
  const meta = bytes(box('meta', metaBody));
  return toUint8(concat(ftyp, meta));
}

function box(type: string, payload: number[]): number[] {
  const hdr = [(payload.length + 8) >>> 24 & 0xff, ((payload.length + 8) >>> 16) & 0xff, ((payload.length + 8) >>> 8) & 0xff, (payload.length + 8) & 0xff];
  const t = type.split('').map((c) => c.charCodeAt(0));
  return concat(hdr, t, payload);
}

function bytes(arr: number[]): number[] {
  return arr;
}

function concat(...parts: Array<ArrayLike<number>>): number[] {
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Array<number>(total);
  let o = 0;
  for (const p of parts) {
    for (let i = 0; i < p.length; i++) out[o++] = p[i];
  }
  return out;
}

function toUint8(arr: number[]): Uint8Array {
  return new Uint8Array(arr);
}

export const headerFixtures = {
  png: (w: number, h: number) => toUint8(Array.from(pngHeader(w, h))),
  jpeg: (w: number, h: number) => toUint8(Array.from(jpegHeader(w, h))),
  gif: (w: number, h: number) => toUint8(Array.from(gifHeader(w, h))),
  bmp: (w: number, h: number) => toUint8(Array.from(bmpHeader(w, h))),
  webp: (w: number, h: number) => toUint8(Array.from(webpLossyHeader(w, h))),
  webpL: (w: number, h: number) => toUint8(Array.from(webpLosslessHeader(w, h))),
  avif: (w: number, h: number) => toUint8(Array.from(avifHeader(w, h))),
  heic: (w: number, h: number) => heicHeader(w, h),
};

/** Build a Blob from header bytes with the given MIME. */
export function headerBlob(header: Uint8Array, type = 'image/png'): Blob {
  return new Blob([header as unknown as BlobPart], { type });
}
