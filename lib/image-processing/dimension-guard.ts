/**
 * A3 — Pixel-buffer pre-allocation safety guard (R-15).
 *
 * Before any caller allocates a full pixel buffer (canvas `getImageData`,
 * `createImageBitmap`, `@nktkas/bmp` decode, `browser-image-compression`
 * decode, or `canvas.toBlob` full-pixel encode), the image dimensions and
 * total pixel count MUST be validated here so that over-limit images are
 * rejected before full-pixel processing.
 *
 * This module is a pure, testable gate. See the coverage notes at the bottom
 * of the file (or the Audit / Implementation Plan) for where it is applied.
 */

/**
 * Maximum allowed linear dimension (px) per side.
 */
export const MAX_DIMENSION = 16384;

/**
 * Maximum allowed total pixel count (width * height).
 *
 * Deliberately smaller than `MAX_DIMENSION ** 2` so that the area guard is
 * meaningful: it rejects large-area images (e.g. a very long panorama) that
 * meet the per-side limit but whose total pixel buffer would still be huge.
 * 100 megapixels is a conservative cap for browser-side image processing.
 */
export const MAX_PIXELS = 100_000_000;

/**
 * Error thrown when an image is rejected by the pre-allocation guard.
 */
export class ImageDimensionError extends Error {
  override name = 'ImageDimensionError';

  constructor(message: string) {
    super(message);
  }
}

/**
 * Pure predicate: is the dimension/pixel pair allowed?
 *
 * Handles invalid / abnormal inputs (non-finite, zero, negative, non-integer)
 * so they can never bypass the guard:
 * - non-finite width/height (NaN, Infinity) -> false
 * - non-positive width/height (0, negative) -> false
 * - non-integer width/height -> false (pixel counts are integer)
 * - width > MAX_DIMENSION or height > MAX_DIMENSION -> false
 * - width * height > MAX_PIXELS -> false (checked with lossless arithmetic)
 *
 * @isDimensionAllowed returns boolean; `checkDimensions` throws for one-line call sites.
 */
export function isDimensionAllowed(width: number, height: number): boolean {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    !Number.isInteger(width) ||
    !Number.isInteger(height)
  ) {
    return false;
  }

  if (width <= 0 || height <= 0) {
    return false;
  }

  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    return false;
  }

  // Lossless comparison to avoid float overflow at very large inputs.
  if (width > MAX_PIXELS / height) {
    return false;
  }

  return true;
}

/**
 * Validate dimensions for full pixel-buffer allocation.
 *
 * Throws `ImageDimensionError` when the image must be rejected. Call this
 * BEFORE allocating any full pixel buffer or performing full-pixel processing.
 *
 * @param width  image width in px
 * @param height image height in px
 * @param label  optional label used in the error message (e.g. file name)
 * @throws ImageDimensionError if the image is invalid or over the limit
 */
export function checkDimensions(
  width: number,
  height: number,
  label = 'image'
): void {
  if (!isDimensionAllowed(width, height)) {
    const dims = `${String(width)}x${String(height)}`;
    throw new ImageDimensionError(
      `Image dimensions (${dims}) exceed the safe limit ` +
        `(max ${MAX_DIMENSION}px per side, max ${MAX_PIXELS} pixels) and were ` +
        `rejected before full-pixel processing. (${label})`
    );
  }
}

/*
 * Coverage notes (R-15):
 *
 * The guard is applied at the points where a full pixel buffer would be
 * allocated or full-pixel processing would begin:
 *
 * 1. `image-file.ts:getImageMetadata` — after `img.onload` gives width/height
 *    and BEFORE the canvas is created / `getImageData` is called. This is the
 *    intake path (used by `createImageFile`) so every file that reaches the
 *    workspace has already been dimension-validated. Rejected images never
 *    allocate the full RGBA buffer.
 *
 * 2. `compress-image.ts:compressImage` — at the top, when
 *    `imageFile.metadata` is present. This is the single chokepoint for EVERY
 *    compressor (PNG/JPEG/WebP/AVIF/GIF/BMP), including the
 *    `browser-image-compression` path whose internal allocation cannot be
 *    intercepted — validation happens before the library is invoked.
 *
 * 3. `compressors/bmp.ts:decodeImageBlob` — after `naturalWidth/naturalHeight`
 *    and BEFORE the canvas / `getImageData`. Covers the standalone BMP
 *    non-BMP-input decode path.
 *
 * 4. `conversion.ts:convertImage` — before `createImageBitmap` (using
 *    `imageFile.metadata` if present) and again right after the ImageBitmap is
 *    decoded, before the full-size destination canvas is allocated.
 *
 * Because (2) runs for every compress operation and (1) runs at intake, all
 * full-buffer allocation entry points are guarded either by a chokepoint or by
 * an explicit guard at the allocation site. `convert-image.ts:convertImage`
 * delegates to `compressImage`, so it is covered transitively by (2) when the
 * source has metadata.
 */
