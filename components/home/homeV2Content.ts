/**
 * English-first copy for the redesigned homepage.
 *
 * The previous homepage copy mixed unverified metrics (15M+, 95%) with
 * outdated capability claims. This module is the single source of truth for
 * the new English layout; localized overrides can be layered on top later
 * without changing the components.
 */

export interface HomeTrustItem {
  label: string;
}

export interface HomeShelfFormat {
  id: string;
  label: string;
  description: string;
  compressPath: string;
  convertPath?: string;
  experimental?: boolean;
}

export interface HomeTaskLink {
  label: string;
  meta: string;
  href: string;
}

export interface HomeUseCase {
  id: string;
  tag: string;
  format: string;
  question: string;
  answer: string;
  steps: string[];
  href: string;
  linkLabel: string;
}

export interface HomeFaqItem {
  question: string;
  answer: string;
}

export interface HomeProofCallout {
  title: string;
  description: string;
}

export const HOME_SEO = {
  title: 'Free Online Image Compressor | TinyCompressor',
  description:
    'Compress JPG, PNG, WebP, and AVIF images in your browser. Set quality, compare the result, and download — no upload, no sign-up.',
} as const;

export const HOME_STRUCTURED_DATA = {
  features: [
    'Browser-local processing',
    'No file upload',
    'JPG, PNG, WebP, and AVIF compression',
    'Quality control and before/after size comparison',
    'Batch processing, format conversion, and image resizing',
  ],
} as const;

export const HOME_HERO = {
  eyebrow: 'Free online image compressor',
  title: 'Smaller images, without the upload — the browser image compressor.',
  subtitle:
    'Drop a JPG, PNG, WebP or AVIF. Set the quality, compare the result, and download — all in your browser.',
  trust: [
    { label: 'No upload' },
    { label: 'No sign-up' },
    { label: 'No watermark' },
  ] satisfies HomeTrustItem[],
  browseLabel: 'Browse all {count} tools + {experimental} experimental',
  imageAlt: 'Test image used by the TinyCompressor quick compressor',
} as const;

export const QUICK_COMPRESS_TEXT = {
  quickLabel: 'Quick compress',
  localLabel: 'Local',
  dropTitle: 'Drop an image here',
  dropHint: 'or browse files',
  browse: 'Browse files',
  formatsHint: 'JPG, PNG, WebP, AVIF',
  gifBmpHint: 'GIF/BMP?',
  fullTool: 'Open the full compressor',
  quality: 'Quality',
  smaller: 'Smaller',
  sharper: 'Sharper',
  lossless: 'Lossless optimization',
  losslessValue: 'Lossless',
  compress: 'Compress image',
  processing: 'Compressing locally…',
  output: 'Output',
  download: 'Download',
  downloadOriginal: 'Download original',
  another: 'Compress another',
  advanced: 'Advanced settings',
  original: 'original',
  savedLabel: 'Saved',
  largerLabel: 'Larger by',
  percentSmaller: '{percent}% smaller',
  percentLarger: '{percent}% larger',
  keepOriginal: 'No smaller result — original kept.',
  localNote: 'Files stay on your device.',
  batchOpening: 'Opening the full compressor…',
  errorUnsupported:
    'Unsupported format. Choose JPG, PNG, WebP, or AVIF for a quick compress.',
  errorMixed:
    'Please select images of the same format. Compress different formats in separate batches.',
  errorFailed: 'Could not process the image. Try another file.',
  errorOpening: 'Could not open the full compressor. Try again.',
} as const;

export const HOME_SHELF = {
  eyebrow: 'Tools',
  title: 'One shelf. Every format.',
  allLabel: 'All {count} tools + {experimental} experimental',
  compressLabel: 'Compress',
  convertLabel: 'Convert',
  experimentalLabel: 'Experimental',
  formats: [
    {
      id: 'jpeg',
      label: 'JPG',
      description: 'Photos, email, the safe default.',
      compressPath: '/compressor/compress-jpeg',
      convertPath: '/converter',
    },
    {
      id: 'png',
      label: 'PNG',
      description: 'Screenshots, logos, transparency.',
      compressPath: '/compressor/compress-png',
      convertPath: '/converter',
    },
    {
      id: 'webp',
      label: 'WebP',
      description: 'Modern web images, smaller than JPG.',
      compressPath: '/compressor/compress-webp',
      convertPath: '/converter',
    },
    {
      id: 'avif',
      label: 'AVIF',
      description: 'Next-gen compression, newer support.',
      compressPath: '/compressor/compress-avif',
      convertPath: '/converter',
    },
    {
      id: 'gif',
      label: 'GIF',
      description: 'Simple animations; compression is experimental.',
      compressPath: '/compressor/compress-gif',
      experimental: true,
    },
    {
      id: 'bmp',
      label: 'BMP',
      description: 'Legacy bitmaps; convert to PNG or WebP.',
      compressPath: '/compressor/compress-bmp',
      experimental: true,
    },
  ] satisfies HomeShelfFormat[],
  tasks: [
    { label: 'Convert', meta: '10 pairs', href: '/converter' },
    { label: 'Resize', meta: 'Longest edge', href: '/compressor/resize' },
    { label: 'PDF', meta: 'Reduce size', href: '/compressor/compress-pdf' },
    { label: 'Video', meta: 'MP4 & WebM', href: '/compressor/compress-video' },
  ] satisfies HomeTaskLink[],
} as const;

