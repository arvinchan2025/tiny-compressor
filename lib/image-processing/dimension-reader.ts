/**
 * R-15 — Pre-decode image dimension reader.
 *
 * Reads image WIDTH/HEIGHT from the file's header / encoding metadata WITHOUT
 * decoding the image. This is the only way to satisfy "reject before full
 * image decode": browser APIs like `new Image()` + `onload` or
 * `createImageBitmap` decode the image (at least far enough to establish
 * dimensions, and often the full pixel buffer) before returning, so they are
 * NOT acceptable for the pre-decode safety gate.
 *
 * Supported formats (header/metadata method):
 *  - PNG   : IHDR chunk (bytes 16..23): width, height (32-bit big-endian)
 *  - JPEG  : SOF0..SOF15 marker height/width (scan of frame segments)
 *  - WebP  : VP8 (lossy) / VP8L (lossless) / VP8X (extended) chunk dimensions
 *  - GIF   : Logical Screen Descriptor (offset 6..9): width, height (LE)
 *  - BMP   : BITMAPINFOHEADER (or BITMAPCOREHEADER) width/height
 *  - AVIF  : `ispe` box inside the `meta`/`iprp`/`ipco` hierarchy (ISO-BMFF)
 *
 * If the dimensions cannot be reliably determined from the header alone, the
 * reader returns `null`; callers MUST then reject (safe-reject) the input
 * rather than fall back to a decoding API.
 */

export interface HeaderDimensions {
  width: number;
  height: number;
  /** Human-readable format id detected, for diagnostics/tests. */
  format: string;
}

/**
 * Read dimensions from the image header bytes. Returns `null` when the format
 * is unsupported, the header is malformed, or dimensions cannot be determined
 * without decoding.
 */
export function readHeaderDimensions(
  bytes: Uint8Array
): HeaderDimensions | null {
  if (!bytes || bytes.length < 8) {
    return null;
  }

  // PNG: signature + IHDR
  const png = readPng(bytes);
  if (png) return png;

  // GIF: 'GIF87a' / 'GIF89a'
  const gif = readGif(bytes);
  if (gif) return gif;

  // JPEG: FFD8 FF...
  const jpeg = readJpeg(bytes);
  if (jpeg) return jpeg;

  // BMP: 'BM'
  const bmp = readBmp(bytes);
  if (bmp) return bmp;

  // WebP: RIFF....WEBP
  const webp = readWebp(bytes);
  if (webp) return webp;

  // AVIF: ftyp brand avif/avis then meta/ispe
  const avif = readAvif(bytes);
  if (avif) return avif;

  return null;
}

function u16(bytes: Uint8Array, off: number): number {
  return (bytes[off]! << 8) | bytes[off + 1]!;
}

function u16le(bytes: Uint8Array, off: number): number {
  return bytes[off]! | (bytes[off + 1]! << 8);
}

function u32be(bytes: Uint8Array, off: number): number {
  return (
    bytes[off]! * 0x1000000 +
    ((bytes[off + 1]! << 16) |
      (bytes[off + 2]! << 8) |
      bytes[off + 3]!)
  );
}

function u32le(bytes: Uint8Array, off: number): number {
  // Must stay UNSIGNED: raw bitwise OR coerces to signed int32, so a RIFF or
  // chunk size >= 0x80000000 would become negative. A negative payloadSize in
  // readWebp would move the scan offset backwards and could loop forever.
  return (
    (bytes[off]! |
      (bytes[off + 1]! << 8) |
      (bytes[off + 2]! << 16) |
      (bytes[off + 3]! << 24)) >>>
    0
  );
}

function ascii(bytes: Uint8Array, off: number, len: number): string {
  let s = '';
  for (let i = 0; i < len; i++) {
    const c = bytes[off + i];
    if (c === undefined) break;
    s += String.fromCharCode(c);
  }
  return s;
}

function readPng(bytes: Uint8Array): HeaderDimensions | null {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let i = 0; i < sig.length; i++) {
    if (bytes[i] !== sig[i]) return null;
  }
  // First chunk must be IHDR: length(4) 'IHDR' width(4) height(4)
  if (ascii(bytes, 12, 4) !== 'IHDR') return null;
  if (bytes.length < 24) return null;
  return {
    width: u32be(bytes, 16),
    height: u32be(bytes, 20),
    format: 'png',
  };
}

function readGif(bytes: Uint8Array): HeaderDimensions | null {
  const sig = ascii(bytes, 0, 6);
  if (sig !== 'GIF87a' && sig !== 'GIF89a') return null;
  if (bytes.length < 10) return null;
  return {
    width: u16le(bytes, 6),
    height: u16le(bytes, 8),
    format: 'gif',
  };
}

