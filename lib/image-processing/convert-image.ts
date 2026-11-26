import type { ImageFile, CompressionOptions, ConversionResult } from './types';
import { compressImage } from './compress-image';
import {
  conversionError,
  errorReason,
  throwSameSourceTarget,
  throwUnsupportedFormat,
} from './errors';

const FORMAT_MAP: Record<string, string> = {
  jpg: 'jpeg',
  jpeg: 'jpeg',
  png: 'png',
  webp: 'webp',
  avif: 'avif',
  gif: 'gif',
  bmp: 'bmp',
};

/**
 * 转换图像格式（统一转换入口）。
 *
 * 压缩式转换：复用以目标格式为 format 的压缩器（compressImage）
 * 产出目标格式文件，并将其规范化为统一的 ConversionResult。
 */
export async function convertImage(
  imageFile: ImageFile,
  sourceFormat: string,
  targetFormat: string,
  options: Partial<CompressionOptions> = {}
): Promise<ConversionResult> {
  const startTime = Date.now();

  try {
    if (sourceFormat === targetFormat) {
      throwSameSourceTarget();
    }

    const mappedTarget = FORMAT_MAP[targetFormat.toLowerCase()];
    if (!mappedTarget) {
      throwUnsupportedFormat(targetFormat);
    }

    const nameWithoutExt = imageFile.name.replace(/\.[^/.]+$/, '');
    const convertedFilename = `${nameWithoutExt}.${targetFormat}`;

    const compressionResult = await compressImage(imageFile, {
      ...options,
      format: mappedTarget as CompressionOptions['format'],
    });

    const endTime = Date.now();

    return {
      id: compressionResult.id,
      originalFile: compressionResult.originalFile,
      convertedFile: {
        name: convertedFilename,
        size: compressionResult.compressedSize,
        type: compressionResult.compressedFile.type,
        data: compressionResult.compressedFile.data,
      },
      originalSize: compressionResult.originalSize,
      convertedSize: compressionResult.compressedSize,
      conversionRatio: compressionResult.compressionRatio,
      processingTime: endTime - startTime,
      settings: {
        sourceFormat: sourceFormat.toLowerCase(),
        targetFormat: targetFormat.toLowerCase(),
        quality: options.quality ?? 80,
        keepMetadata: options.keepMetadata ?? false,
        optimizationLevel: options.optimizationLevel ?? 9,
        ...(options.progressive !== undefined
          ? { progressive: options.progressive }
          : {}),
      },
      ...(compressionResult.preview ? { preview: compressionResult.preview } : {}),
      ...(compressionResult.metadata ? { metadata: compressionResult.metadata } : {}),
    };
  } catch (error) {
    throw new Error(
      conversionError(
        sourceFormat,
        targetFormat,
        errorReason(error)
      )
    );
  }
}
