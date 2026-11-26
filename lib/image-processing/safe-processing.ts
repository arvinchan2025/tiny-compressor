/**
 * R-15 — Pre-allocation dimension safety for image processing entry points.
 *
 * This module provides a SINGLE, metadata-independent guard that every image
 * decode / canvas / full-pixel-read entry point must call BEFORE allocating a
 * full pixel buffer (createImageBitmap, canvas + getImageData, canvas.toBlob
 * full-pixel encode, `@nktkas/bmp` decode, or `browser-image-compression`
 * internal decode).
 *
 * Pre-decode guarantee (R-15, post external-review revision):
 *  - `metadata` present: validated directly (zero decoding; it was captured
 *    during intake via the same pre-decode header reader).
 *  - `metadata` absent: dimensions are read from the image FILE HEADER /
 *    encoding metadata (see `dimension-reader.ts`) WITHOUT decoding the image.
 *    This is strictly stronger than the previous approach that used
 *    `Image.onload`, because the browser decodes an image (at least far enough
 *    to establish dimensions, and often the full pixel buffer) before firing
 *    `onload`. This module NEVER falls back to `Image.onload` /
 *    `createImageBitmap` for the safety check.
 *  - If dimensions cannot be reliably determined from the header, the input is
 *    SAFE-REJECTED before any decoding occurs. We never proceed to a
 *    full-buffer allocation on an unknown-sized image.
 */

import type { ImageFile, ImageMetadata } from './types';
import { checkDimensions } from './dimension-guard';
import { readHeaderDimensions } from './dimension-reader';

/** Max bytes read from the file header to establish dimensions. */
const HEADER_READ_LIMIT = 16 * 1024;

/**
 * Build a minimal validated `ImageMetadata` from header dimensions. The
 * missing fields are not needed for the safety gate and are filled with
 * conservative placeholders.
 */
function metadataFromHeader(
  width: number,
  height: number,
  fileSize: number,
  format: string
): ImageMetadata {
  return {
    width,
    height,
    colorSpace: 'srgb',
    hasTransparency: false,
    colorDepth: 8,
    format,
    fileSize,
    colorMode: 'rgb',
  };
}

/**
 * Read a bounded prefix of a Blob so we can parse the header without decoding
 * or buffering the whole image.
 */
async function readHeaderBytes(data: Blob): Promise<Uint8Array> {
  const slice = data.slice(0, HEADER_READ_LIMIT);
  const buffer = await slice.arrayBuffer();
  return new Uint8Array(buffer);
}

/**
 * Resolve a validated `ImageMetadata` for a blob, with a STRICT pre-decode
 * safety guarantee: no image is decoded to obtain the dimensions.
 *
 * - If `metadata` is provided, it is validated directly (no decoding).
 * - If `metadata` is absent, the dimensions are parsed from the file header
 *   (encoding metadata). Over-limit / invalid images are rejected BEFORE any
 *   full image decode begins. Formats whose dimensions cannot be reliably read
 *   from the header are SAFE-REJECTED (an error is thrown) rather than decoded.
 *
 * @throws ImageDimensionError for over-limit / invalid / undeterminable inputs.
 */
export async function readSafeDimensions(
  data: Blob,
  name: string,
  metadata?: ImageMetadata
): Promise<ImageMetadata> {
  if (metadata) {
    checkDimensions(metadata.width, metadata.height, name);
    return metadata;
  }

  const bytes = await readHeaderBytes(data);

  // If the header is empty/zero-length, the input is not decodable anyway.
  if (!bytes || bytes.length === 0) {
    throw new Error(
      `Unable to read image dimensions for "${name}" from its header; ` +
        `the input is empty and was rejected before decoding.`
    );
  }

  const dims = readHeaderDimensions(bytes);

  if (!dims) {
    throw new Error(
      `Unable to determine safe image dimensions for "${name}" before ` +
        `decoding (unsupported or malformed header). The image was rejected ` +
        `before full decode to prevent unbounded pixel-buffer allocation.`
    );
  }

  checkDimensions(dims.width, dims.height, name);
  return metadataFromHeader(dims.width, dims.height, data.size, dims.format);
}

/**
 * Pre-allocation safety guard for an `ImageFile`.
 *
 * Call this IMMEDIATELY BEFORE any full pixel buffer is allocated or any
 * full-pixel processing begins. It throws for over-limit, invalid, or
 * header-undeterminable images, ensuring they are rejected before full image
 * decode.
 *
 * @returns the validated metadata (use it to back-fill `imageFile.metadata`).
 */
export async function assertSafeToProcess(
  imageFile: ImageFile
): Promise<ImageMetadata> {
  return readSafeDimensions(
    imageFile.data,
    imageFile.name,
    imageFile.metadata
  );
}