// JPEG markers with frame height/width (SOF0..SOF15 excluding DHT/DAC/JPGn)
const SOF_MARKERS = new Set<number>([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);

function readJpeg(bytes: Uint8Array): HeaderDimensions | null {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;

  let i = 2;
  const len = bytes.length;
  while (i + 3 < len) {
    // Scan for marker
    if (bytes[i] !== 0xff) {
      i += 1;
      continue;
    }
    const marker = bytes[i + 1]!;
    // Standalone / fill markers with no length
    if (
      marker === 0x01 ||
      (marker >= 0xd0 && marker <= 0xd9) ||
      marker === 0xff
    ) {
      i += 2;
      continue;
    }
    if (SOF_MARKERS.has(marker)) {
      // SOF segment: ff marker length(2) precision(1) height(2) width(2)
      if (i + 9 > len) return null;
      const precision = bytes[i + 4]!;
      const height = u16(bytes, i + 5);
      const width = u16(bytes, i + 7);
      if (precision !== 8 && precision !== 12 && precision !== 16) return null;
      return { width, height, format: 'jpeg' };
    }
    // Generic segment with 2-byte length
    if (i + 4 > len) return null;
    const segLen = u16(bytes, i + 2);
    i += 2 + segLen;
  }
  return null;
}

function readBmp(bytes: Uint8Array): HeaderDimensions | null {
  if (ascii(bytes, 0, 2) !== 'BM') return null;
  if (bytes.length < 26) return null;
  const dibSize = u32le(bytes, 14);

  if (dibSize === 40 || dibSize === 52 || dibSize === 56 || dibSize === 108 || dibSize === 124) {
    // BITMAPINFOHEADER / variants: width int32, height int32. Both may carry a
    // sign bit (top-down DIBs encode a negative height; a negative width is
    // malformed per spec). Mask the sign bit on BOTH to treat the magnitude as
    // the dimension for the guard (already-unsigned values, mask is defensive).
    const width = u32le(bytes, 18) & 0x7fffffff;
    const height = u32le(bytes, 22) & 0x7fffffff;
    return { width, height, format: 'bmp' };
  }

  if (dibSize === 12) {
    // BITMAPCOREHEADER: width u16, height u16
    if (bytes.length < 24) return null;
    return { width: u16le(bytes, 18), height: u16le(bytes, 20), format: 'bmp' };
  }

  return null;
}

function readWebp(bytes: Uint8Array): HeaderDimensions | null {
  if (ascii(bytes, 0, 4) !== 'RIFF') return null;
  if (ascii(bytes, 8, 4) !== 'WEBP') return null;

  let offset = 12;
  const len = bytes.length;
  while (offset + 8 <= len) {
    const fourCC = ascii(bytes, offset, 4);
    const payloadSize = u32le(bytes, offset + 4);
    const payload = offset + 8;
    // Do NOT require the whole declared chunk (compressed frame data) to be
    // present in the bounded header read — that would reject large real WebP
    // files. Only the bytes each branch actually reads must be available.

    if (fourCC === 'VP8 ' && payloadSize >= 10) {
      // Lossy: frame tag (3 bytes, LSB-first). The frame-type bit is the LSB
      // of the first tag byte: 0 = key frame, 1 = inter frame. Inter frames
      // carry no dimensions in this position, so they are rejected. A key
      // frame is also identified by the 3-byte start code 0x9D 0x01 0x2A that
      // follows the frame tag (mirrors libwebp's checks).
      if (payload + 10 > len) return null;
      if ((bytes[payload]! & 0x01) !== 0x00) {
        return null;
      }
      if (
        bytes[payload + 3]! !== 0x9d ||
        bytes[payload + 4]! !== 0x01 ||
        bytes[payload + 5]! !== 0x2a
      ) {
        return null;
      }
      const width = u16le(bytes, payload + 6) & 0x3fff;
      const height = u16le(bytes, payload + 8) & 0x3fff;
      return { width, height, format: 'webp' };
    }

    if (fourCC === 'VP8L' && payloadSize >= 5) {
      // Lossless: signature byte 0x2f, then a 32-bit little-endian value:
      //   bits 0..13  = width - 1
      //   bits 14..27 = height - 1
      if (payload + 5 > len) return null;
      if (bytes[payload]! !== 0x2f) return null;
      const b1 = bytes[payload + 1]!;
      const b2 = bytes[payload + 2]!;
      const b3 = bytes[payload + 3]!;
      const b4 = bytes[payload + 4]!;
      const width = 1 + (b1 | ((b2 & 0x3f) << 8));
      // Height = bits 14..27 (14 bits). b4 holds bits 24..31; bits 28..30 are
      // the VP8L version and must NOT leak into the height (mask to 0x0f).
      const height =
        1 + (((b2 >> 6) & 0x3) | (b3 << 2) | ((b4 & 0x0f) << 10));
      return { width, height, format: 'webp' };
    }

    if (fourCC === 'VP8X' && payloadSize >= 10) {
      // Extended: w-1 (3 bytes LE) at payload+4, h-1 (3 bytes LE) at payload+7
      if (payload + 10 > len) return null;
      const width = 1 + (bytes[payload + 4]! | (bytes[payload + 5]! << 8) | (bytes[payload + 6]! << 16));
      const height = 1 + (bytes[payload + 7]! | (bytes[payload + 8]! << 8) | (bytes[payload + 9]! << 16));
      return { width, height, format: 'webp' };
    }

    const nextOffset =
      payload + (payloadSize % 2 === 1 ? payloadSize + 1 : payloadSize);
    // Defense-in-depth: the scan must always move forward. If a size field
    // ever failed to advance (should not happen now that sizes are unsigned),
    // bail out instead of looping forever.
    if (nextOffset <= offset) return null;
    offset = nextOffset;
  }
  return null;
}

/**
 * Parse an ISO-BMFF box structure at the top level of `bytes`, returning each
 * box with its payload span. Box sizes may use 32-bit, 64-bit (size=1), or
 * extend-to-end (size=0).
 */
interface IsoBox {
  type: string;
  body: number; // first payload byte
  end: number; // one past the last payload byte
}

function walkBoxes(bytes: Uint8Array, start: number, end: number): IsoBox[] {
  const boxes: IsoBox[] = [];
  let p = start;
  while (p + 8 <= end) {
    const size = u32be(bytes, p);
    let header = 8;
    let total = size;
    if (size === 0) {
      total = end - p; // box extends to end of parent
    } else if (size === 1) {
      if (p + 16 > end) break;
      const high = u32be(bytes, p + 8);
      const low = u32be(bytes, p + 12);
      total = high * 0x100000000 + low;
      header = 16;
    }
    if (total < header) break;
    const boxEnd = p + total;
    if (boxEnd > end) break;
    boxes.push({ type: ascii(bytes, p + 4, 4), body: p + header, end: boxEnd });
    p = boxEnd;
  }
  return boxes;
}

/** Payload of a `meta` box starts after its 4-byte full-box header. */
function metaPayload(box: IsoBox): number {
  return box.body + 4;
}

function readAvif(bytes: Uint8Array): HeaderDimensions | null {
  let foundAvif = false;
  const top = walkBoxes(bytes, 0, bytes.length);
  const metaBox = top.find((b) => b.type === 'meta');
  const ftyp = top.find((b) => b.type === 'ftyp');

  if (ftyp && ftyp.body + 4 <= bytes.length) {
    const major = ascii(bytes, ftyp.body, 4);
    if (major === 'avif' || major === 'avis') foundAvif = true;
  }
  if (!foundAvif || !metaBox) return null;

  // Recursively find the first `ispe` box (carries width/height).
  let firstIspe: IsoBox | null = null;
  function childStart(box: IsoBox): number {
    // Only `meta` boxes carry a 4-byte full-box header before their children.
    return box.type === 'meta' ? metaPayload(box) : box.body;
  }
  function findIspe(box: IsoBox): boolean {
    const children = walkBoxes(bytes, childStart(box), box.end);
    for (const c of children) {
      if (c.type === 'ispe') {
        firstIspe = c;
        return true;
      }
      if (['iprp', 'ipco', 'meta', 'iinf', 'iloc', 'pitm', 'iref'].includes(c.type)) {
        if (findIspe(c)) return true;
      }
    }
    return false;
  }

  // meta children start after its full-box header.
  const metaChildren = walkBoxes(bytes, metaPayload(metaBox), metaBox.end);
  for (const c of metaChildren) {
    if (c.type === 'ispe') {
      firstIspe = c;
      break;
    }
    if (['iprp', 'ipco', 'meta', 'iinf', 'iloc', 'pitm', 'iref'].includes(c.type)) {
      if (findIspe(c)) break;
    }
  }

  if (!firstIspe || firstIspe.body + 8 > firstIspe.end) return null;

  // ispe is a full box: version/flags(4) then width(4 BE) height(4 BE).
  if (firstIspe.body + 4 + 8 > bytes.length) return null;
  const payload = firstIspe.body;
  const width = u32be(bytes, payload + 4);
  const height = u32be(bytes, payload + 8);
  return { width, height, format: 'avif' };
}
