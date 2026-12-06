import type { ToolDefinition } from '../types';
import { supportedLocales, type Locale } from '@/lib/i18n';

const locales = [...supportedLocales];

/**
 * Converter pairs that are route-verified and safe to index.
 *
 * The active ImageConverter routes through the shared browser conversion
 * pipeline. The jpg/png/webp triangle reliably encodes to the expected MIME
 * type via browser-image-compression / canvas, so those pairs are indexed.
 *
 * AVIF-target pairs are excluded: encoding depends on the browser's AVIF
 * encoder (may be unsupported), so they remain `needs-review` + `noindex`
 * until browser-level checks confirm each real output MIME type.
 *
 * HEIC-to-JPG is decoded locally in the browser (heic2any/libheif) and is
 * verified end-to-end. It is indexed for English in this batch; localized
 * HEIC routes stay noindex until their copy is localized and verified.
 *
 * This literal array is also parsed by scripts/generate-llms.js and
 * scripts/validate-seo.js to derive indexability — keep it as a plain
 * string array literal so both consumers stay in sync.
 */
const ROUTE_VERIFIED_PAIRS = [
  'heic-to-jpg',
  'jpg-to-png',
  'jpg-to-webp',
  'png-to-jpg',
  'png-to-webp',
  'webp-to-jpg',
  'webp-to-png',
];

const definitions: Array<{
  id: string;
  slug: string;
  source: string;
  target: string;
}> = [
  { id: 'convert-heic-to-jpg', slug: 'convert-heic-to-jpg', source: 'heic', target: 'jpg' },
  { id: 'convert-jpg-to-avif', slug: 'convert-jpg-to-avif', source: 'jpg', target: 'avif' },
  { id: 'convert-jpg-to-png', slug: 'convert-jpg-to-png', source: 'jpg', target: 'png' },
  { id: 'convert-jpg-to-webp', slug: 'convert-jpg-to-webp', source: 'jpg', target: 'webp' },
  { id: 'convert-png-to-avif', slug: 'convert-png-to-avif', source: 'png', target: 'avif' },
  { id: 'convert-png-to-jpg', slug: 'convert-png-to-jpg', source: 'png', target: 'jpg' },
  { id: 'convert-png-to-webp', slug: 'convert-png-to-webp', source: 'png', target: 'webp' },
  { id: 'convert-webp-to-avif', slug: 'convert-webp-to-avif', source: 'webp', target: 'avif' },
  { id: 'convert-webp-to-jpg', slug: 'convert-webp-to-jpg', source: 'webp', target: 'jpg' },
  { id: 'convert-webp-to-png', slug: 'convert-webp-to-png', source: 'webp', target: 'png' },
];

export const converterTools: ToolDefinition[] = definitions.map(({ id, slug, source, target }) => {
  const pairKey = `${source}-to-${target}`;
  const needsReview = !ROUTE_VERIFIED_PAIRS.includes(pairKey);

  return {
    id,
    category: 'converter',
    slug,
    path: `/converter/${slug}`,
    operations: ['conversion'],
    sourceFormats: [source],
    targetFormats: [target],
    status: 'active',
    indexable: !needsReview,
    verification: needsReview ? 'needs-review' : 'route-verified',
    translationModule: `converters/${pairKey}`,
    locales,
    ...(source === 'heic' ? { indexableLocales: ['en'] satisfies Locale[] } : {}),
    ...(pairKey === 'webp-to-jpg'
      ? {
          notes:
            'Primary WebP landing page for the "webp to jpg" query. Sibling WebP routes target their own source/target pair and must not reuse this intent.',
        }
      : {}),
    ...(needsReview ? {
      notes:
        'AVIF-target conversion depends on the browser AVIF encoder. Keep this route noindex until browser-level tests verify the encoded output MIME type for this exact source and target pair.',
    } : {}),
  } satisfies ToolDefinition;
});
