import type { ImageFile, CompressionOptions, ConversionResult } from './types';
import { compressImage } from './compress-image';
import { decodeHeicToPng } from './heic-decoder';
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

    const source = sourceFormat.toLowerCase();
    const isHeicSource =
      source === 'heic' ||
      source === 'heif' ||
      imageFile.type === 'image/heic' ||
      imageFile.type === 'image/heif';

    // HEIC/HEIF is decoded to a lossless PNG first; the target encoder then
    // applies the requested quality in a single lossy step. The PNG is an
    // internal intermediate and is never exposed as the conversion result.
    let workingFile = imageFile;
    if (isHeicSource) {
      const decoded = await decodeHeicToPng(imageFile.data);
      const intermediateName = `${nameWithoutExt}.png`;
      workingFile = {
        ...imageFile,
        name: intermediateName,
        size: decoded.blob.size,
        type: 'image/png',
        data: new File([decoded.blob], intermediateName, {
          type: 'image/png',
          lastModified: Date.now(),
        }),
        ...(imageFile.metadata
          ? {
              metadata: {
                ...imageFile.metadata,
                width: decoded.width,
                height: decoded.height,
                format: 'heic',
              },
            }
          : {}),
      };
    }

    const compressionResult = await compressImage(workingFile, {
      ...options,
      format: mappedTarget as CompressionOptions['format'],
    });

    const endTime = Date.now();
    const originalSize = imageFile.size;
    const convertedSize = compressionResult.compressedSize;
    const conversionRatio =
      originalSize > 0
        ? Math.round(((originalSize - convertedSize) / originalSize) * 100)
        : 0;

    return {
      id: compressionResult.id,
      originalFile: {
        name: imageFile.name,
        size: imageFile.size,
        type: imageFile.type,
      },
      convertedFile: {
        name: convertedFilename,
        size: convertedSize,
        type: compressionResult.compressedFile.type,
        data: compressionResult.compressedFile.data,
      },
      originalSize,
      convertedSize,
      conversionRatio,
      processingTime: endTime - startTime,
      settings: {
        sourceFormat: source,
        targetFormat: targetFormat.toLowerCase(),
        quality: options.quality ?? 80,
        keepMetadata: options.keepMetadata ?? false,
        optimizationLevel: options.optimizationLevel ?? 9,
        ...(options.progressive !== undefined
          ? { progressive: options.progressive }
          : {}),
      },
      ...(compressionResult.preview ? { preview: compressionResult.preview } : {}),
      ...(imageFile.metadata ?? compressionResult.metadata
        ? { metadata: imageFile.metadata ?? compressionResult.metadata }
        : {}),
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
