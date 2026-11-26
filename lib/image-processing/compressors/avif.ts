
import type {
  ImageFile,
  CompressionOptions,
  CompressionResult,
} from '@/lib/image-processing/types';
import { normalizeCompressionOptions, applyMaxDimension } from '@/lib/image-processing/options';
import { assertSafeToProcess } from '@/lib/image-processing/safe-processing';
import { checkDimensions } from '@/lib/image-processing/dimension-guard';

/**
 * Verify AVIF file signature.
 */
async function isValidAvif(blob: Blob): Promise<boolean> {
  if (blob.size < 16) return false;

  const buffer = await blob.slice(0, 16).arrayBuffer();
  const bytes = new Uint8Array(buffer);

  const boxType = String.fromCharCode(...bytes.slice(4, 8));
  const brand = String.fromCharCode(...bytes.slice(8, 12));

  return (
    boxType === 'ftyp' &&
    (brand === 'avif' || brand === 'avis')
  );
}

/**
 * Encode canvas to AVIF.
 */
function encodeAvif(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.size === 0) {
          reject(new Error('AVIF encoding failed.'));
          return;
        }

        if (blob.type !== 'image/avif') {
          reject(
            new Error(
              'Your browser does not support AVIF encoding.',
            ),
          );
          return;
        }

        resolve(blob);
      },
      'image/avif',
      quality / 100,
    );
  });
}

/**
 * Compress image to AVIF.
 */
export const compressAvif = async (
  imageFile: ImageFile,
  options: Partial<CompressionOptions> = {},
): Promise<CompressionResult> => {
  const startTime = Date.now();

  const { quality, lossless } = normalizeCompressionOptions({
    format: 'avif',
    ...options,
  });

  // Validate quality
  if (
    !Number.isFinite(quality) ||
    quality < 1 ||
    quality > 100
  ) {
    throw new Error('Quality must be between 1 and 100.');
  }

  // Canvas does not support lossless AVIF configuration.
  if (lossless) {
    throw new Error(
      'Lossless AVIF compression is not supported by the current Canvas encoder.',
    );
  }

  // Validate input
  if (
    !(imageFile.data instanceof Blob) ||
    imageFile.data.size <= 0
  ) {
    throw new Error('Invalid image file.');
  }

  const originalSize = imageFile.data.size;

  let bitmap: ImageBitmap | null = null;
  let canvas: HTMLCanvasElement | null = null;

  try {
    // A3 (R-15): reject over-limit / invalid images BEFORE `createImageBitmap`
    // allocates a full pixel buffer. Unconditional (works with or without
    // `imageFile.metadata`).
    const safeMetadata = await assertSafeToProcess(imageFile);
    if (!imageFile.metadata) {
      imageFile.metadata = safeMetadata;
    }

    // Decode source image
    bitmap = await createImageBitmap(imageFile.data);

    if (bitmap.width <= 0 || bitmap.height <= 0) {
      throw new Error('Invalid image dimensions.');
    }

    // A3 (R-15): defense-in-depth — re-check the DECODED dimensions before any
    // canvas allocation, in case the header/gate metadata and the actual decode
    // ever disagree (also covers a crafted AVIF whose referenced `ispe` differs
    // from the first one the header reader found).
    checkDimensions(bitmap.width, bitmap.height, imageFile.name);

    // Create canvas
    canvas = document.createElement('canvas');

    // 按 maxDimension 等比缩放
    const target = applyMaxDimension(bitmap.width, bitmap.height, options.maxDimension);

    canvas.width = target.width;
    canvas.height = target.height;

    const ctx = canvas.getContext('2d', {
      alpha: true,
    });

    if (!ctx) {
      throw new Error('Canvas context is not supported.');
    }

    // Draw source image
    ctx.drawImage(bitmap, 0, 0, target.width, target.height);

    // Encode AVIF
    const blob = await encodeAvif(canvas, quality);

    // Verify actual AVIF file signature
    if (!(await isValidAvif(blob))) {
      throw new Error('Invalid AVIF file signature.');
    }

    // Calculate compression result
    const compressionRatio =
      ((originalSize - blob.size) / originalSize) * 100;

    // Create output file
    const filename = imageFile.name.replace(
      /\.[^.]+$/,
      '',
    );

    const file = new File(
      [blob],
      `${filename}.avif`,
      {
        type: 'image/avif',
        lastModified: Date.now(),
      },
    );

    const settings: CompressionOptions = {
      format: 'avif',
      quality,
      lossless,
    };

    const result: CompressionResult = {
      id: `result_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`,
      originalFile: {
        name: imageFile.name,
        size: originalSize,
        type: imageFile.type,
      },
      compressedFile: {
        name: file.name,
        size: blob.size,
        type: 'image/avif',
        data: blob,
      },
      originalSize,
      compressedSize: blob.size,
      compressionRatio: Math.round(compressionRatio),
      processingTime: Date.now() - startTime,
      settings,
      ...(options.preview !== false
        ? { preview: URL.createObjectURL(blob) }
        : {}),
    };

    if (imageFile.metadata) {
      result.metadata = imageFile.metadata;
    }

    return result;

  } catch (error) {
    throw new Error(
      `AVIF compression failed: ${
        error instanceof Error
          ? error.message
          : 'Unknown error'
      }`,
    );

  } finally {
    bitmap?.close();

    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
};
