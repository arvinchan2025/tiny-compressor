import type { CompressionOptions } from './types';

type OptionDefaults = Partial<Omit<CompressionOptions, 'format'>>;

export type CompressionFormat = CompressionOptions['format'];

/**
 * 各格式默认选项。
 *
 * 这是唯一的“默认值”事实源。压缩器与 UI 一律通过
 * `normalizeCompressionOptions` 读取归一化后的选项，
 * 不再各自硬编码默认值，也不读取 `xxxOptions` 子对象。
 *
 * 语义约定：所有选项均从顶层读取（`quality`、`optimizationLevel` 等）。
 * `pngOptions/jpegOptions/webpOptions/avifOptions/gifOptions` 子对象已弃用，不参与读取。
 */
export const FORMAT_DEFAULTS: Record<CompressionFormat, OptionDefaults> = {
  png: {
    quality: 100,
    lossless: true,
    optimizationLevel: 9,
  },
  jpeg: {
    quality: 85,
    keepMetadata: false,
    progressive: false,
    optimizeHuffman: false,
    colorSpace: 'auto',
  },
  webp: {
    quality: 80,
    lossless: false,
    method: 4,
  },
  avif: {
    quality: 80,
    lossless: false,
    speed: 6,
  },
  gif: {
    quality: 80,
    colors: 128,
    optimizeFrames: true,
    lossless: false,
  },
  bmp: {
    lossless: true,
  },
};

/**
 * 兜底默认值，保证归一化结果中的每个字段都有确定值（非 undefined）。
 * 当某字段既未由调用方给出、也不在该格式默认集中时，使用此值。
 */
const GLOBAL_DEFAULTS: OptionDefaults = {
  quality: 80,
  keepMetadata: false,
  progressive: false,
  lossless: false,
  optimizationLevel: 9,
  optimizeHuffman: false,
  colorSpace: 'auto',
  method: 4,
  speed: 6,
  optimizeFrames: false,
  colors: 128,
};

/**
 * 归一化后返回的选项类型：顶层标量字段已由默认值兜底，均为确定值。
 */
export type NormalizedCompressionOptions = CompressionOptions &
  Required<
    Pick<
      CompressionOptions,
      | 'quality'
      | 'keepMetadata'
      | 'progressive'
      | 'lossless'
      | 'optimizationLevel'
      | 'optimizeHuffman'
      | 'colorSpace'
      | 'method'
      | 'speed'
      | 'optimizeFrames'
      | 'colors'
    >
  >;

/**
 * 计算限制最大边长后的目标尺寸。
 *
 * 纯函数：长边超过 `maxDimension` 时等比缩小，否则返回原尺寸。
 * 供各压缩器在 canvas / 编码前统一缩放。
 *
 * @param width 源宽
 * @param height 源高
 * @param maxDimension 最大边长（px）；不传或非正数表示不缩放
 */
export function applyMaxDimension(
  width: number,
  height: number,
  maxDimension?: number
): { width: number; height: number } {
  if (
    !maxDimension ||
    !Number.isFinite(maxDimension) ||
    maxDimension <= 0 ||
    width <= 0 ||
    height <= 0
  ) {
    return { width, height };
  }

  const longest = Math.max(width, height);
  if (longest <= maxDimension) {
    return { width, height };
  }

  const scale = maxDimension / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}


/**
 * 归一化压缩选项。
 *
 * 依据目标 `format` 填充各字段默认值，返回一个字段完整的选项对象。
 * 只读取顶层字段；传入了已弃用的子对象字段会被忽略。
 *
 * @param options 部分选项，`format` 为必填（用于选定默认值）。
 */
export function normalizeCompressionOptions(
  options: Partial<CompressionOptions> & Pick<CompressionOptions, 'format'>
): NormalizedCompressionOptions {
  const format = options.format;
  const formatDefaults = FORMAT_DEFAULTS[format];

  const pick = <K extends keyof OptionDefaults>(
    key: K
  ): NonNullable<OptionDefaults[K]> => {
    return (options[key] ??
      formatDefaults?.[key] ??
      GLOBAL_DEFAULTS[key]) as NonNullable<OptionDefaults[K]>;
  };

  const normalized: NormalizedCompressionOptions = {
    format,
    // `preview` is not a per-format default: preserve an explicit false (used
    // by the workspace batch path) and leave it absent for legacy callers.
    ...(options.preview !== undefined ? { preview: options.preview } : {}),
    quality: pick('quality'),
    keepMetadata: pick('keepMetadata'),
    progressive: pick('progressive'),
    lossless: pick('lossless'),
    optimizationLevel: pick('optimizationLevel'),
    optimizeHuffman: pick('optimizeHuffman'),
    colorSpace: pick('colorSpace'),
    method: pick('method'),
    speed: pick('speed'),
    optimizeFrames: pick('optimizeFrames'),
    colors: pick('colors'),
  };

  return normalized;
}
