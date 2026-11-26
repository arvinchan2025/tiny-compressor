import type { ToolDefinition } from '../types';
import { supportedLocales } from '@/lib/i18n';

const locales = [...supportedLocales];

export const imageTools: ToolDefinition[] = [
  {
    id: 'compress-avif', category: 'image', slug: 'compress-avif',
    path: '/compressor/compress-avif', operations: ['compression'],
    sourceFormats: ['avif'], status: 'active', indexable: true,
    verification: 'route-verified', translationModule: 'compressors/avif', locales,
    notes: 'AVIF encoding depends on browser support (canvas.toBlob "image/avif"). The compressor verifies the output by file signature (isValidAvif) and degrades cleanly by throwing a clear "browser does not support AVIF" error when unavailable; it never silently produces a non-AVIF file. Covered by an e2e test (skips when no avif fixture or browser lacks AVIF).',
  },
  {
    id: 'compress-gif', category: 'image', slug: 'compress-gif',
    path: '/compressor/compress-gif', operations: ['compression'],
    sourceFormats: ['gif'], status: 'active', indexable: false,
    verification: 'needs-review', translationModule: 'compressors/gif', locales,
    notes: 'The current implementation decodes the input into a single HTML image and calls canvas.toBlob with image/gif. It does not demonstrate animated-frame preservation or a GIF-specific encoder; keep this route out of search indexing until the processor is corrected and verified.',
  },
  {
    id: 'compress-jpeg', category: 'image', slug: 'compress-jpeg',
    path: '/compressor/compress-jpeg', operations: ['compression'],
    sourceFormats: ['jpeg', 'jpg'], status: 'active', indexable: true,
    verification: 'route-verified', translationModule: 'compressors/jpeg', locales,
    notes: 'Uses browser-image-compression with hardcoded maxSizeMB=10 and maxWidthOrHeight=4096; source images wider/taller than 4096px will be downscaled, so original resolution is not always preserved. Output MIME/size verified (image/jpeg). Covered by existing e2e.',
  },
  {
    id: 'compress-png', category: 'image', slug: 'compress-png',
    path: '/compressor/compress-png', operations: ['compression'],
    sourceFormats: ['png'], status: 'active', indexable: true,
    verification: 'route-verified', translationModule: 'compressors/png', locales,
    notes: 'Uses browser-image-compression (fallback Canvas). Hardcoded maxSizeMB=10/maxWidthOrHeight=4096 can downscale very large images; PNG re-encoded losslessly (initialQuality 1.0), so quality/optimizationLevel options are effectively no-ops. Validates data as Blob (accepts File/Blob). Covered by existing e2e.',
  },
  {
    id: 'compress-webp', category: 'image', slug: 'compress-webp',
    path: '/compressor/compress-webp', operations: ['compression'],
    sourceFormats: ['webp'], status: 'active', indexable: true,
    verification: 'route-verified', translationModule: 'compressors/webp', locales,
    notes: 'Uses browser-image-compression with hardcoded maxSizeMB=10 and maxWidthOrHeight=4096; source images wider/taller than 4096px will be downscaled. Output MIME/size verified (image/webp). Covered by existing e2e.',
  },
  {
    id: 'compress-bmp', category: 'image', slug: 'compress-bmp',
    path: '/compressor/compress-bmp', operations: ['conversion'],
    sourceFormats: ['bmp'], status: 'active', indexable: false,
    verification: 'needs-review', translationModule: 'compressors/bmp', locales,
    notes: 'Dual-purpose: (1) real BMP compression for BMP input by generating 24-bit / 8-bit RLE / 32-bit candidates and picking the smallest, keeping the original if no reduction; (2) conversion to BMP for other formats (used as a convertImage BMP target). Output bytes are signature-validated (isValidBmp). Kept needs-review/noindex while product scope for "BMP compression" as a headline feature is finalized.',
  },
  {
    id: 'resize', category: 'image', slug: 'resize',
    path: '/compressor/resize', operations: ['resize'],
    sourceFormats: ['jpeg', 'jpg', 'png', 'webp', 'avif', 'gif', 'bmp'],
    status: 'active', indexable: true,
    verification: 'route-verified', translationModule: 'resize', locales,
    notes: 'Standalone resize tool using the uniform resize primitive. Resizes the longest edge to a target max dimension while preserving aspect ratio. Route is created and verified in the same Phase D window.',
  },
];
