/**
 * Tool-page shell data: breadcrumbs, sibling tabs and real "At a glance"
 * specifications. Kept separate from the workspace so every page shares the
 * same SEO/GEO structure while owning its own tool-specific copy.
 */
import { getLocalizedPath, type Locale } from '@/lib/i18n';

import { PDF_FACTS } from '@/lib/pdf-processing/pdf-facts';
import { getToolSpecsAr } from './toolPageContent.ar';
import { getToolSpecsDe } from './toolPageContent.de';
import { getToolSpecsEs } from './toolPageContent.es';
import { getToolSpecsFr } from './toolPageContent.fr';
import { getToolSpecsJa } from './toolPageContent.ja';
import { getToolSpecsKo } from './toolPageContent.ko';
import { getToolSpecsPt } from './toolPageContent.pt';
import { getToolSpecsRu } from './toolPageContent.ru';
import { getToolSpecsZh } from './toolPageContent.zh';

export interface ToolPageTab {
  label: string;
  href: string;
  active: boolean;
}

export interface ToolSpecRow {
  label: string;
  value: string;
  strong?: boolean;
}

export interface ToolSpecs {
  title: string;
  subtitle: string;
  rows: ToolSpecRow[];
}

const FORMAT_LABEL: Record<string, string> = {
  jpeg: 'JPEG',
  jpg: 'JPG',
  png: 'PNG',
  webp: 'WebP',
  avif: 'AVIF',
  gif: 'GIF',
  bmp: 'BMP',
  pdf: 'PDF',
  video: 'Video',
  resize: 'Resize',
  heic: 'HEIC',
};

function label(format: string | undefined): string {
  return format ? FORMAT_LABEL[format] ?? format.toUpperCase() : 'file';
}

function localized(
  locale: Locale,
  en: string,
  fr: string,
  ru: string,
  es: string,
  de: string,
  ko: string,
  zh: string,
  ja: string,
  pt: string,
  ar: string
): string {
  if (locale === 'fr') {
    return fr;
  }
  if (locale === 'ar') {
    return ar;
  }
  if (locale === 'ru') {
    return ru;
  }
  if (locale === 'es') {
    return es;
  }
  if (locale === 'de') {
    return de;
  }
  if (locale === 'ko') {
    return ko;
  }
  if (locale === 'zh') {
    return zh;
  }
  if (locale === 'ja') {
    return ja;
  }
  if (locale === 'pt') {
    return pt;
  }
  return en;
}

export function getToolBreadcrumb(
  category: string,
  format: string,
  targetFormat: string | undefined,
  locale: Locale
): { label: string; href: string }[] {
  const categoryLabel =
    category === 'converters'
      ? localized(locale, 'Converter', 'Convertisseur', 'Конвертер', 'Convertidor', 'Konverter', '변환기', '转换器', '変換ツール', 'Conversor', 'محوّل')
      : localized(locale, 'Compressor', 'Compresseur', 'Компрессор', 'Compresor', 'Kompressor', '압축기', '压缩器', '圧縮ツール', 'Compressor', 'ضاغط');
  const categoryPath = category === 'converters' ? '/converter' : '/compressor';
  const pageLabel =
    format === 'remove-pdf-metadata'
      ? 'PDF Metadata Remover'
      : category === 'converters'
      ? localized(
          locale,
          `${label(format)} to ${label(targetFormat)}`,
          `${label(format)} vers ${label(targetFormat)}`,
          `${label(format)} в ${label(targetFormat)}`,
          `${label(format)} a ${label(targetFormat)}`,
          `${label(format)} zu ${label(targetFormat)}`,
          `${label(format)}에서 ${label(targetFormat)}로`,
          `${label(format)} 转 ${label(targetFormat)}`,
          `${label(format)}から${label(targetFormat)}へ`,
          `${label(format)} para ${label(targetFormat)}`,
          `${label(format)} إلى ${label(targetFormat)}`
        )
      : format === 'resize'
        ? localized(
            locale,
            'Image Resizer',
            'Redimensionneur d’images',
            'Изменение размера изображения',
            'Redimensionador de imágenes',
            'Bild-Resizer',
            '이미지 리사이저',
            '图片尺寸调整',
            '画像リサイザー',
            'Redimensionador de imagens',
            'أداة تغيير حجم الصور'
          )
        : format === 'pdf' || format === 'video'
          ? localized(
              locale,
              `${label(format)} Compressor`,
              `Compresseur ${format === 'pdf' ? 'PDF' : 'vidéo'}`,
              `Компрессор ${format === 'pdf' ? 'PDF' : 'видео'}`,
              `Compresor ${format === 'pdf' ? 'PDF' : 'de video'}`,
              `${format === 'pdf' ? 'PDF' : 'Video'}-Kompressor`,
              `${format === 'pdf' ? 'PDF' : '비디오'} 압축기`,
              `${format === 'pdf' ? 'PDF' : '视频'}压缩器`,
              `${format === 'pdf' ? 'PDF' : '動画'}圧縮ツール`,
              `${format === 'pdf' ? 'PDF' : 'Vídeo'} Compressor`,
              `ضاغط ${format === 'pdf' ? 'PDF' : 'فيديو'}`
            )
          : localized(
              locale,
              `${label(format)} Image Compressor`,
              `Compresseur d’images ${label(format)}`,
              `Компрессор изображений ${label(format)}`,
              `Compresor de imágenes ${label(format)}`,
              `${label(format)}-Bildkompressor`,
              `${label(format)} 이미지 압축기`,
              `${label(format)} 图片压缩器`,
              `${label(format)}画像圧縮ツール`,
              `Compressor de Imagem ${label(format)}`,
              `ضاغط صور ${label(format)}`
            );

  return [
    {
      label: localized(locale, 'Home', 'Accueil', 'Главная', 'Inicio', 'Startseite', '홈', '首页', 'ホーム', 'Início', 'الرئيسية'),
      href: '/',
    },
    { label: categoryLabel, href: categoryPath },
    { label: pageLabel, href: '' },
  ];
}

