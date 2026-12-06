/**
 * Shared tool-directory data for the header Tools menu and the /tools page.
 *
 * Labels come from the existing navigation/resize translation modules; the
 * tool paths come from the registry so links stay aligned with sitemap and
 * indexability decisions. Experimental entries are exposed (users can still
 * open them) but marked so the UI can warn before choosing them.
 */

import { getToolById, isToolIndexableForLocale } from '@/config/tools';
import { getLocalizedPath, type Locale } from '@/lib/i18n';
import {
  createTranslator,
  getTranslationString,
  loadServerTranslations,
} from '@/lib/i18n/ssr-optimization';

export interface ToolMenuItem {
  label: string;
  href: string;
  description: string;
  experimental?: boolean;
}

export interface ToolMenuGroup {
  id: 'compress' | 'convert';
  label: string;
  /** Lightweight category landing page kept for SEO/internal links. */
  categoryHref: string;
  items: ToolMenuItem[];
}

export interface ToolMenu {
  label: string;
  experimentalLabel: string;
  groups: ToolMenuGroup[];
}

const COMPRESS_FORMATS = [
  'jpeg',
  'png',
  'webp',
  'avif',
  'gif',
  'bmp',
  'pdf',
  'video',
] as const;

export async function getToolMenu(locale: Locale): Promise<ToolMenu> {
  const [navigation, resize] = await Promise.all([
    loadServerTranslations('common/navigation', locale),
    loadServerTranslations('resize', locale),
  ]);
  const translator = createTranslator(navigation);

  const compressItems: ToolMenuItem[] = COMPRESS_FORMATS.map((format) => {
    const registryTool = getToolById(`compress-${format}`);
    return {
      label:
        getTranslationString(navigation, `compressor.tools.${format}.name`) ??
        format.toUpperCase(),
      href: getLocalizedPath(`/compressor/compress-${format}`, locale),
      description:
        getTranslationString(
          navigation,
          `compressor.tools.${format}.description`
        ) ?? '',
      ...(registryTool && !isToolIndexableForLocale(registryTool, locale)
        ? { experimental: true }
        : {}),
    };
  });

  compressItems.push({
    label: getTranslationString(resize, 'hero.title') ?? 'Image Resizer',
    href: getLocalizedPath('/compressor/resize', locale),
    description: getTranslationString(resize, 'seo.description') ?? '',
  });

  const removePdfLabel = getTranslationString(
    navigation,
    'compressor.tools.removePdfMetadata.name'
  );
  if (removePdfLabel !== undefined) {
    const registryTool = getToolById('remove-pdf-metadata');
    compressItems.push({
      label: removePdfLabel,
      href: getLocalizedPath('/compressor/remove-pdf-metadata', locale),
      description:
        getTranslationString(
          navigation,
          'compressor.tools.removePdfMetadata.description'
        ) ?? '',
      ...(registryTool && !isToolIndexableForLocale(registryTool, locale)
        ? { experimental: true }
        : {}),
    });
  }

  const converterItems: ToolMenuItem[] = [];
  const rawConverters = translator.getTranslation('converterNavigation.tools');
  if (Array.isArray(rawConverters)) {
    for (const entry of rawConverters) {
      if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
        continue;
      }
      const id = typeof entry['id'] === 'string' ? entry['id'] : '';
      const title = typeof entry['title'] === 'string' ? entry['title'] : '';
      if (!id || !title) {
        continue;
      }
      const registryTool = getToolById(`convert-${id}`);
      converterItems.push({
        label: title,
        href: getLocalizedPath(`/converter/convert-${id}`, locale),
        description:
          typeof entry['subtitle'] === 'string' ? entry['subtitle'] : '',
        ...(registryTool && !isToolIndexableForLocale(registryTool, locale)
          ? { experimental: true }
          : {}),
      });
    }
  }

  const toolsKey = translator.t('nav.tools');
  return {
    label: toolsKey === 'nav.tools' ? 'Tools' : toolsKey,
    experimentalLabel: translator.t(
      'compressorNavigation.labels.experimental'
    ),
    groups: [
      {
        id: 'compress',
        label: translator.t('nav.compressor'),
        categoryHref: getLocalizedPath('/compressor', locale),
        items: compressItems,
      },
      {
        id: 'convert',
        label: translator.t('nav.converter'),
        categoryHref: getLocalizedPath('/converter', locale),
        items: converterItems,
      },
    ],
  };
}
