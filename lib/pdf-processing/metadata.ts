import { PDFDict, PDFName, PDFDocument, PDFPage } from 'pdf-lib';

import { loadPdfLib } from './pdf-loader';
import type { PdfMetadata } from './types';

const EMPTY_METADATA: PdfMetadata = {
  pageCount: 0,
  hasImages: false,
  estimatedImageCount: 0,
  hasXmpMetadata: false,
};

/**
 * XMP metadata is stored in a stream referenced by the catalog (document
 * level) or, less commonly, by individual pages.
 */
function hasXmpMetadata(
  pdfDoc: PDFDocument,
  pages: PDFPage[]
): boolean {
  const key = PDFName.of('Metadata');
  if (pdfDoc.catalog.has(key)) {
    return true;
  }

  if (pages.some((page) => page.node.has(key))) {
    return true;
  }

  // XMP can also sit on annotations, form fields, or embedded files.
  return pdfDoc.context
    .enumerateIndirectObjects()
    .some(([, object]) => object instanceof PDFDict && object.has(key));
}

/**
 * Extract basic document metadata.
 * Metadata extraction is best-effort: failures do not block file selection.
 */
export async function getPdfMetadata(file: File): Promise<PdfMetadata> {
  try {
    if (typeof window === 'undefined') {
      return { ...EMPTY_METADATA };
    }

    const { PDFDocument } = await loadPdfLib();
    // updateMetadata:false keeps pdf-lib from adding its own Producer,
    // Creator, and ModDate entries before we read the original values.
    const pdfDoc = await PDFDocument.load(await file.arrayBuffer(), {
      updateMetadata: false,
    });
    const pages = pdfDoc.getPages();
    const imageInfo = estimatePdfImages(pdfDoc, pages);

    const title = pdfDoc.getTitle() || undefined;
    const author = pdfDoc.getAuthor() || undefined;
    const subject = pdfDoc.getSubject() || undefined;
    const keywords = pdfDoc.getKeywords() || undefined;
    const creator = pdfDoc.getCreator() || undefined;
    const producer = pdfDoc.getProducer() || undefined;
    const creationDate = pdfDoc.getCreationDate() || undefined;
    const modificationDate = pdfDoc.getModificationDate() || undefined;

    return {
      pageCount: pdfDoc.getPageCount(),
      ...(title !== undefined ? { title } : {}),
      ...(author !== undefined ? { author } : {}),
      ...(subject !== undefined ? { subject } : {}),
      ...(keywords !== undefined ? { keywords } : {}),
      ...(creator !== undefined ? { creator } : {}),
      ...(producer !== undefined ? { producer } : {}),
      ...(creationDate !== undefined ? { creationDate } : {}),
      ...(modificationDate !== undefined ? { modificationDate } : {}),
      hasImages: imageInfo.hasImages,
      estimatedImageCount: imageInfo.count,
      hasXmpMetadata: hasXmpMetadata(pdfDoc, pages),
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
