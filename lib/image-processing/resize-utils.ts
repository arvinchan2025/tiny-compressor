/**
 * Shared raw-pixel resize utilities for the uniform resize primitive (D1-3).
 *
 * These helpers operate on decoded raw pixel buffers (`RawImageData`, the same
 * shape produced by `@nktkas/bmp`'s `decode` and consumed by its `encode`).
 * They are used by:
 *  - `resize.ts` (the standalone `resizeImage` primitive) for BMP output, and
 *  - `compressors/bmp.ts` so the BMP compressor honors `maxDimension`.
 *
 * Kept in a dedicated module (rather than inside `resize.ts`) to avoid a
 * circular import between `resize.ts` (which needs the BMP encoder) and
 * `compressors/bmp.ts` (which needs this scaling helper).
 */

import type { RawImageData } from '@nktkas/bmp';

/**
 * Convert raw pixel data (1/3/4 channels) to RGBA (4 channels).
 *
 * - 4 channels: passed through unchanged.
 * - 3 channels: RGB -> RGBA with alpha 255.
 * - 1 channel : grayscale -> RGBA (each channel = gray value, alpha 255).
 */
export function toRgba(raw: RawImageData): Uint8ClampedArray<ArrayBuffer> {
  const { width, height, channels, data } = raw;
  const count = width * height;
  const rgba = new Uint8ClampedArray(count * 4);

  if (channels === 4) {
    rgba.set(data);
    return rgba;
  }

  if (channels === 3) {
    for (let i = 0; i < count; i++) {
      const s = i * 3;
      const d = i * 4;
      rgba[d] = data[s]!;
      rgba[d + 1] = data[s + 1]!;
      rgba[d + 2] = data[s + 2]!;
      rgba[d + 3] = 255;
    }
    return rgba;
  }

  // 1 channel grayscale
  for (let i = 0; i < count; i++) {
    const g = data[i]!;
    const d = i * 4;
    rgba[d] = g;
    rgba[d + 1] = g;
    rgba[d + 2] = g;
    rgba[d + 3] = 255;
  }

  return rgba;
}

/**
 * Scale raw pixel data to a target width/height using a 2D canvas.
 *
 * Returns RGBA raw pixels at the target dimensions. When the target matches
 * the source dimensions, the original raw buffer is returned unchanged (no
 * re-encode / no channel conversion), so callers can skip re-encoding.
 *
 * @param raw           decoded raw pixels (1/3/4 channels)
 * @param targetWidth   target width in px
 * @param targetHeight  target height in px
 */
export function scaleRawPixels(
  raw: RawImageData,
  targetWidth: number,
  targetHeight: number
): RawImageData {
  if (raw.width === targetWidth && raw.height === targetHeight) {
    return raw;
  }

  const rgba = toRgba(raw);

  const sourceCanvas = document.createElement('canvas');
  sourceCanvas.width = raw.width;
  sourceCanvas.height = raw.height;
  const sourceCtx = sourceCanvas.getContext('2d');
  if (!sourceCtx) {
    throw new Error('Could not create source canvas context');
  }
  sourceCtx.putImageData(new ImageData(rgba, raw.width, raw.height), 0, 0);

  const targetCanvas = document.createElement('canvas');
  targetCanvas.width = targetWidth;
  targetCanvas.height = targetHeight;
  const targetCtx = targetCanvas.getContext('2d');
  if (!targetCtx) {
    throw new Error('Could not create target canvas context');
  }
  targetCtx.drawImage(sourceCanvas, 0, 0, targetWidth, targetHeight);

  const out = targetCtx.getImageData(0, 0, targetWidth, targetHeight);

  return {
    width: targetWidth,
    height: targetHeight,
    channels: 4,
    data: new Uint8Array(out.data),
  };
}
