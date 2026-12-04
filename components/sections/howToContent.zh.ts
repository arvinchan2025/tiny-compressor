import type {
  GetToolHowToParams,
  ToolHowTo,
} from './howToContent';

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
};

const CONVERSION_NOTE: Record<string, string> = {
  'png-to-jpg':
    'JPG 不支持透明度，因此转换后透明区域不会保留。',
  'jpg-to-png':
    'PNG 是无损的，通常会生成比原始 JPG 更大的文件。',
  'jpg-to-webp':
    '现代浏览器支持 WebP；如需兼容旧浏览器，请保留 JPG 备用文件。',
  'png-to-webp':
    'WebP 可以保留透明度，通常比 PNG 生成更小的文件。',
  'webp-to-jpg':
    'JPG 不支持透明度；下载前请检查预览。',
  'webp-to-png':
    'PNG 是无损的，可能生成比原始 WebP 更大的文件。',
  'jpg-to-avif':
    'AVIF 输出取决于浏览器的编码支持；发布前请检查结果。',
  'png-to-avif':
    'AVIF 输出取决于浏览器的编码支持；发布前请检查结果。',
  'webp-to-avif':
    'AVIF 输出取决于浏览器的编码支持；发布前请检查结果。',
  'heic-to-jpg':
    '当前浏览器处理流程不包含 HEIC 解码器。此路径尚未验证。',
};

function label(value: string | undefined): string {
  if (!value) {
    return '文件';
  }
  return FORMAT_LABEL[value] ?? value.toUpperCase();
}

/**
 * Simplified Chinese version of the shared how-to copy. The steps mirror the
 * English implementation and are reused verbatim in HowTo JSON-LD.
 */
export function getToolHowToZh({
  category,
  format,
  targetFormat,
}: Omit<GetToolHowToParams, 'locale'>): ToolHowTo {
  if (category === 'converters' && format === 'heic') {
    return {
      title: 'HEIC 转换可用性',
      description:
        '此路径为实验性：当前浏览器处理流程不包含 HEIC 解码器，因此默认无法进行转换。',
      steps: [
        {
          name: '检查解码器',
          text: '大多数浏览器在没有系统编解码器时无法解码 HEIC/HEIF。此路径不包含该编解码器。',
        },
        {
          name: '使用兼容工具',
          text: '使用 iOS/macOS、桌面图片工具或支持 HEIC 的云端转换器转换文件。',
        },
        {
          name: '在此使用 JPG',
          text: '获得 JPG 后，使用 JPEG 压缩器或支持的转换路径。',
        },
      ],
    };
  }

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const note =
      CONVERSION_NOTE[`${format}-to-${targetFormat ?? ''}`] ??
      '下载转换后的文件前请检查预览。';

    return {
      title: `如何将 ${source} 转换为 ${target}`,
      description:
        '转换器会在浏览器中重新编码图片。添加文件、开始转换并下载结果。',
      steps: [
        {
          name: `添加 ${source} 文件`,
          text: `将 ${source} 图片拖放到工作区。文件会保留在你的设备上。`,
        },
        {
          name: '开始转换',
          text: `转换器会将图片重新编码为 ${target}。${note}`,
        },
        {
          name: '下载结果',
          text: '比较预览，满意后下载转换后的文件。',
        },
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: '如何调整图片尺寸',
      description:
        '设置所需的最长边并保持原始宽高比。尺寸调整在浏览器中运行。',
      steps: [
        {
          name: '添加图片',
          text: '将 JPG、PNG、WebP、AVIF、GIF 或 BMP 文件拖放到工作区。',
        },
        {
          name: '设置最长边',
          text: '以像素为单位输入最大尺寸。工具会缩放最长边并保持宽高比。',
        },
        {
          name: '下载结果',
          text: '开始处理，比较输出尺寸，然后下载调整后的图片。',
        },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: '如何压缩 PDF',
      description:
        '使用对象流重新保存 PDF 并移除文档元数据。嵌入图片不会重新压缩。',
      steps: [
        {
          name: '添加 PDF',
          text: '将最大 100MB 的 PDF 拖放到工作区。文件会在浏览器中处理。',
        },
        {
          name: '开始压缩',
          text: '在不含元数据的情况下重建 PDF。不会执行 OCR、文本提取或图片重新编码。',
        },
        {
          name: '下载结果',
          text: '检查输出大小。如果重建后的文件没有更小，则保留原始文件。',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: '如何压缩视频',
      description:
        '视频工具会在浏览器中重新编码。结果取决于输入编解码器、时长和设备性能。',
      steps: [
        {
          name: '添加视频',
          text: '将 MP4 或 WebM 文件拖放到工作区。其他容器仅在浏览器可以解码时可用。',
        },
        {
          name: '选择设置',
          text: '默认模式使用浏览器编码器。高级 FFmpeg 模式首次使用时会下载运行时（约 31MB）。',
        },
        {
          name: '开始并下载',
          text: '开始处理并检查真实输出大小。已压缩的视频可能生成更大的文件；此时请保留原始文件。',
        },
      ],
    };
  }

  const formatLabel = label(format);
  const experimental = format === 'gif' || format === 'bmp';
  const qualityNote =
    format === 'png'
      ? 'PNG 压缩是无损的，因此质量滑块不适用。'
      : experimental
        ? `${formatLabel}：压缩不使用质量滑块。如需更小的文件，请设置最大尺寸并在发布前检查输出。`
        : '选择质量级别。较低值压缩更多，但会丢失细节。';

  return {
    title: experimental
      ? `如何使用 ${formatLabel} 压缩器`
      : `如何压缩 ${formatLabel} 图片`,
    description: experimental
      ? `${formatLabel} 压缩为实验性。转换为现代格式通常是更稳妥的方式。`
      : '添加一张或多张图片，调整质量或尺寸，然后启动批次并下载结果。',
    steps: [
      {
        name: `添加 ${formatLabel} 文件`,
        text: `将一张或多张 ${formatLabel} 图片拖放到工作区。文件会保留在浏览器中。`,
      },
      {
        name:
          format === 'png' || experimental
            ? '设置尺寸'
            : '调整质量或尺寸',
        text:
          format === 'png' || experimental
            ? qualityNote
            : `${qualityNote} 如果批次需要不同处理，请使用逐文件设置。`,
      },
      {
        name: '开始并下载',
        text: '点击开始处理，检查真实的前后大小，然后下载结果。',
      },
    ],
  };
}
