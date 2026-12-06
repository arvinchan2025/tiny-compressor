import type { ImageFile, ImageMetadata } from './types';
import { checkDimensions } from './dimension-guard';
import { readHeaderDimensions } from './dimension-reader';

/**
 * 创建 ImageFile 对象
 *
 * `options.preview === false` skips creating the preview object URL (the
 * workspace intake path never consumes/revokes it, so no URL is created at
 * all). Default behavior is unchanged: a preview URL is created for legacy
 * callers that use/revoke it.
 *
 * Failure-path revocation: whenever a preview URL was created and metadata
 * intake rejects, the URL is revoked before the error is rethrown, so no
 * object URL leaks on the intake-failure path.
 */
export async function createImageFile(
  file: File,
  options?: { preview?: boolean }
): Promise<ImageFile> {
  const id = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // 创建预览URL（默认创建；`{ preview: false }` 跳过，避免产生从未被消费/回收的对象 URL）
  const createPreview = options?.preview !== false;
  const preview = createPreview ? URL.createObjectURL(file) : '';

  // 获取图像元数据
  let metadata: ImageMetadata;
  try {
    metadata = await getImageMetadata(file);
  } catch (error) {
    // 失败路径回收：只要创建过预览 URL，就在重新抛出前释放它，避免泄漏。
    if (createPreview) {
      URL.revokeObjectURL(preview);
    }
    throw error;
  }

  return {
    id,
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: file.lastModified,
    data: file,
    preview,
    metadata
  };
}

/**
 * 验证图像文件
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  // 检查文件类型
  const allowedTypes = [
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'image/avif',
    'image/gif',
    'image/heic',
    'image/heif',
  ];

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type: ${file.type}. Please upload a PNG, JPEG, WebP, AVIF, GIF, HEIC, or HEIF image.`
    };
  }
  
  // 检查文件大小 (50MB 限制)
  const maxSize = 50 * 1024 * 1024;
  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File size (${(file.size / 1024 / 1024).toFixed(1)}MB) exceeds the 50MB limit.`
    };
  }
  
  // 检查文件是否为空
  if (file.size === 0) {
    return {
      valid: false,
      error: 'File is empty. Please upload a valid image file.'
    };
  }
  
  return { valid: true };
}

/**
 * 获取图像元数据
 *
 * R-15 (pre-decode safety): the image's dimensions are first read from the
 * file HEADER / encoding metadata WITHOUT decoding the image (see
 * `dimension-reader.ts`). Over-limit or invalid images are rejected BEFORE any
 * full image decode begins. Only after that header gate passes do we decode
 * (via `Image.onload`) a known-safe image to compute exact transparency.
 */
export async function getImageMetadata(file: File): Promise<ImageMetadata> {
  // Pre-decode dimension gate from the file header. Throws for over-limit,
  // invalid, or header-undeterminable inputs before any decode is started.
  const headerBytes = new Uint8Array(
    await file.slice(0, 16 * 1024).arrayBuffer()
  );
  if (headerBytes.length === 0) {
    throw new Error('Image file is empty.');
  }
  const headerDims = readHeaderDimensions(headerBytes);
  if (!headerDims) {
    throw new Error(
      `Unable to determine safe image dimensions for "${file.name}" before ` +
        `decoding (unsupported or malformed header).`
    );
  }
  checkDimensions(headerDims.width, headerDims.height, file.name);

  // HEIC/HEIF is decoded on demand by the converter (heic2any / libheif).
  // `Image.onload` cannot decode it in most browsers, so return the header
  // dimensions directly instead of starting a decode that would fail intake.
  // Alpha is not part of our HEIC output path: the decoder yields an opaque
  // PNG and JPG has no alpha channel anyway.
  if (headerDims.format === 'heic') {
    return {
      width: headerDims.width,
      height: headerDims.height,
      colorSpace: 'srgb',
      hasTransparency: false,
      colorDepth: 8,
      format: 'heic',
      fileSize: file.size,
      colorMode: 'rgb',
    };
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      // Defense-in-depth (with metadata from decode). The pre-decode header
      // gate has already constrained this image, so an over-limit image never
      // reaches this point. A throw inside an `onload` handler would NOT reject
      // the enclosing Promise in a browser, so we catch and reject explicitly.
      try {
        checkDimensions(img.width, img.height, file.name);
      } catch (error) {
        reject(error);
        return;
      }

      // 创建 canvas 来检测透明度（仅对已通过预解码尺寸校验的图像）。
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      canvas.width = img.width;
      canvas.height = img.height;

      // 绘制图像
      ctx.drawImage(img, 0, 0);

      // 检测透明度
      let hasTransparency = false;
      try {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 3; i < data.length; i += 4) {
          if ((data[i] ?? 255) < 255) {
            hasTransparency = true;
            break;
          }
        }
      } catch (error) {
        // 如果无法检测透明度，假设没有透明度
        hasTransparency = false;
      }

      resolve({
        width: img.width,
        height: img.height,
        colorSpace: 'srgb', // 默认假设 sRGB
        hasTransparency,
        colorDepth: 8, // 默认假设 8 位色深
        format: file.type,
        fileSize: file.size,
        colorMode: hasTransparency ? 'rgba' : 'rgb'
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not load image'));
    };

    img.src = url;
  });
}
