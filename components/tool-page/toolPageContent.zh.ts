import type { ToolSpecs } from './toolPageContent';

const FORMAT_LABEL: Record<string, string> = {
  jpeg: 'JPEG',
  jpg: 'JPG',
  png: 'PNG',
  webp: 'WebP',
  avif: 'AVIF',
  gif: 'GIF',
  bmp: 'BMP',
  pdf: 'PDF',
  video: '视频',
  resize: '图片',
  heic: 'HEIC',
};

function label(format: string | undefined): string {
  return format ? FORMAT_LABEL[format] ?? format.toUpperCase() : '文件';
}

/**
 * Simplified Chinese version of the factual "At a glance" rows. Keep values
 * aligned with the English implementation: these statements describe real
 * tool behavior.
 */
export function getToolSpecsZh(
  category: string,
  format: string,
  targetFormat: string | undefined
): ToolSpecs {
  const subtitle =
    '当前行为来自工具实现。结果取决于输入文件和所选设置。';

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const isLossyTarget =
      targetFormat === 'jpg' ||
      targetFormat === 'jpeg' ||
      targetFormat === 'webp';
    const isExperimental = format === 'heic' || targetFormat === 'avif';
    const transparency =
      target === 'JPG'
        ? '不保留——JPG 没有 Alpha 通道'
        : `${target} 可以保留透明度；存在源 Alpha 时会保留`;

    return {
      title: `${source} 转 ${target} 规格`,
      subtitle,
      rows: [
        { label: '源格式', value: source, strong: true },
        { label: '目标格式', value: target, strong: true },
        {
          label: '质量',
          value: isLossyTarget
            ? '1–100；默认 80，用于有损输出'
            : '无损输出；质量不控制编码器',
        },
        { label: '透明度', value: transparency },
        { label: '元数据', value: '保留或移除' },
        {
          label: '处理',
          value: '浏览器本地处理；不上传文件',
        },
        {
          label: '批量',
          value: isLossyTarget
            ? '多个文件，支持全局和逐文件设置'
            : '多个文件，支持全局设置',
        },
        ...(isExperimental
          ? [
              {
                label: '状态',
                value:
                  format === 'heic'
                    ? '实验性 / 未验证——HEIC 解码不可用'
                    : '实验性 / 未验证——输出取决于浏览器 AVIF 编码器',
              },
            ]
          : []),
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: '图片尺寸调整器规格',
      subtitle,
      rows: [
        { label: '输入', value: 'JPG、PNG、WebP、AVIF、GIF、BMP' },
        { label: '输出', value: '与输入相同的格式' },
        {
          label: '最大尺寸',
          value: '最长边（像素）',
          strong: true,
        },
        { label: '宽高比', value: '保持不变' },
        {
          label: '处理',
          value: '浏览器本地处理；不上传文件',
        },
        {
          label: '批量',
          value: '多个文件，支持全局和逐文件设置',
        },
        { label: '质量', value: '取决于格式；请检查输出' },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'PDF 压缩器规格',
      subtitle,
      rows: [
        { label: '输入', value: 'PDF', strong: true },
        { label: '输出', value: 'PDF', strong: true },
        { label: '文件限制', value: '100 MB' },
        {
          label: '处理',
          value: '浏览器本地处理；不上传文件',
        },
        { label: 'OCR', value: '不支持' },
        { label: '元数据', value: '压缩期间移除' },
        {
          label: '图片重新压缩',
          value: '不执行——嵌入图片保留原始编码',
        },
        {
          label: '输出大小',
          value: '可能不变或变大；重建后的文件没有更小时保留原始文件',
        },
        {
          label: '不适合用于',
          value: '文本提取、OCR 或编辑文档内容',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: '视频压缩器规格',
      subtitle,
      rows: [
        {
          label: '输入',
          value: '浏览器可以解码其编解码器的 MP4 / WebM',
        },
        {
          label: '输出',
          value: '通过默认浏览器编码器输出 WebM；FFmpeg 模式取决于所选设置',
        },
        { label: '文件限制', value: '500 MB' },
        {
          label: '引擎',
          value: '默认：浏览器 MediaRecorder。高级：FFmpeg.wasm（首次使用约 31 MB）',
        },
        {
          label: '处理',
          value: '浏览器本地处理；高级 FFmpeg 模式从 CDN 加载运行时',
        },
        {
          label: '输出大小',
          value: '已压缩输入可能变大；如有需要请保留原始文件',
        },
      ],
    };
  }

  const formatLabel = label(format);
  const qualityUsed =
    format === 'jpeg' || format === 'webp' || format === 'avif';
  const experimental = format === 'gif' || format === 'bmp';
  const qualityValue =
    format === 'png'
      ? '不使用——PNG 采用无损优化'
      : format === 'gif'
        ? '不使用——当前 GIF 编码器处理单帧'
        : format === 'bmp'
          ? '不使用——BMP 输出为无损'
          : '1–100；默认 80';
  const transparencyValue =
    format === 'jpeg'
      ? 'JPEG 不支持'
      : format === 'gif'
        ? '单色 GIF 透明度；请检查编码输出'
        : format === 'bmp'
          ? 'BMP 编码器不保留'
          : '格式支持；请检查输出';

  return {
    title: `${formatLabel} 压缩器规格`,
    subtitle,
    rows: [
      { label: '输入', value: formatLabel, strong: true },
      {
        label: '输出',
        value:
          format === 'gif'
            ? '仅当浏览器返回 image/gif 时为 GIF；请检查输出'
            : formatLabel,
        strong: format !== 'gif',
      },
      { label: '质量', value: qualityValue },
      ...(format === 'gif'
        ? [
            {
              label: '动画',
              value: '不保留——仅处理单帧',
            },
          ]
        : []),
      {
        label: '最大尺寸',
        value: '可选；最长边会按比例缩小',
      },
      {
        label: '元数据',
        value: experimental
          ? '此编码器不保留'
          : '保留或移除',
      },
      {
        label: '处理',
        value: '浏览器本地处理；不上传文件',
      },
      {
        label: '批量',
        value: qualityUsed
          ? '多个文件，支持全局和逐文件设置'
          : '多个文件，支持全局设置',
      },
      { label: '透明度', value: transparencyValue },
      {
        label: 'HEIC 输入',
        value: '当前浏览器处理流程不支持',
      },
      ...(format === 'avif'
        ? [
            {
              label: '浏览器支持',
              value: 'AVIF 编码取决于浏览器',
            },
          ]
        : []),
      ...(experimental
        ? [
            {
              label: '状态',
              value: '实验性；发布前请检查输出',
            },
          ]
        : []),
    ],
  };
}
