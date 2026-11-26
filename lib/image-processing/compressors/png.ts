import type { ImageFile, CompressionOptions, CompressionResult } from '@/lib/image-processing/types';
import { loadImageCompression } from '@/lib/image-processing/image-compression-loader';
import { applyMaxDimension } from '@/lib/image-processing/options';
import { compressionError } from '@/lib/image-processing/errors';
import { assertSafeToProcess } from '@/lib/image-processing/safe-processing';
import { checkDimensions } from '@/lib/image-processing/dimension-guard';

/**
 * PNG 压缩 - 使用 browser-image-compression 或 Canvas API
 */
export async function compressPng(imageFile: ImageFile, options: CompressionOptions): Promise<CompressionResult> {
  // 验证 imageFile.data 是否有效
  if (!imageFile.data || !(imageFile.data instanceof Blob)) {
    throw new Error('Invalid image file data');
  }

  // A3 (R-15): reject over-limit / invalid images BEFORE any full-pixel decode
  // (covers the browser-image-compression path whose internal allocation cannot
  // be intercepted, AND the canvas fallback below).
  const safeMetadata = await assertSafeToProcess(imageFile);
  if (!imageFile.metadata) {
    imageFile.metadata = safeMetadata;
  }
  
  const originalSize = imageFile.size;
  
  // 首先尝试使用 browser-image-compression（它支持 PNG）
  try {
    // 动态加载压缩库
    const imageCompression = await loadImageCompression();
    
    // 配置压缩选项
    // browser-image-compression 对 PNG 的支持有限，但可以尝试
    const compressionOptions = {
      maxSizeMB: 10,
      // 仅在用户显式设置 maxDimension 时才限长；未设置（UI 默认“Original no limit”）时保持原分辨率
      maxWidthOrHeight: options.maxDimension,
      useWebWorker: false,
      fileType: 'image/png',
      // PNG 是无损的，quality 参数对 PNG 无效，但可以设置
      initialQuality: 1.0, // PNG 使用最高质量
      alwaysKeepResolution: !options.maxDimension,
      preserveExif: options.keepMetadata || false
    };
    
    const compressedFile = await imageCompression(imageFile.data, compressionOptions);
    
    // 仅同格式压缩且未变小时保留原文件；跨格式转换仍产出目标格式（对齐 bmp.ts 语义）
    const isSameFormat = imageFile.data.type === 'image/png';
    const keepOriginal = isSameFormat && compressedFile.size >= originalSize;
    const finalFile = keepOriginal ? imageFile.data : compressedFile;
    const finalSize = keepOriginal ? originalSize : compressedFile.size;

    if (keepOriginal) {
      console.warn(`⚠️ Compressed file is larger (${compressedFile.size} >= ${originalSize}). Using original file.`);
    }
    
    // 确保 finalFile 是 File 或 Blob
    const finalBlob = finalFile instanceof File ? finalFile : (finalFile instanceof Blob ? finalFile : new Blob([finalFile], { type: 'image/png' }));
    
    // 创建预览（workspace 路径通过 preview:false 跳过，避免创建无人回收的 URL）
    const preview =
      options.preview === false ? undefined : URL.createObjectURL(finalBlob);

    const result: CompressionResult = {
      id: `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      originalFile: {
        name: imageFile.name,
        size: originalSize,
        type: imageFile.type
      },
      compressedFile: {
        name: imageFile.name.replace(/\.(png|jpg|jpeg|webp|avif|gif)$/i, '.png'),
        size: finalSize,
        type: 'image/png',
        data: finalBlob
      },
      originalSize: originalSize,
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
    
  } catch (libraryError) {
    const errorMessage = libraryError instanceof Error ? libraryError.message : String(libraryError);
    console.error('❌ browser-image-compression failed:', errorMessage);
    console.warn('⚠️ Falling back to Canvas API...');
    
    // 回退到 Canvas API
    try {
      return await compressPngWithCanvas(imageFile, options);
    } catch (canvasError) {
      const canvasErrorMessage = canvasError instanceof Error ? canvasError.message : String(canvasError);
      console.error('❌ Canvas compression also failed:', canvasErrorMessage);
      throw new Error(compressionError('PNG', `library: ${errorMessage}; canvas: ${canvasErrorMessage}`));
    }
  }
}

/**
 * PNG 压缩 - 使用 Canvas API（回退方案）
 */
export async function compressPngWithCanvas(imageFile: ImageFile, options: CompressionOptions): Promise<CompressionResult> {
  // 验证 imageFile.data 是否有效
  if (!imageFile.data || !(imageFile.data instanceof Blob)) {
    throw new Error('Invalid image file data');
  }
  
  return new Promise((resolve, reject) => {
    const img = new Image();
    // 使用 imageFile.data 而不是 imageFile.file
    let url: string;
    try {
      url = URL.createObjectURL(imageFile.data);
    } catch (error) {
      reject(new Error(`Failed to create object URL: ${error instanceof Error ? error.message : 'Unknown error'}`));
      return;
    }
    
    img.onload = () => {
      try {
        // A3 (R-15): unconditional defensive guard before the canvas (and its
        // pixel buffer) is allocated. Unlike relying on back-filled metadata,
        // this uses the actual decoded `img.width/height`, so it is safe even
        // if `compressPngWithCanvas` is ever called standalone with no metadata.
        checkDimensions(
          img.width,
          img.height,
          imageFile.name
        );

        // 创建 canvas
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Could not get canvas context'));
          return;
        }
        
        // 计算目标尺寸（按 maxDimension 等比缩放）
        const target = applyMaxDimension(img.width, img.height, options.maxDimension);

        canvas.width = target.width;
        canvas.height = target.height;
        
        // 绘制图像
        ctx.drawImage(img, 0, 0, target.width, target.height);
        
        // 转换为 Blob（PNG 格式）
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(url);
          
          if (!blob) {
            reject(new Error('Failed to create blob'));
            return;
          }
          
          // 创建 File 对象
          const compressedFile = new File([blob], 
            imageFile.name.replace(/\.(png|jpg|jpeg|webp|avif|gif)$/i, '.png'),
            { type: 'image/png' }
          );
          
          // 创建预览（workspace 路径通过 preview:false 跳过）
          let preview: string | undefined;
          if (options.preview !== false) {
            try {
              preview = URL.createObjectURL(blob);
            } catch (error) {
              reject(new Error(`Failed to create preview URL: ${error instanceof Error ? error.message : 'Unknown error'}`));
              return;
            }
          }
          
          // 仅同格式压缩且 Canvas 重编码未变小时保留原文件
          const isSameFormat = imageFile.data.type === 'image/png';
          const keepOriginal = isSameFormat && blob.size >= imageFile.size;
          const finalBlob = keepOriginal ? imageFile.data : blob;
          const finalSize = keepOriginal ? imageFile.size : blob.size;
          const finalFileName = keepOriginal ? imageFile.name : compressedFile.name;

          if (keepOriginal) {
            console.warn(`⚠️ Canvas re-encoding resulted in larger file (${blob.size} >= ${imageFile.size}). Using original file.`);
          }

          // 如果使用原始文件，需要创建新的预览 URL。
          // preview:false 时完全不创建/返回预览。
          const finalPreview =
            options.preview === false
              ? undefined
              : keepOriginal
                ? (imageFile.preview || URL.createObjectURL(imageFile.data))
                : preview;
          
          const result: CompressionResult = {
            id: `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            originalFile: {
              name: imageFile.name,
              size: imageFile.size,
              type: imageFile.type
            },
            compressedFile: {
              name: finalFileName,
              size: finalSize,
              type: 'image/png',
              data: finalBlob instanceof Blob ? finalBlob : new Blob([finalBlob], { type: 'image/png' })
            },
            originalSize: imageFile.size,
            compressedSize: finalSize,
            compressionRatio: Math.round(((imageFile.size - finalSize) / imageFile.size) * 100),
            processingTime: 0,
            settings: options,
            ...(finalPreview !== undefined ? { preview: finalPreview } : {})
          };

          if (imageFile.metadata) {
            result.metadata = imageFile.metadata;
          }
          
          resolve(result);
        }, 'image/png', 1.0); // 使用最高质量（PNG 是无损的）
      } catch (error) {
        URL.revokeObjectURL(url);
        reject(error);
      }
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not load image'));
    };
    
    img.src = url;
  });
}