export function getToolTabs(
  category: string,
  format: string,
  targetFormat: string | undefined,
  locale: Locale,
  actionLabel?: (format: string) => string | undefined
): ToolPageTab[] {
  const actionTabLabel = (id: string, fallback: string): string =>
    actionLabel?.(id) ?? fallback;

  if (category === 'converters') {
    const pairs = [
      ['jpg-to-png', 'JPG → PNG'],
      ['png-to-jpg', 'PNG → JPG'],
      ['jpg-to-webp', 'JPG → WebP'],
      ['webp-to-jpg', 'WebP → JPG'],
      ['png-to-webp', 'PNG → WebP'],
      ['webp-to-png', 'WebP → PNG'],
    ] as const;
    const current = `${format}-to-${targetFormat ?? 'jpg'}`;
    const tabs: ToolPageTab[] = pairs.map(([pair, tabLabel]) => ({
      label: tabLabel,
      href: getLocalizedPath(`/converter/convert-${pair}`, locale),
      active: pair === current,
    }));
    if (!tabs.some((tab) => tab.active)) {
      tabs.unshift({
        label: `${label(format)} → ${label(targetFormat)}`,
        href: getLocalizedPath(
          `/converter/convert-${format}-to-${targetFormat ?? 'jpg'}`,
          locale
        ),
        active: true,
      });
    }
    return tabs;
  }

  if (format === 'remove-pdf-metadata') {
    return [
      {
        label: actionTabLabel('pdf', 'PDF'),
        href: getLocalizedPath('/compressor/compress-pdf', locale),
        active: false,
      },
      {
        label:
          locale === 'pt'
            ? 'Remover metadados'
            : locale === 'de'
              ? 'Metadaten entfernen'
              : 'Remove metadata',
        href: getLocalizedPath('/compressor/remove-pdf-metadata', locale),
        active: true,
      },
      {
        label: actionTabLabel(
          'video',
          localized(locale, 'Video', 'Vidéo', 'Видео', 'Video', 'Video', '비디오', '视频', '動画', 'Vídeo', 'فيديو')
        ),
        href: getLocalizedPath('/compressor/compress-video', locale),
        active: false,
      },
      {
        label: actionTabLabel('jpeg', 'JPEG'),
        href: getLocalizedPath('/compressor/compress-jpeg', locale),
        active: false,
      },
      {
        label: actionTabLabel('png', 'PNG'),
        href: getLocalizedPath('/compressor/compress-png', locale),
        active: false,
      },
    ];
  }

  if (format === 'pdf' || format === 'video') {
    return [
      {
        label: actionTabLabel('pdf', 'PDF'),
        href: getLocalizedPath('/compressor/compress-pdf', locale),
        active: format === 'pdf',
      },
      {
        label: actionTabLabel(
          'video',
          localized(locale, 'Video', 'Vidéo', 'Видео', 'Video', 'Video', '비디오', '视频', '動画', 'Vídeo', 'فيديو')
        ),
        href: getLocalizedPath('/compressor/compress-video', locale),
        active: format === 'video',
      },
      {
        label: actionTabLabel('jpeg', 'JPEG'),
        href: getLocalizedPath('/compressor/compress-jpeg', locale),
        active: false,
      },
      {
        label: actionTabLabel('png', 'PNG'),
        href: getLocalizedPath('/compressor/compress-png', locale),
        active: false,
      },
    ];
  }

  const tabs: ToolPageTab[] = ([
    ['jpeg', 'JPEG'],
    ['png', 'PNG'],
    ['webp', 'WebP'],
    ['avif', 'AVIF'],
  ] as const).map(([id, tabLabel]) => ({
    label: actionTabLabel(id, tabLabel),
    href: getLocalizedPath(`/compressor/compress-${id}`, locale),
    active: format === id,
  }));
  tabs.push({
    label: localized(
      locale,
      'Resize',
      'Redimensionner',
      'Изменить размер',
      'Redimensionar',
      'Skalieren',
      '크기 조절',
      '调整尺寸',
      'リサイズ',
      'Redimensionar',
      'تغيير الحجم'
    ),
    href: getLocalizedPath('/compressor/resize', locale),
    active: format === 'resize',
  });
  if (format === 'gif' || format === 'bmp') {
    tabs.unshift({
      label: actionTabLabel(format, label(format)),
      href: getLocalizedPath(`/compressor/compress-${format}`, locale),
      active: true,
    });
  }
  return tabs;
}

