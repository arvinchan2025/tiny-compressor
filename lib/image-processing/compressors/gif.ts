import type { ImageFile, CompressionOptions, CompressionResult } from '@/lib/image-processing/types';
import { normalizeCompressionOptions, applyMaxDimension } from '@/lib/image-processing/options';
import { assertSafeToProcess } from '@/lib/image-processing/safe-processing';
import { checkDimensions } from '@/lib/image-processing/dimension-guard';

/**
 * GIF 处理（实验性）。
 *
 * 注意：当前为最小实现——解码源图为单帧并重编码为 static GIF。
 * 不保留动画帧，也没有调色板量化/真实压缩，`quality`/`colors` 等参数对输出无实际影响。
 * 因此该工具保持 `needs-review + noindex`，UI 以"实验性"标注，不承诺未实现的压缩质量。
 */
export async function compressGif(imageFile: ImageFile, options: CompressionOptions): Promise<CompressionResult> {
  const { quality } = normalizeCompressionOptions(options);

  // 验证 imageFile.data 是否有效
  if (!imageFile.data || !(imageFile.data instanceof Blob)) {
    throw new Error('Invalid image file data');
  }

  // A3 (R-15): reject over-limit / invalid images BEFORE any full-pixel decode
  // or canvas allocation below.
  const safeMetadata = await assertSafeToProcess(imageFile);
  if (!imageFile.metadata) {
    imageFile.metadata = safeMetadata;
  }

  // 创建 canvas
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  // 加载图像
  const img = new Image();
  const imgUrl = URL.createObjectURL(imageFile.data);

  try {
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = imgUrl;
    });

    // A3 (R-15): defense-in-depth — re-check the DECODED dimensions before any
    // canvas allocation, in case the header/gate metadata and the actual decode
    // ever disagree.
    checkDimensions(img.width, img.height, imageFile.name);

    const target = applyMaxDimension(img.width, img.height, options.maxDimension);

    canvas.width = target.width;
    canvas.height = target.height;

    // 绘制图像
    ctx.drawImage(img, 0, 0, target.width, target.height);

    // 转换为 Blob
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to create blob'));
          return;
        }
        if (blob.type !== 'image/gif') {
          reject(new Error('Your browser does not support GIF encoding.'));
          return;
        }
        resolve(blob);
      }, 'image/gif', quality / 100);
    });

    // 创建预览（workspace 路径通过 preview:false 跳过）
    const preview =
      options.preview === false ? undefined : URL.createObjectURL(blob);

    const result: CompressionResult = {
      id: `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      originalFile: {
        name: imageFile.name,
        size: imageFile.size,
        type: imageFile.type
      },
      compressedFile: {
        name: imageFile.name.replace(/\.(png|jpg|jpeg|webp|avif|gif)$/i, '.gif'),
        size: blob.size,
        type: 'image/gif',
        data: blob
      },
      originalSize: imageFile.size,
      compressedSize: blob.size,
      compressionRatio: Math.round(((imageFile.size - blob.size) / imageFile.size) * 100),
      processingTime: 0,
      settings: options,
      ...(preview !== undefined ? { preview } : {})
    };

    if (imageFile.metadata) {
      result.metadata = imageFile.metadata;
    }

    return result;
  } finally {
    URL.revokeObjectURL(imgUrl);
  }
}