export const HOME_USE_CASES = {
  eyebrow: 'How to',
  title: 'Common jobs, answered.',
  subtitle: 'Short, step-by-step answers to common image tasks.',
  browseLabel: 'Browse all tools',
  items: [
    {
      id: 'jpeg-web',
      tag: '01 / Compress',
      format: 'JPG',
      question: 'How do I compress a JPEG for the web?',
      answer:
        'Use the JPEG compressor, set quality around 75–85, compare the preview, and download. Lower values shrink more but remove detail.',
      steps: ['Upload', 'Set quality', 'Download'],
      href: '/compressor/compress-jpeg',
      linkLabel: 'Open JPEG compressor',
    },
    {
      id: 'png-lossless',
      tag: '02 / Compress',
      format: 'PNG',
      question: 'How do I reduce a PNG without losing transparency?',
      answer:
        'PNG compression is lossless, so the quality slider does not apply. Re-encode the PNG, or convert to WebP when you need a smaller file.',
      steps: ['Upload', 'Optimize', 'Download'],
      href: '/compressor/compress-png',
      linkLabel: 'Open PNG compressor',
    },
    {
      id: 'png-to-jpg',
      tag: '03 / Convert',
      format: 'PNG → JPG',
      question: 'How do I convert PNG to JPG?',
      answer:
        'Use the PNG to JPG converter for photos or smaller files. JPG does not support transparency, so check the preview before downloading.',
      steps: ['Upload', 'Convert', 'Download'],
      href: '/converter/convert-png-to-jpg',
      linkLabel: 'Open PNG → JPG',
    },
    {
      id: 'jpg-to-webp',
      tag: '04 / Convert',
      format: 'JPG → WebP',
      question: 'How do I convert JPG to WebP?',
      answer:
        'Use the JPG to WebP converter for smaller web images. WebP is supported by modern browsers; keep a JPG fallback if you need older-browser support.',
      steps: ['Upload', 'Convert', 'Download'],
      href: '/converter/convert-jpg-to-webp',
      linkLabel: 'Open JPG → WebP',
    },
    {
      id: 'resize-web',
      tag: '05 / Resize',
      format: 'JPG · PNG · WebP',
      question: 'How do I resize an image for a website?',
      answer:
        'Set the longest edge to the size your layout needs; the resize tool preserves the aspect ratio.',
      steps: ['Upload', 'Set max size', 'Download'],
      href: '/compressor/resize',
      linkLabel: 'Open image resizer',
    },
    {
      id: 'batch',
      tag: '06 / Batch',
      format: 'Multi-file',
      question: 'How do I compress several images at once?',
      answer:
        'Open the full compressor, add files to a batch, set global quality, override individual files, then start one run.',
      steps: ['Add files', 'Set quality', 'Start'],
      href: '/compressor/compress-jpeg',
      linkLabel: 'Open batch compressor',
    },
  ] satisfies HomeUseCase[],
} as const;

export const HOME_PROOF = {
  eyebrow: 'Inside the tool',
  title: 'This is the actual tool.',
  subtitle:
    'Batch queue, per-file quality, and before/after preview — captured from the live workspace.',
  caption: 'marketing-landscape.jpg · 612.0 KB → 72.7 KB · 88% smaller',
  callouts: [
    {
      title: 'Batch queue',
      description:
        'Add several images, then start one run. The queue keeps each batch separate.',
    },
    {
      title: 'Per-file quality',
      description:
        'Use a global quality setting, then override any file that needs different treatment.',
    },
    {
      title: 'Before/after preview',
      description:
        'Compare the real output, check the saved bytes, and download only when it looks right.',
    },
  ] satisfies HomeProofCallout[],
  linkLabel: 'Open the full compressor',
  image: {
    src: '/design/home-workspace-mobile.webp',
    width: 716,
    height: 1503,
    alt: 'TinyCompressor mobile workspace showing a completed JPEG compression',
  },
} as const;

export const HOME_FAQ = {
  eyebrow: 'FAQ',
  title: 'Questions, answered.',
  subtitle:
    'Compression, privacy, and format details — without the fine-print maze.',
  items: [
    {
      question: 'Is TinyCompressor really free?',
      answer: 'Yes. There is no account, subscription, or watermark.',
    },
    {
      question: 'Are my files uploaded?',
      answer:
        'The image tools run in your browser, so your images stay on your device. No upload is required for compression, conversion, or resizing.',
    },
    {
      question: 'Which image formats can I compress?',
      answer:
        'JPG, PNG, WebP, and AVIF are the verified compression formats. GIF and BMP are available in the full tools but are marked experimental; conversion is the safer path for those.',
    },
    {
      question: 'Can I process more than one image?',
      answer:
        'Yes. Open the full compressor to use the batch queue, global quality settings, and per-file overrides.',
    },
    {
      question: 'How do I choose the right quality?',
      answer:
        'JPEG, WebP, and AVIF use the quality slider. PNG is optimized losslessly, so the same slider does not apply.',
    },
    {
      question: 'What happens if the result is larger?',
      answer:
        'You always see the real before/after size before downloading. If the output is not smaller, keep the original.',
    },
  ] satisfies HomeFaqItem[],
} as const;

export const HOME_CTA = {
  title: 'Make the next image smaller.',
  subtitle: 'Free, browser-local, and no sign-up.',
  primary: 'Compress an image',
  secondary: 'Browse all tools',
} as const;
