import { PDFDict, PDFName, PDFDocument, PDFPage } from 'pdf-lib';

import { loadPdfLib } from './pdf-loader';
import type { PdfMetadata } from './types';

const EMPTY_METADATA: PdfMetadata = {
  pageCount: 0,
  hasImages: false,
  estimatedImageCount: 0,
};

/**
 * Extract basic document metadata.
 * Metadata extraction is best-effort: failures do not block file selection.
 */
export async function getPdfMetadata(file: File): Promise<PdfMetadata> {
  try {
    if (typeof window === 'undefined') {
      return { ...EMPTY_METADATA };
    }

    const { SafePdfProcessor } = await import('./safe-pdf-processor');
    const processor = SafePdfProcessor.getInstance();
    const envCheck = processor.validateEnvironment();

    if (!envCheck.supported) {
      throw new Error(envCheck.reason || 'PDF processing is not supported.');
    }

    const { PDFDocument } = await loadPdfLib();
    const pdfDoc = await PDFDocument.load(await file.arrayBuffer());
    const pages = pdfDoc.getPages();
    const imageInfo = estimatePdfImages(pdfDoc, pages);

    const title = pdfDoc.getTitle() || undefined;
    const author = pdfDoc.getAuthor() || undefined;
    const subject = pdfDoc.getSubject() || undefined;
    const creator = pdfDoc.getCreator() || undefined;
    const producer = pdfDoc.getProducer() || undefined;
    const creationDate = pdfDoc.getCreationDate() || undefined;
    const modificationDate = pdfDoc.getModificationDate() || undefined;

    return {
      pageCount: pdfDoc.getPageCount(),
      ...(title !== undefined ? { title } : {}),
      ...(author !== undefined ? { author } : {}),
      ...(subject !== undefined ? { subject } : {}),
      ...(creator !== undefined ? { creator } : {}),
      ...(producer !== undefined ? { producer } : {}),
      ...(creationDate !== undefined ? { creationDate } : {}),
      ...(modificationDate !== undefined ? { modificationDate } : {}),
      hasImages: imageInfo.hasImages,
      estimatedImageCount: imageInfo.count,
    };
  } catch (error) {
    console.error('Failed to extract PDF metadata:', error);
    return { ...EMPTY_METADATA };
  }
}

/**
 * Estimate pages containing XObject resources.
 *
 * This is not an exact image count: XObjects can also include Form XObjects.
 */
function estimatePdfImages(
  pdfDoc: PDFDocument,
  pages: PDFPage[]
): { hasImages: boolean; count: number } {
  let count = 0;

  for (const page of pages) {
    try {
      const resources = page.node.Resources();
      if (!resources) continue;

      const xObjects = resources.lookupMaybe(
        PDFName.of('XObject'),
        PDFDict
      );

      if (xObjects && xObjects.keys().length > 0) {
        count += 1;
      }
    } catch {
      // Ignore malformed or inaccessible page resources.
    }
  }

  return {
    hasImages: count > 0,
    count,
  };
}
