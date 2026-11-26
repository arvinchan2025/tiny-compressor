/**
 * Workspace engine injection functions (Phase B).
 *
 * These factories produce the `processFile` hook that the frozen batch runner
 * (`lib/image-processing/workspace/batch.ts`) invokes per file. They translate
 * the runner's generic `PendingFileProcess` (with `Record<string, unknown>`
 * settings) into the typed image-processing calls (`compressImage` /
 * `convertImage`) and normalize the output into the runner's expected shape.
 *
 * IMPORTANT: these functions are INJECTED into the runner only. They must NOT
 * call `runBatch` themselves and must not be invoked by any code other than
 * the runner. The runner enforces the R-15 pre-allocation security check
 * (`readSafeDimensions`) BEFORE calling them, so no extra validation is done
 * here.
 */

import type { ProcessFile } from '@/lib/image-processing/workspace/batch';
import type {
  CompressionOptions,
  ImageFile,
} from '@/lib/image-processing/types';
import { compressImage } from '@/lib/image-processing/compress-image';
import { convertImage } from '@/lib/image-processing/convert-image';
import { resizeImage } from '@/lib/image-processing/resize';
import {
  FORMAT_DEFAULTS,
  normalizeCompressionOptions,
  type CompressionFormat,
} from '@/lib/image-processing/options';

/** Default longest-edge target (px) when no maxDimension setting is present. */
const DEFAULT_MAX_DIMENSION = 1920;

/** Build the `ImageFile` handed to the image-processing library. */
function buildImageFile(item: Parameters<ProcessFile>[0]): ImageFile {
  return {
    id: item.file.id,
    name: item.file.name,
    size: item.file.size,
    type: item.file.type,
    lastModified: (item.file.file as File).lastModified,
    data: item.file.file,
    preview: '',
    ...(item.metadata !== undefined ? { metadata: item.metadata } : {}),
  };
}

/**
 * Coerce a raw settings value to a number, or return `undefined` when it is
 * absent or not a finite number.
 */
function toNumber(value: unknown): number | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Create the injected `processFile` for the Compress tool.
 *
 * Maps the effective per-file settings onto `CompressionOptions`, fills
 * defaults via `normalizeCompressionOptions`, and returns the compressed
 * output in the runner's expected shape.
 *
 * @param format Target compression format (e.g. 'jpeg', 'webp', 'png').
 */
export function createCompressProcessFile(format: string): ProcessFile {
  return async (item) => {
    const libFile = buildImageFile(item);

    const rawQuality = toNumber(item.settings['quality']);
    const quality =
      rawQuality !== undefined
        ? Math.min(100, Math.max(1, rawQuality))
        : (FORMAT_DEFAULTS[format as CompressionFormat]?.quality ?? 80);

    const maxDimension = toNumber(item.settings['maxDimension']);
    const targetSize = toNumber(item.settings['targetSize']);
    const optimizationLevel = toNumber(item.settings['optimizationLevel']);
    const method = toNumber(item.settings['method']);
    const speed = toNumber(item.settings['speed']);
    const colors = toNumber(item.settings['colors']);

    const options: Partial<CompressionOptions> &
      Pick<CompressionOptions, 'format'> = {
      format: format as CompressionOptions['format'],
      quality,
      // The workspace never consumes result previews; skip creating the
      // object URL so batch processing cannot leak one per file.
      preview: false,
      ...(item.settings['keepMetadata'] !== undefined
        ? { keepMetadata: Boolean(item.settings['keepMetadata']) }
        : {}),
      ...(maxDimension !== undefined ? { maxDimension } : {}),
      ...(targetSize !== undefined ? { targetSize } : {}),
      ...(item.settings['lossless'] !== undefined
        ? { lossless: Boolean(item.settings['lossless']) }
        : {}),
      ...(optimizationLevel !== undefined ? { optimizationLevel } : {}),
      ...(item.settings['progressive'] !== undefined
        ? { progressive: Boolean(item.settings['progressive']) }
        : {}),
      ...(method !== undefined ? { method } : {}),
      ...(speed !== undefined ? { speed } : {}),
      ...(colors !== undefined ? { colors } : {}),
      ...(item.settings['optimizeFrames'] !== undefined
        ? { optimizeFrames: Boolean(item.settings['optimizeFrames']) }
        : {}),
    };

    const r = await compressImage(libFile, normalizeCompressionOptions(options));

    return {
      name: r.compressedFile.name,
      size: r.compressedFile.size,
      type: r.compressedFile.type,
      data: r.compressedFile.data,
    };
  };
}

/**
 * Create the injected `processFile` for the Convert tool.
 *
 * Converts each file from `sourceFormat` to `targetFormat` and returns the
 * converted output in the runner's expected shape.
 *
 * @param sourceFormat Source format (e.g. 'png').
 * @param targetFormat Target format (e.g. 'webp').
 */
export function createConvertProcessFile(
  sourceFormat: string,
  targetFormat: string
): ProcessFile {
  return async (item) => {
    const libFile = buildImageFile(item);

    const r = await convertImage(libFile, sourceFormat, targetFormat, {
      quality: Number(item.settings['quality']) || 80,
      // The workspace never consumes result previews.
      preview: false,
      ...(item.settings['keepMetadata'] !== undefined
        ? { keepMetadata: Boolean(item.settings['keepMetadata']) }
        : {}),
    });

    return {
      name: r.convertedFile.name,
      size: r.convertedFile.size,
      type: r.convertedFile.type,
      data: r.convertedFile.data,
    };
  };
}

/**
 * Create the injected `processFile` for the Resize tool.
 *
 * Reads the effective per-file `maxDimension` setting (longest edge), falls
 * back to `DEFAULT_MAX_DIMENSION` when absent, and calls the uniform resize
 * primitive (`resizeImage`). The output format defaults to the input's
 * detected format (the engine's behavior when `format` is omitted). Returns
 * the resized output in the runner's expected shape.
 *
 * @param format Optional output format; when omitted the engine preserves the
 *               input's detected format.
 */
export function createResizeProcessFile(format?: string): ProcessFile {
  return async (item) => {
    const libFile = buildImageFile(item);

    const rawMaxDimension = toNumber(item.settings['maxDimension']);
    const maxDimension =
      rawMaxDimension !== undefined && rawMaxDimension > 0
        ? rawMaxDimension
        : DEFAULT_MAX_DIMENSION;

    const rawQuality = toNumber(item.settings['quality']);
    const r = await resizeImage(libFile, {
      maxDimension,
      ...(format !== undefined ? { format: format as CompressionFormat } : {}),
      ...(rawQuality !== undefined ? { quality: rawQuality } : {}),
      ...(item.settings['keepMetadata'] !== undefined
        ? { keepMetadata: Boolean(item.settings['keepMetadata']) }
        : {}),
    });

    return {
      name: r.file.name,
      size: r.file.size,
      type: r.file.type,
      data: r.file,
    };
  };
}
