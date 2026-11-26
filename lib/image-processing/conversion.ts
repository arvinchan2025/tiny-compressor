import type {
  ImageFile,
  ConversionResult,
} from './types';

import { checkDimensions } from './dimension-guard';
import { assertSafeToProcess } from './safe-processing';

interface ConversionSettings {
  quality: number;
  keepMetadata: boolean;
  optimizationLevel: number;
}

const FORMAT_MIME_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
};

function normalizeFormat(format: string): string {
  return format.toLowerCase().replace(/^\./, '');
}

function getMimeType(format: string): string {
  const mimeType = FORMAT_MIME_TYPES[normalizeFormat(format)];

  if (!mimeType) {
    throw new Error(`Unsupported image format: ${format}`);
  }

  return mimeType;
}

function createCanvasBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode image.'));
          return;
        }

        // Browser may silently fall back to PNG
        // when the requested format is unsupported.
        if (blob.type !== mimeType) {
          reject(
            new Error(
              `Your browser does not support ${mimeType} encoding.`,
            ),
          );
          return;
        }

        resolve(blob);
      },
      mimeType,
    );
  });
}

/**
 * 共享 canvas 转换管线。
 *
 * 输出与 convert-image.ts（统一入口）一致的 ConversionResult，
 * 供需要 canvas 解码/编码语义的调用方使用。
 */
export async function convertImage(
  imageFile: ImageFile,
  sourceFormat: string,
  targetFormat: string,
  options: Partial<ConversionSettings> = {},
): Promise<ConversionResult> {
  const startTime = Date.now();

  const source = normalizeFormat(sourceFormat);
  const target = normalizeFormat(targetFormat);

  if (source === target) {
    throw new Error(
      'Source and target formats cannot be the same.',
    );
  }

  const mimeType = getMimeType(target);

  // Canvas conversion does not preserve GIF animation.
  if (imageFile.type === 'image/gif') {
    throw new Error(
      'Animated GIF conversion is not supported. ' +
        'Converting GIF through Canvas would lose animation.',
    );
  }

  let bitmap: ImageBitmap | null = null;

  try {
    // A3 (R-15): reject over-limit images BEFORE decoding. This is UNCONDITIONAL:
    // when `imageFile.metadata` is present it is validated directly; when absent,
    // `assertSafeToProcess` reads dimensions from the file HEADER via
    // `readHeaderDimensions` (pure byte parsing — NO decode API is invoked) and
    // rejects over-limit or undeterminable inputs. Either way the browser NEVER
    // starts a full `createImageBitmap` decode for an over-limit image.
    // NOTE: `getImageMetadata` (image-file.ts) DOES decode via `Image.onload`
    // and is NOT used by the pre-decode gate.
    const safeMetadata = await assertSafeToProcess(imageFile);
    if (!imageFile.metadata) {
      imageFile.metadata = safeMetadata;
    }

    bitmap = await createImageBitmap(imageFile.data);

    // A3 (R-15): second guard on the actual decoded dimensions, before the
    // full-size destination canvas (and its pixel buffer) is allocated.
    checkDimensions(bitmap.width, bitmap.height, imageFile.name);

    const canvas = document.createElement('canvas');

    canvas.width = bitmap.width;
    canvas.height = bitmap.height;

    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Unable to initialize image canvas.');
    }

    // JPEG does not support transparency.
    // Use a white background for transparent source images.
    if (target === 'jpg' || target === 'jpeg') {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    context.drawImage(bitmap, 0, 0);

    const blob = await createCanvasBlob(canvas, mimeType);

    const filename = imageFile.name.replace(
      /\.[^/.]+$/,
      `.${target}`,
    );

    const convertedFile = new File(
      [blob],
      filename,
      {
        type: mimeType,
        lastModified: Date.now(),
      },
    );

    return {
      id: imageFile.id,
      originalFile: {
        name: imageFile.name,
        size: imageFile.size,
        type: imageFile.type,
      },
      convertedFile: {
        name: filename,
        size: convertedFile.size,
        type: convertedFile.type,
        data: convertedFile,
      },
      originalSize: imageFile.size,
      convertedSize: convertedFile.size,
      conversionRatio:
        imageFile.size > 0
          ? 1 - convertedFile.size / imageFile.size
          : 0,
      processingTime: Date.now() - startTime,
      settings: {
        sourceFormat: source,
        targetFormat: target,
        quality: options.quality ?? 80,
        keepMetadata: options.keepMetadata ?? false,
        optimizationLevel: options.optimizationLevel ?? 9,
      },
    };
  } catch (error) {
    throw new Error(
      `Conversion from ${sourceFormat} to ${targetFormat} failed: ${
        error instanceof Error
          ? error.message
          : 'Unknown error'
      }`,
    );
  } finally {
    bitmap?.close();
  }
}
