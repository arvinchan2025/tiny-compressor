/**
 * PDF 库加载器
 *
 * `pdf-lib` 已经是项目依赖，并且 `metadata.ts` 会静态引入它，所以 PDF
 * 代码块本来就包含该库。这里直接动态导入同一个打包依赖，避免再从
 * unpkg / jsdelivr / skypack 下载一份副本：
 * - 不依赖第三方 CDN 可用性；
 * - 不执行外部脚本；
 * - 不会出现“CDN 版本与本地类型/版本不一致”的问题。
 */

type PdfLibModuleExports = typeof import('pdf-lib');

interface PdfLibModule {
  PDFDocument: PdfLibModuleExports['PDFDocument'];
  rgb: PdfLibModuleExports['rgb'];
  degrees: PdfLibModuleExports['degrees'];
}

let pdfLibCache: PdfLibModule | null = null;
let loadingPromise: Promise<PdfLibModule> | null = null;

async function loadBundledPdfLib(): Promise<PdfLibModule> {
  const pdfLib = await import('pdf-lib');

  return {
    PDFDocument: pdfLib.PDFDocument,
    rgb: pdfLib.rgb,
    degrees: pdfLib.degrees,
  };
}

/**
 * 加载 PDF 库。
 * 成功后的模块会被缓存；加载失败时清空 promise，允许重试。
 */
export async function loadPdfLib(): Promise<PdfLibModule> {
  if (pdfLibCache) {
    return pdfLibCache;
  }

  if (loadingPromise) {
    return loadingPromise;
  }

  loadingPromise = loadBundledPdfLib()
    .then((pdfLib) => {
      pdfLibCache = pdfLib;
      return pdfLib;
    })
    .catch((error) => {
      loadingPromise = null;
      throw error;
    });

  return loadingPromise;
}

/**
 * 检查 PDF 库是否已加载。
 */
export function isPdfLibLoaded(): boolean {
  return pdfLibCache !== null;
}

/**
 * 获取已缓存的 PDF 库。
 */
export function getCachedPdfLib(): PdfLibModule | null {
  return pdfLibCache;
}

/**
 * 清理 PDF 库缓存。
 */
export function clearPdfLibCache(): void {
  pdfLibCache = null;
  loadingPromise = null;
}

/**
 * 预加载 PDF 库（可选）。
 */
export async function preloadPdfLib(): Promise<void> {
  try {
    await loadPdfLib();
  } catch (error) {
    console.warn('Failed to preload PDF library:', error);
  }
}
