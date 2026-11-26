/**
 * D1-3 — Uniform resize primitive.
 *
 * A standalone resize path (not only a compression option) that re-encodes an
 * input image to a target max dimension ("longest edge") and is honored by ALL
 * supported image formats, including BMP.
 *
 * The "longest edge ≤ maxDimension" rule is computed via the shared
 * `applyMaxDimension` semantics (see `options.ts`), so the resize behavior is
 * identical to the per-compressor `maxDimension` handling — but exposed as a
 * self-contained, reusable engine function that the workspace processor
 * (D1-4) can call directly.
 *
 * Output dimensions are TRUTHFUL: the returned `width`/`height` reflect the
 * actual resized output (Product Map §5 / R-8), not the source dimensions.
 *
 * R-15: this engine consumes inputs that the workspace runner has already
 * validated via `readSafeDimensions`. As defense-in-depth (matching the other
 * compressors), it re-checks the DECODED dimensions with `checkDimensions`
 * before allocating the destination canvas.
 */

import type { ImageFile } from './types';
import { applyMaxDimension, type CompressionFormat } from './options';
import { checkDimensions } from './dimension-guard';
import { encodeBmpBlob } from './compressors/bmp';

/** Options for the uniform resize primitive. */
export interface ResizeOptions {
  /** Target longest edge in px. The longest edge of the output will be ≤ this. */
  maxDimension: number;
  /** Output format. Defaults to the input's detected format. */
  format?: CompressionFormat;
  /** Encoding quality (1-100) for lossy formats. Ignored for BMP/PNG. */
  quality?: number;
  /** Preserve metadata where the encoder supports it. */
  keepMetadata?: boolean;
}

/** Result of the uniform resize primitive. */
export interface ResizeResult {
  /** The re-encoded output file. */
  file: File;
  /** Actual output width in px (truthful, reflects the resize). */
  width: number;
  /** Actual output height in px (truthful, reflects the resize). */
  height: number;
  /** Output format. */
  format: CompressionFormat;
  /** Source width in px (before resize). */
  originalWidth: number;
  /** Source height in px (before resize). */
  originalHeight: number;
  /** The max dimension that was applied. */
  maxDimension: number;
}

const FORMAT_MIME: Record<CompressionFormat, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  bmp: 'image/bmp',
};

const FORMAT_EXT: Record<CompressionFormat, string> = {
  png: 'png',
  jpeg: 'jpg',
  webp: 'webp',
  avif: 'avif',
  gif: 'gif',
  bmp: 'bmp',
};

/**
 * Detect the output format from the input file when `format` is not provided.
 * Falls back to PNG for unknown inputs.
 */
function detectFormat(input: ImageFile): CompressionFormat {
  const name = input.name.toLowerCase();
  const type = (input.type || '').toLowerCase();

  if (name.endsWith('.png') || type === 'image/png') return 'png';
  if (name.endsWith('.jpg') || name.endsWith('.jpeg') || type === 'image/jpeg') {
    return 'jpeg';
  }
  if (name.endsWith('.webp') || type === 'image/webp') return 'webp';
  if (name.endsWith('.avif') || type === 'image/avif') return 'avif';
  if (name.endsWith('.gif') || type === 'image/gif') return 'gif';
  if (
    name.endsWith('.bmp') ||
    type === 'image/bmp' ||
    type === 'image/x-ms-bmp'
  ) {
    return 'bmp';
  }
  return 'png';
}

/**
 * Decode the input image to a drawable source (`ImageBitmap` preferred, with
 * an `HTMLImageElement` fallback for formats `createImageBitmap` may not
 * support, e.g. some BMP variants).
 */
async function decodeSource(
  input: ImageFile
): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(input.data);
  } catch {
    return await loadViaImage(input.data);
  }
}

function loadViaImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode source image'));
    };
    img.src = url;
  });
}

/**
 * Type guard: an `HTMLImageElement` exposes `naturalWidth`/`naturalHeight`,
 * while an `ImageBitmap` exposes `width`/`height`. Property-based (rather than
 * `instanceof ImageBitmap`) so it also works in environments where the
 * `ImageBitmap` global is not defined (e.g. jsdom).
 */
function isHtmlImage(
  source: ImageBitmap | HTMLImageElement
): source is HTMLImageElement {
  return 'naturalWidth' in source;
}

function sourceWidth(source: ImageBitmap | HTMLImageElement): number {
  return isHtmlImage(source) ? source.naturalWidth : source.width;
}

function sourceHeight(source: ImageBitmap | HTMLImageElement): number {
  return isHtmlImage(source) ? source.naturalHeight : source.height;
}

/**
 * Encode a canvas to a Blob of the requested MIME type, rejecting when the
 * browser silently falls back to a different format (e.g. PNG for unsupported
 * AVIF/GIF encoding).
 */
function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.size === 0) {
          reject(new Error(`Failed to encode ${mimeType}.`));
          return;
        }
        if (blob.type !== mimeType) {
          reject(
            new Error(
              `Your browser does not support ${mimeType} encoding.`
            )
          );
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality / 100
    );
  });
}

/**
 * Uniform resize primitive.
 *
 * Re-encodes `input` so that its longest edge is ≤ `maxDimension`, honoring
 * the requested output `format` (defaults to the input format). Returns the
 * re-encoded file together with TRUTHFUL output dimensions.
 *
 * @param input   the image to resize (already validated by the caller's
 *                `readSafeDimensions` guard at the processing boundary)
 * @param options resize options (max dimension + optional per-format settings)
 */
export async function resizeImage(
  input: ImageFile,
  options: ResizeOptions
): Promise<ResizeResult> {
  const format = options.format ?? detectFormat(input);
  const quality = options.quality ?? 80;

  if (!input.data || !(input.data instanceof Blob)) {
    throw new Error('Invalid image file data');
  }

  const source = await decodeSource(input);

  const width = sourceWidth(source);
  const height = sourceHeight(source);

  // R-15 defense-in-depth: reject over-limit decoded dimensions before the
  // destination canvas (and its pixel buffer) is allocated.
  checkDimensions(width, height, input.name);

  const target = applyMaxDimension(width, height, options.maxDimension);

  const canvas = document.createElement('canvas');
  canvas.width = target.width;
  canvas.height = target.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not create canvas context');
  }

  // JPEG has no alpha channel; composite onto a white background.
  if (format === 'jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, target.width, target.height);
  }

  ctx.drawImage(source, 0, 0, target.width, target.height);

  let blob: Blob;

  if (format === 'bmp') {
    // BMP output uses the existing BMP encoder (reuses candidate selection,
    // transparency detection, and BM signature validation).
    const imageData = ctx.getImageData(0, 0, target.width, target.height);
    blob = encodeBmpBlob({
      width: target.width,
      height: target.height,
      channels: 4,
      data: new Uint8Array(imageData.data),
    });
  } else {
    blob = await canvasToBlob(canvas, FORMAT_MIME[format], quality);
  }

  const name =
    input.name.replace(/\.[^/.]+$/, '') + '.' + FORMAT_EXT[format];
  const file = new File([blob], name, {
    type: FORMAT_MIME[format],
    lastModified: Date.now(),
  });

  return {
    file,
    width: target.width,
    height: target.height,
    format,
    originalWidth: width,
    originalHeight: height,
    maxDimension: options.maxDimension,
  };
}
