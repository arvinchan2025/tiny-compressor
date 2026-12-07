/**
 * Shared, factual how-to copy for tool pages.
 *
 * English-first: the tool page sections keep their localized headings/FAQ,
 * while the step-by-step block is written once here and mirrored in HowTo
 * JSON-LD. Do not add compression percentages or timings that are not measured.
 */
import type { Locale } from '@/lib/i18n';

import { getToolHowToAr } from './howToContent.ar';
import { getToolHowToDe } from './howToContent.de';
import { getToolHowToEs } from './howToContent.es';
import { getToolHowToFr } from './howToContent.fr';
import { getToolHowToJa } from './howToContent.ja';
import { getToolHowToKo } from './howToContent.ko';
import { getToolHowToPt } from './howToContent.pt';
import { getToolHowToRu } from './howToContent.ru';
import { getToolHowToZh } from './howToContent.zh';

export interface HowToStep {
  name: string;
  text: string;
}

export interface ToolHowTo {
  title: string;
  description: string;
  steps: HowToStep[];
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
  video: 'video',
  resize: 'image',
};

const CONVERSION_NOTE: Record<string, string> = {
  'png-to-jpg':
    'JPG does not support transparency, so the transparent areas will not survive the conversion.',
  'jpg-to-png':
    'PNG is lossless and usually produces a larger file than the original JPG.',
  'jpg-to-webp':
    'WebP is supported by modern browsers; keep a JPG fallback if you need older-browser support.',
  'png-to-webp':
    'WebP can preserve transparency and often produces a smaller file than PNG.',
  'webp-to-jpg':
    'JPG does not support transparency; check the preview before downloading.',
  'webp-to-png':
    'PNG is lossless and may produce a larger file than the original WebP.',
  'jpg-to-avif':
    'AVIF output depends on browser encoding support; verify the result before publishing it.',
  'png-to-avif':
    'AVIF output depends on browser encoding support; verify the result before publishing it.',
  'webp-to-avif':
    'AVIF output depends on browser encoding support; verify the result before publishing it.',
  'heic-to-jpg':
    'HEIC is decoded locally to a lossless intermediate, then encoded as JPG. Original HEIC metadata is not copied into the JPG.',
};

function label(value: string | undefined): string {
  if (!value) {
    return 'file';
  }
  return FORMAT_LABEL[value] ?? value.toUpperCase();
}

export interface GetToolHowToParams {
  category: string;
  format: string;
  targetFormat?: string | undefined;
  locale?: Locale;
}

