import {
  clearPdfLibCache,
  getCachedPdfLib,
  isPdfLibLoaded,
  loadPdfLib,
} from '@/lib/pdf-processing/pdf-loader';

describe('pdf-loader (bundled pdf-lib)', () => {
  beforeEach(() => {
    clearPdfLibCache();
    jest.clearAllMocks();
  });

  it('loads pdf-lib from the bundled dependency without a network request', async () => {
    expect(isPdfLibLoaded()).toBe(false);

    const pdfLib = await loadPdfLib();

    expect(typeof pdfLib.PDFDocument.load).toBe('function');
    expect(typeof pdfLib.rgb).toBe('function');
    expect(typeof pdfLib.degrees).toBe('function');
    expect(global.fetch).not.toHaveBeenCalled();
    expect(isPdfLibLoaded()).toBe(true);
    expect(getCachedPdfLib()).toBe(pdfLib);
  });

  it('reuses the cached module', async () => {
    const first = await loadPdfLib();
    const second = await loadPdfLib();

    expect(second).toBe(first);
  });
});
