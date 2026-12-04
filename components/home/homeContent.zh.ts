import type { HomeContent } from './homeContent';

/**
 * Simplified Chinese homepage copy. Mirrors the English structure so every
 * section, ordered list and card shape stays in sync across locales.
 */
export const HOME_ZH: HomeContent = {
  seo: {
    title: '免费在线图片压缩器 | TinyCompressor',
    description:
      '在浏览器中压缩 JPG、PNG、WebP 和 AVIF 图片。设置质量、比较结果并下载——无需上传，无需注册。',
  },
  hero: {
    eyebrow: '免费在线图片压缩器',
    title: '更小的图片，无需上传。',
    subtitle:
      '拖入 JPG、PNG、WebP 或 AVIF。设置质量、比较结果并下载——全部在浏览器中完成。',
    trust: [
      { label: '无需上传' },
      { label: '无需注册' },
      { label: '无水印' },
    ],
    browseLabel: '浏览全部 {count} 个工具',
    imageAlt: 'TinyCompressor 快速压缩器使用的测试图片',
  },
  quick: {
    quickLabel: '快速压缩',
    localLabel: '本地',
    dropTitle: '将图片拖放到此处',
    dropHint: '或浏览文件',
    browse: '浏览文件',
    formatsHint: 'JPG、PNG、WebP、AVIF',
    gifBmpHint: 'GIF/BMP？',
    fullTool: '打开完整压缩器',
    quality: '质量',
    smaller: '更小',
    sharper: '更清晰',
    lossless: '无损优化',
    losslessValue: '无损',
    compress: '压缩图片',
    processing: '正在本地压缩…',
    output: '输出',
    download: '下载',
    downloadOriginal: '下载原图',
    another: '压缩另一张图片',
    advanced: '高级设置',
    original: '原始',
    savedLabel: '节省',
    largerLabel: '增大',
    percentSmaller: '小 {percent}%',
    percentLarger: '大 {percent}%',
    keepOriginal: '结果没有更小，已保留原图。',
    localNote: '文件保留在你的设备上。',
    batchOpening: '正在打开完整压缩器…',
    errorUnsupported: '不支持的格式。请选择 JPG、PNG、WebP 或 AVIF 进行快速压缩。',
    errorMixed: '请选择相同格式的图片。不同格式请分批压缩。',
    errorFailed: '无法处理该图片，请尝试其他文件。',
    errorOpening: '无法打开完整压缩器，请重试。',
  },
  shelf: {
    eyebrow: '工具',
    title: '一个货架，所有格式。',
    allLabel: '全部 {count} 个工具',
    compressLabel: '压缩',
    convertLabel: '转换',
    experimentalLabel: '实验性',
    formats: [
      {
        id: 'jpeg',
        label: 'JPG',
        description: '照片、邮件，稳妥之选。',
        compressPath: '/compressor/compress-jpeg',
        convertPath: '/converter',
      },
      {
        id: 'png',
        label: 'PNG',
        description: '截图、标志、透明度。',
        compressPath: '/compressor/compress-png',
        convertPath: '/converter',
      },
      {
        id: 'webp',
        label: 'WebP',
        description: '现代网页图片，比 JPG 更小。',
        compressPath: '/compressor/compress-webp',
        convertPath: '/converter',
      },
      {
        id: 'avif',
        label: 'AVIF',
        description: '新一代压缩，较新的支持。',
        compressPath: '/compressor/compress-avif',
        convertPath: '/converter',
      },
      {
        id: 'gif',
        label: 'GIF',
        description: '简单动画；压缩为实验性。',
        compressPath: '/compressor/compress-gif',
        experimental: true,
      },
      {
        id: 'bmp',
        label: 'BMP',
        description: '旧式位图；转换为 PNG 或 WebP。',
        compressPath: '/compressor/compress-bmp',
        experimental: true,
      },
    ],
    tasks: [
      { label: '转换', meta: '10 种组合', href: '/converter' },
      { label: '调整尺寸', meta: '最长边', href: '/compressor/resize' },
      { label: 'PDF', meta: '减小体积', href: '/compressor/compress-pdf' },
      { label: '视频', meta: 'MP4 和 WebM', href: '/compressor/compress-video' },
    ],
  },
  useCases: {
    eyebrow: '如何使用',
    title: '常见任务，直接解答。',
    subtitle: '针对常见图片任务的简短分步解答。',
    browseLabel: '浏览所有工具',
    items: [
      {
        id: 'jpeg-web',
        tag: '01 / 压缩',
        format: 'JPG',
        question: '如何为网页压缩 JPEG？',
        answer:
          '使用 JPEG 压缩器，将质量设为约 75–85，比较预览后下载。较低的值压缩更多，但会丢失细节。',
        steps: ['上传', '设置质量', '下载'],
        href: '/compressor/compress-jpeg',
        linkLabel: '打开 JPEG 压缩器',
      },
      {
        id: 'png-lossless',
        tag: '02 / 压缩',
        format: 'PNG',
        question: '如何在不丢失透明度的情况下减小 PNG？',
        answer:
          'PNG 压缩是无损的，因此质量滑块不适用。重新编码 PNG，或在需要更小文件时转换为 WebP。',
        steps: ['上传', '优化', '下载'],
        href: '/compressor/compress-png',
        linkLabel: '打开 PNG 压缩器',
      },
      {
        id: 'png-to-jpg',
        tag: '03 / 转换',
        format: 'PNG → JPG',
        question: '如何将 PNG 转换为 JPG？',
        answer:
          '使用 PNG 转 JPG 转换器处理照片或更小的文件。JPG 不支持透明度，请在下载前检查预览。',
        steps: ['上传', '转换', '下载'],
        href: '/converter/convert-png-to-jpg',
        linkLabel: '打开 PNG → JPG',
      },
      {
        id: 'jpg-to-webp',
        tag: '04 / 转换',
        format: 'JPG → WebP',
        question: '如何将 JPG 转换为 WebP？',
        answer:
          '使用 JPG 转 WebP 转换器获得更小的网页图片。现代浏览器支持 WebP；如需兼容旧浏览器，请保留 JPG 备用文件。',
        steps: ['上传', '转换', '下载'],
        href: '/converter/convert-jpg-to-webp',
        linkLabel: '打开 JPG → WebP',
      },
      {
        id: 'resize-web',
        tag: '05 / 调整尺寸',
        format: 'JPG · PNG · WebP',
        question: '如何为网站调整图片尺寸？',
        answer:
          '将最长边设置为布局所需的尺寸；调整工具会保持宽高比。',
        steps: ['上传', '设置最大尺寸', '下载'],
        href: '/compressor/resize',
        linkLabel: '打开图片尺寸调整工具',
      },
      {
        id: 'batch',
        tag: '06 / 批量',
        format: '多个文件',
        question: '如何一次压缩多张图片？',
        answer:
          '打开完整压缩器，将文件添加到批次，设置全局质量，按需覆盖单个文件，然后运行一次处理。',
        steps: ['添加文件', '设置质量', '开始'],
        href: '/compressor/compress-jpeg',
        linkLabel: '打开批量压缩器',
      },
    ],
  },
  proof: {
    eyebrow: '工具内部',
    title: '这是真实工具。',
    subtitle:
      '批量队列、逐文件质量和前后对比预览——截取自真实工作区。',
    caption: 'marketing-landscape.jpg · 612.0 KB → 72.7 KB · 小 88%',
    callouts: [
      {
        title: '批量队列',
        description:
          '添加多张图片后运行一次处理。队列会将每个批次分开。',
      },
      {
        title: '逐文件质量',
        description:
          '使用全局质量设置，然后覆盖任何需要不同处理的文件。',
      },
      {
        title: '前后对比预览',
        description:
          '比较真实输出，查看节省的字节，仅在满意时下载。',
      },
    ],
    linkLabel: '打开完整压缩器',
    image: {
      src: '/design/home-workspace-mobile.webp',
      width: 716,
      height: 1503,
      alt: '显示已完成 JPEG 压缩的 TinyCompressor 移动工作区',
    },
  },
  faq: {
    eyebrow: '常见问题',
    title: '问题，解答。',
    subtitle: '压缩、隐私和格式细节——没有冗长条款。',
    items: [
      {
        question: 'TinyCompressor 真的免费吗？',
        answer: '是的。没有账户、订阅或水印。',
      },
      {
        question: '我的文件会被上传吗？',
        answer:
          '图片工具在浏览器中运行，因此图片保留在你的设备上。压缩、转换或调整尺寸都不需要上传。',
      },
      {
        question: '可以压缩哪些图片格式？',
        answer:
          'JPG、PNG、WebP 和 AVIF 是经验证的压缩格式。GIF 和 BMP 在完整工具中可用，但标记为实验性；对于这些格式，转换是更稳妥的方式。',
      },
      {
        question: '可以处理多张图片吗？',
        answer:
          '可以。打开完整压缩器即可使用批量队列、全局质量设置和逐文件覆盖。',
      },
      {
        question: '如何选择合适的质量？',
        answer:
          'JPEG、WebP 和 AVIF 使用质量滑块。PNG 采用无损优化，因此同一滑块不适用。',
      },
      {
        question: '如果结果更大怎么办？',
        answer:
          '下载前你始终会看到真实的前后大小。如果输出没有更小，请保留原始文件。',
      },
    ],
  },
  cta: {
    title: '让下一张图片更小。',
    subtitle: '免费、浏览器本地处理，无需注册。',
    primary: '压缩图片',
    secondary: '浏览所有工具',
  },
};