function getToolHowToEn({
  category,
  format,
  targetFormat,
}: Omit<GetToolHowToParams, 'locale'>): ToolHowTo {
  if (category === 'converters' && format === 'heic') {
    return {
      title: 'How to convert HEIC to JPG',
      description:
        'Decode iPhone HEIC/HEIF photos locally in the browser and save them as JPG.',
      steps: [
        {
          name: 'Add HEIC/HEIF files',
          text: 'Drop one or more HEIC/HEIF photos from your iPhone or iPad into the workspace. Files stay on your device.',
        },
        {
          name: 'Choose JPG quality',
          text: 'The first conversion downloads the local HEIC decoder. Select a JPG quality; higher quality keeps more detail but produces a larger file.',
        },
        {
          name: 'Convert and download',
          text: 'Start the batch, compare the original and output sizes, and download the JPG files.',
        },
      ],
    };
  }

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const note =
      CONVERSION_NOTE[`${format}-to-${targetFormat ?? ''}`] ??
      'Check the preview before downloading the converted file.';

    return {
      title: `How to convert ${source} to ${target}`,
      description:
        'The converter re-encodes the image in your browser. Add a file, start the conversion, and download the result.',
      steps: [
        {
          name: `Add a ${source} file`,
          text: `Drop your ${source} image into the workspace. Files stay on your device.`,
        },
        {
          name: 'Start the conversion',
          text: `The converter re-encodes the image to ${target}. ${note}`,
        },
        {
          name: 'Download the result',
          text: 'Compare the preview and download the converted file when it looks right.',
        },
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'How to resize an image',
      description:
        'Set the longest edge you need and keep the original aspect ratio. The resize runs in your browser.',
      steps: [
        {
          name: 'Add an image',
          text: 'Drop a JPG, PNG, WebP, AVIF, GIF, or BMP file into the workspace.',
        },
        {
          name: 'Set the longest edge',
          text: 'Enter the maximum dimension in pixels. The tool scales the longest edge and preserves the aspect ratio.',
        },
        {
          name: 'Download the result',
          text: 'Start processing, compare the output dimensions, and download the resized image.',
        },
      ],
    };
  }

  if (format === 'remove-pdf-metadata') {
    return {
      title: 'How to remove metadata from a PDF',
      description:
        'Rewrite the PDF without its document information dictionary or XMP metadata. The file stays in your browser.',
      steps: [
        {
          name: 'Add your PDF',
          text: 'Drop a PDF up to 100 MB into the workspace. The file is opened locally and never uploaded.',
        },
        {
          name: 'Review the detected properties',
          text: 'Check the title, author, subject, keywords, creator, producer, and dates found in the document information dictionary.',
        },
        {
          name: 'Remove and download',
          text: 'Start the removal, check the real output size, and download the rewritten PDF. Visible content is unchanged.',
        },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'How to compress a PDF',
      description:
        'Compress PDF files by re-saving object streams and removing document metadata. Embedded images are not re-compressed.',
      steps: [
        {
          name: 'Add your PDF',
          text: 'Drop a PDF up to 100 MB into the workspace. The file is processed in your browser.',
        },
        {
          name: 'Start compression',
          text: 'Rebuild the PDF without metadata. No OCR, text extraction, or image re-encoding is performed.',
        },
        {
          name: 'Download the result',
          text: 'Check the output size. The original is kept when the rebuilt file is not smaller.',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'How to compress a video',
      description:
        'The video tool re-encodes in the browser. Results depend on the input codec, length, and device performance.',
      steps: [
        {
          name: 'Add your video',
          text: 'Drop an MP4 or WebM file into the workspace. Other containers work only when your browser can decode them.',
        },
        {
          name: 'Choose the settings',
          text: 'The default mode uses your browser encoder. Advanced FFmpeg mode fetches a runtime (about 31 MB on first use).',
        },
        {
          name: 'Start and download',
          text: 'Run the job and check the real output size. Some already-compressed videos can produce a larger file; keep the original if that happens.',
        },
      ],
    };
  }

  const formatLabel = label(format);
  const experimental = format === 'gif' || format === 'bmp';
  const qualityNote =
    format === 'png'
      ? 'PNG compression is lossless; the quality slider does not apply.'
      : experimental
        ? `${formatLabel} compression does not use the quality slider. Set a max dimension if you need a smaller file, and check the output before publishing.`
        : 'Choose a quality level. Lower values shrink more but remove detail.';

  return {
    title: experimental
      ? `How to use the ${formatLabel} compressor`
      : `How to compress a ${formatLabel} image`,
    description: experimental
      ? `${formatLabel} compression is experimental. Converting to a modern format is usually the safer path.`
      : 'Add one or more images, set the quality or dimensions, then start the batch and download the results.',
    steps: [
      {
        name: `Add your ${formatLabel} file`,
        text: `Drop one or more ${formatLabel} images into the workspace. Files stay in your browser.`,
      },
      {
        name:
          format === 'png' || experimental
            ? 'Set dimensions'
            : 'Set quality or dimensions',
        text:
          format === 'png' || experimental
            ? qualityNote
            : `${qualityNote} Use per-file settings when a batch needs different treatment.`,
      },
      {
        name: 'Start and download',
        text: 'Press Start Processing, check the real before/after size, and download the result.',
      },
    ],
  };
}

export function getToolHowTo(params: GetToolHowToParams): ToolHowTo {
  if (params.locale === 'fr') {
    return getToolHowToFr(params);
  }
  if (params.locale === 'ar') {
    return getToolHowToAr(params);
  }
  if (params.locale === 'ru') {
    return getToolHowToRu(params);
  }
  if (params.locale === 'es') {
    return getToolHowToEs(params);
  }
  if (params.locale === 'de') {
    return getToolHowToDe(params);
  }
  if (params.locale === 'ko') {
    return getToolHowToKo(params);
  }
  if (params.locale === 'zh') {
    return getToolHowToZh(params);
  }
  if (params.locale === 'ja') {
    return getToolHowToJa(params);
  }
  if (params.locale === 'pt') {
    return getToolHowToPt(params);
  }

  return getToolHowToEn(params);
}
