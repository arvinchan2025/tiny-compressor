import type { ImageFile, CompressionOptions, CompressionResult } from './types';
import { compressPng } from '@/lib/image-processing/compressors/png';
import { compressJpeg } from '@/lib/image-processing/compressors/jpeg';
import { compressWebp } from '@/lib/image-processing/compressors/webp';
import { compressAvif } from '@/lib/image-processing/compressors/avif';
import { compressGif } from '@/lib/image-processing/compressors/gif';
import {compressBmp} from "@/lib/image-processing/compressors";
import { ImageProcessingError, errorReason, throwUnsupportedFormat } from './errors';
import { assertSafeToProcess } from './safe-processing';

/**
 * quality 驱动、支持“目标体积”模式的格式。
 * PNG/GIF/BMP 的 quality 对输出无实际影响，不参与 targetSize 迭代。
 */
const TARGET_SIZE_CAPABLE: ReadonlySet<CompressionOptions['format']> = new Set([
  'jpeg',
  'webp',
  'avif',
]);

/**
 * 计算下一轮压缩质量（纯函数，便于单测）。
 *
 * 按“与目标的平方根比值”逐步下调质量，保证单调递减且不低于下限。
 *
 * @param currentQuality 当前质量（1-100）
 * @param currentSize 当前输出字节数
 * @param targetSize 目标字节数（>0）
 * @returns 下一轮质量；若已达标或无法再降则返回 0（表示无需再压缩）
 */
export function nextTargetQuality(
  currentQuality: number,
  currentSize: number,
  targetSize: number
): number {
  if (targetSize <= 0 || currentSize <= targetSize || currentQuality <= 10) {
    return 0;
  }
  const ratio = currentSize / targetSize;
  const next = Math.floor(currentQuality / Math.sqrt(ratio));
  const clamped = Math.max(10, Math.min(next, currentQuality - 5));
  return clamped;
}

/**
 * 根据目标格式分发到对应压缩器。
 */
async function dispatch(
  imageFile: ImageFile,
  options: CompressionOptions
): Promise<CompressionResult> {
  switch (options.format) {
    case 'png':
      return await compressPng(imageFile, options);
    case 'jpeg':
      return await compressJpeg(imageFile, options);
    case 'webp':
      return await compressWebp(imageFile, options);
    case 'avif':
      return await compressAvif(imageFile, options);
    case 'gif':
      return await compressGif(imageFile, options);
    case 'bmp':
      return await compressBmp(imageFile, options);
    default:
      throwUnsupportedFormat(options.format);
  }
}

/**
 * Revoke an intermediate result's preview URL.
 *
 * During target-size iteration only the final result is returned to the
 * caller; previews created by superseded attempts would otherwise leak.
 */
function revokePreview(result: CompressionResult): void {
  if (
    result.preview !== undefined &&
    typeof URL !== 'undefined' &&
    typeof URL.revokeObjectURL === 'function'
  ) {
    URL.revokeObjectURL(result.preview);
  }
}

/**
 * 根据目标格式分发到对应压缩器，并按需对 quality 驱动格式做“目标体积”迭代。
 */
export async function compressImage(
  imageFile: ImageFile,
  options: CompressionOptions
): Promise<CompressionResult> {
  const startTime = Date.now();

  try {
    // A3 (R-15): single chokepoint for every compressor. Enforcement is
    // UNCONDITIONAL — it does not depend on `imageFile.metadata` being present.
    // If metadata is absent, `assertSafeToProcess` reads dimensions from the
    // file HEADER via `readHeaderDimensions` (pure byte parsing — NO decode API
    // is invoked) and rejects over-limit or undeterminable inputs before
    // dispatch. The chokepoint therefore guards every compressor
    // (PNG/JPEG/WebP/AVIF/GIF/BMP), including the `browser-image-compression`
    // path whose internal full-buffer allocation cannot be intercepted.
    // NOTE: `getImageMetadata` (image-file.ts) DOES decode via `Image.onload`
    // and is NOT used by the pre-decode gate.
    const safeMetadata = await assertSafeToProcess(imageFile);
    if (!imageFile.metadata) {
      // Back-fill so downstream compressors can use the validated dimensions
      // without re-reading them.
      imageFile.metadata = safeMetadata;
    }

    const { targetSize } = options;

    let result: CompressionResult;

    if (
      targetSize &&
      targetSize > 0 &&
      TARGET_SIZE_CAPABLE.has(options.format)
    ) {
      let quality = options.quality ?? 80;
      result = await dispatch(imageFile, { ...options, quality });
      let attempt = 0;
      // 在保证质量单调下降的前提下，最多迭代 4 轮逼近目标体积
      while (
        result.compressedSize > targetSize &&
        attempt < 4 &&
        quality > 10
      ) {
        quality = nextTargetQuality(quality, result.compressedSize, targetSize);
        if (quality <= 0) break;
        revokePreview(result);
        result = await dispatch(imageFile, { ...options, quality });
        attempt += 1;
      }
    } else {
      result = await dispatch(imageFile, options);
    }

    result.processingTime = Date.now() - startTime;
    return result;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new ImageProcessingError(`Image compression failed: ${errorReason(error)}`);
  }
}
