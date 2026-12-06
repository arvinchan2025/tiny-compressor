import type { ToolDefinition } from '../types';
import { supportedLocales } from '@/lib/i18n';

export const documentTools: ToolDefinition[] = [
  {
    id: 'compress-pdf', category: 'pdf', slug: 'compress-pdf',
    path: '/compressor/compress-pdf', operations: ['compression'],
    sourceFormats: ['pdf'], status: 'active', indexable: true,
    verification: 'route-verified', translationModule: 'compressors/pdf',
    locales: [...supportedLocales],
  },
  {
    id: 'remove-pdf-metadata', category: 'pdf', slug: 'remove-pdf-metadata',
    path: '/compressor/remove-pdf-metadata', operations: ['metadata'],
    sourceFormats: ['pdf'], status: 'active', indexable: true,
    verification: 'route-verified',
    translationModule: 'compressors/remove-pdf-metadata',
    locales: [...supportedLocales],
    indexableLocales: ['en'],
  },
];
