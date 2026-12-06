import {createPdfBlob} from './compression-utils';
import {removePdfMetadata} from './metadata-cleanup';
import {loadPdfLib} from './pdf-loader';

import type {PdfFile, PdfMetadataRemovalResult} from './types';

/**
 * Rewrite a PDF without its document information dictionary or XMP metadata.
 *
 * The rewritten file is always returned, even when it is larger than the
 * input: falling back to the original would also restore the metadata the
 * user asked to remove.
 */
export async function removePdfMetadataFile(
  pdfFile: PdfFile
): Promise<PdfMetadataRemovalResult> {
  if (typeof window === 'undefined') {
    throw new Error(
      'PDF metadata removal is only available in a browser environment.'
    );
  }

  if (!pdfFile?.file) {
    throw new Error('Invalid PDF file.');
  }

  const startTime = Date.now();

  try {
    const { PDFDocument } = await loadPdfLib();
    const pdfDoc = await PDFDocument.load(
      await pdfFile.file.arrayBuffer(),
      // Do not let pdf-lib add its own Producer/Creator/ModDate entries.
      { updateMetadata: false }
    );

    const removedXmpMetadata = removePdfMetadata(pdfDoc);

    const serializedBytes = await pdfDoc.save({
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: 50,
    });

    const outputBlob = createPdfBlob(serializedBytes);
    const baseName = pdfFile.name
      .replace(/\.pdf$/i, '')
      .replace(/_no-metadata$/i, '');
    const outputFileName = `${baseName}_no-metadata.pdf`;

    return {
      id: `metadata_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`,
      originalFile: {
        name: pdfFile.name,
        size: pdfFile.size,
        type: pdfFile.type || 'application/pdf',
      },
      outputFile: {
        name: outputFileName,
        size: outputBlob.size,
        type: 'application/pdf',
        data: outputBlob,
      },
      originalSize: pdfFile.size,
      outputSize: outputBlob.size,
      processingTime: Date.now() - startTime,
      ...(pdfFile.metadata !== undefined
        ? { metadataBefore: pdfFile.metadata }
        : {}),
      removedXmpMetadata,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error';

    if (/encrypt/i.test(message)) {
      throw new Error(
        'This PDF is encrypted or password-protected. Remove the password and try again.'
      );
    }

    throw new Error(`PDF metadata removal failed: ${message}`);
  }
}
