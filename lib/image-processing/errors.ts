/**
 * 统一的图像处理错误语义（T3.3）。
 *
 * 所有压缩器 / 转换器抛出一致的包装格式：
 * - 压缩操作失败：`<Format> compression failed: <reason>`
 * - 转换操作失败：`Conversion from <source> to <target> failed: <reason>`
 * - 输入校验 / 格式校验错误为清晰、稳定的纯描述文案。
 */
export class ImageProcessingError extends Error {
  override name = 'ImageProcessingError';
  cause: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    // 兼容不支持 `Error.cause` 的运行环境（显式赋值）。
    this.cause = cause;
  }
}

/** 构造统一压缩错误文案。 */
export function compressionError(format: string, reason: string): string {
  return `${format} compression failed: ${reason}`;
}

/** 构造统一转换错误文案。 */
export function conversionError(
  source: string,
  target: string,
  reason: string
): string {
  return `Conversion from ${source} to ${target} failed: ${reason}`;
}

/** 抛出"不支持的格式"错误。 */
export function throwUnsupportedFormat(format: string): never {
  throw new ImageProcessingError(`Unsupported format: ${format}`);
}

/** 抛出"源与目标格式相同"错误。 */
export function throwSameSourceTarget(): never {
  throw new ImageProcessingError(
    'Source and target formats cannot be the same'
  );
}

/** 从任意异常中提取可读 reason。 */
export function errorReason(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}