export function getToolSpecs(
  category: string,
  format: string,
  targetFormat: string | undefined,
  locale: Locale
): ToolSpecs {
  if (locale === 'fr') {
    return getToolSpecsFr(category, format, targetFormat);
  }
  if (locale === 'ar') {
    return getToolSpecsAr(category, format, targetFormat);
  }
  if (locale === 'ru') {
    return getToolSpecsRu(category, format, targetFormat);
  }
  if (locale === 'es') {
    return getToolSpecsEs(category, format, targetFormat);
  }
  if (locale === 'de') {
    return getToolSpecsDe(category, format, targetFormat);
  }
  if (locale === 'ko') {
    return getToolSpecsKo(category, format, targetFormat);
  }
  if (locale === 'zh') {
    return getToolSpecsZh(category, format, targetFormat);
  }
  if (locale === 'ja') {
    return getToolSpecsJa(category, format, targetFormat);
  }
  if (locale === 'pt') {
    return getToolSpecsPt(category, format, targetFormat);
  }

  const subtitle =
    'Current behavior from the tool implementation. Results depend on the input file and selected settings.';

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const isLossyTarget =
      targetFormat === 'jpg' || targetFormat === 'jpeg' || targetFormat === 'webp';
    const heicSource = format === 'heic';
    const isExperimental = targetFormat === 'avif';
    const transparency =
      target === 'JPG'
        ? 'Not preserved — JPG has no alpha channel'
        : `${target} can preserve transparency; source alpha is kept when present`;

    return {
      title: `${source} to ${target} specifications`,
      subtitle,
      rows: [
        { label: 'Source', value: source, strong: true },
        { label: 'Target', value: target, strong: true },
        {
          label: 'Quality',
          value: isLossyTarget
            ? '1–100; default 80, used for lossy output'
            : 'Lossless output; quality does not drive the encoder',
        },
        { label: 'Transparency', value: transparency },
        {
          label: 'Metadata',
          value: heicSource
            ? 'Not preserved by the HEIC decoder'
            : 'Keep or remove',
        },
        { label: 'Processing', value: 'Browser-local; no file upload' },
        {
          label: 'Batch',
          value: isLossyTarget
            ? 'Multiple files with global and per-file settings'
            : 'Multiple files with global settings',
        },
        ...(heicSource
          ? [
              {
                label: 'HEIC decoding',
                value:
                  'Local libheif decoder (WebAssembly); the HEIC file stays on your device',
              },
            ]
          : []),
        ...(isExperimental
          ? [
              {
                label: 'Status',
                value:
                  'Experimental / not verified — output depends on browser AVIF encoding',
              },
            ]
          : []),
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'Image resizer specifications',
      subtitle,
      rows: [
        { label: 'Input', value: 'JPG, PNG, WebP, AVIF, GIF, BMP' },
        { label: 'Output', value: 'Same format as the input' },
        { label: 'Max dimension', value: 'Longest edge, in pixels', strong: true },
        { label: 'Aspect ratio', value: 'Preserved' },
        { label: 'Processing', value: 'Browser-local; no file upload' },
        { label: 'Batch', value: 'Multiple files with global and per-file settings' },
        { label: 'Quality', value: 'Format-dependent; verify the output' },
      ],
    };
  }

  if (format === 'remove-pdf-metadata') {
    return {
      title: 'PDF metadata remover specifications',
      subtitle,
      rows: [
        { label: 'Input', value: 'PDF', strong: true },
        { label: 'Output', value: 'Rewritten PDF', strong: true },
        { label: 'File limit', value: '100 MB' },
        {
          label: 'Processing',
          value: 'Browser-local; no file upload',
        },
        {
          label: 'Cleared fields',
          value:
            'Title, Author, Subject, Keywords, Creator, Producer, CreationDate, ModDate',
        },
        {
          label: 'XMP',
          value:
            'Removed from the catalog, pages, and other objects that reference it',
        },
        {
          label: 'Visible content',
          value:
            'Unchanged: text, images, links, annotations, and form fields are kept',
        },
        {
          label: 'Digital signatures',
          value:
            'Existing signatures no longer validate after the file is rewritten',
        },
        {
          label: 'Encrypted PDFs',
          value: 'Not supported; remove the password first',
        },
        {
          label: 'Output size',
          value:
            'May be smaller or larger; the real size is shown after processing',
        },
        {
          label: 'PDF/A',
          value:
            'XMP is required for PDF/A; a cleaned file may not validate',
        },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'PDF compressor specifications',
      subtitle,
      rows: [
        { label: 'Input', value: 'PDF', strong: true },
        { label: 'Output', value: 'PDF', strong: true },
        { label: 'File limit', value: `${PDF_FACTS.maxFileSizeMb} MB` },
        { label: 'Processing', value: 'Browser-local; no file upload' },
        {
          label: 'OCR',
          value: PDF_FACTS.supportsOcr ? 'Supported' : 'Not supported',
        },
        { label: 'Metadata', value: 'Removed during compression' },
        {
          label: 'Image recompression',
          value: PDF_FACTS.recompressesEmbeddedImages
            ? 'Performed — embedded images are re-encoded'
            : 'Not performed — embedded images keep their original encoding',
        },
        {
          label: 'Output size',
          value: PDF_FACTS.outputMayBeUnchangedOrLarger
            ? 'May be unchanged or larger; the original is kept when the rebuilt file is not smaller'
            : 'Always smaller than the original',
        },
        { label: 'Not for', value: 'Text extraction, OCR, or editing document contents' },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'Video compressor specifications',
      subtitle,
      rows: [
        { label: 'Input', value: 'MP4 / WebM when the browser can decode the codec' },
        {
          label: 'Output',
          value:
            'WebM from the default browser encoder; FFmpeg mode depends on the selected settings',
        },
        { label: 'File limit', value: '500 MB' },
        {
          label: 'Engine',
          value:
            'Default: browser MediaRecorder. Advanced: FFmpeg.wasm (about 31 MB on first use)',
        },
        {
          label: 'Processing',
          value:
            'Browser-local; advanced FFmpeg mode fetches its runtime from a CDN',
        },
        { label: 'Output size', value: 'Can be larger for already-compressed inputs; keep the original if needed' },
      ],
    };
  }

  const formatLabel = label(format);
  const qualityUsed =
    format === 'jpeg' || format === 'webp' || format === 'avif';
  const experimental = format === 'gif' || format === 'bmp';
  const qualityValue =
    format === 'png'
      ? 'Not used — PNG is optimized losslessly'
      : format === 'gif'
        ? 'Not used — the current GIF encoder processes a single frame'
        : format === 'bmp'
          ? 'Not used — BMP output is lossless'
          : '1–100; default 80';
  const transparencyValue =
    format === 'jpeg'
      ? 'Not supported by JPEG'
      : format === 'gif'
        ? 'Single-color GIF transparency; verify the encoded output'
        : format === 'bmp'
          ? 'Not preserved by the BMP encoder'
          : 'Supported by the format; verify the output';

  return {
    title: `${formatLabel} compressor specifications`,
    subtitle,
    rows: [
      { label: 'Input', value: formatLabel, strong: true },
      {
        label: 'Output',
        value:
          format === 'gif'
            ? 'GIF only when the browser returns image/gif; verify the output'
            : formatLabel,
        strong: format !== 'gif',
      },
      { label: 'Quality', value: qualityValue },
      ...(format === 'gif'
        ? [
            {
              label: 'Animation',
              value: 'Not preserved — only a single frame is processed',
            },
          ]
        : []),
      { label: 'Max dimension', value: 'Optional; longest edge is scaled down proportionally' },
      {
        label: 'Metadata',
        value: experimental ? 'Not preserved by this encoder' : 'Keep or remove',
      },
      { label: 'Processing', value: 'Browser-local; no file upload' },
      {
        label: 'Batch',
        value: qualityUsed
          ? 'Multiple files with global and per-file settings'
          : 'Multiple files with global settings',
      },
      { label: 'Transparency', value: transparencyValue },
      {
        label: 'HEIC input',
        value: 'Not supported by the current browser pipeline',
      },
      ...(format === 'avif'
        ? [{ label: 'Browser support', value: 'AVIF encoding depends on the browser' }]
        : []),
      ...(experimental
        ? [{ label: 'Status', value: 'Experimental; check the output before publishing' }]
        : []),
    ],
  };
}
