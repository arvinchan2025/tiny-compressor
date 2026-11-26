import type { ImageFile, CompressionOptions, CompressionResult } from '@/lib/image-processing/types';
import { normalizeCompressionOptions } from '@/lib/image-processing/options';
import { loadImageCompression } from '@/lib/image-processing/image-compression-loader';
import { assertSafeToProcess } from '@/lib/image-processing/safe-processing';

/**
 * WebP 压缩 - 使用 browser-image-compression
 */
export async function compressWebp(imageFile: ImageFile, options: CompressionOptions): Promise<CompressionResult> {
  const { quality, keepMetadata } = normalizeCompressionOptions(options);
  
  // 配置压缩选项
    const compressionOptions = {
      maxSizeMB: 10,
      // 仅在用户显式设置 maxDimension 时才限长；未设置（UI 默认“Original no limit”）时保持原分辨率
      maxWidthOrHeight: options.maxDimension,
      useWebWorker: false,
      fileType: 'image/webp',
      initialQuality: quality / 100,
      alwaysKeepResolution: !options.maxDimension,
      preserveExif: keepMetadata
    };
  
  try {
    // A3 (R-15): reject over-limit / invalid images BEFORE the library's
    // internal full-pixel decode (which cannot be intercepted).
    const safeMetadata = await assertSafeToProcess(imageFile);
    if (!imageFile.metadata) {
      imageFile.metadata = safeMetadata;
    }

    // 动态加载压缩库
    const imageCompression = await loadImageCompression();
    
    const compressedFile = await imageCompression(imageFile.data, compressionOptions);
    const preview =
      options.preview === false ? undefined : URL.createObjectURL(compressedFile);

    // 仅同格式压缩且未变小时保留原文件；跨格式转换仍产出目标格式（对齐 bmp.ts 语义）
    const originalSize = imageFile.size;
    const isSameFormat = imageFile.data.type === 'image/webp';
    const keepOriginal = isSameFormat && compressedFile.size >= originalSize;
    const finalData = keepOriginal ? imageFile.data : compressedFile;
    const finalSize = keepOriginal ? originalSize : compressedFile.size;
    const finalName = keepOriginal
      ? imageFile.name
      : imageFile.name.replace(/\.(png|jpg|jpeg|webp|avif|gif)$/i, '.webp');

    const result: CompressionResult = {
      id: `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      originalFile: {
        name: imageFile.name,
        size: originalSize,
        type: imageFile.type
      },
      compressedFile: {
        name: finalName,
        size: finalSize,
        type: 'image/webp',
        data: finalData
      },
      originalSize,
      compressedSize: finalSize,
      compressionRatio: Math.round(((originalSize - finalSize) / originalSize) * 100),
      processingTime: 0,
      settings: options,
      ...(preview !== undefined ? { preview } : {})
    };

    if (imageFile.metadata) {
      result.metadata = imageFile.metadata;
    }
    
    return result;
  } catch (error) {
    throw new Error(`WebP compression failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
