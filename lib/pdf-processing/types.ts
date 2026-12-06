/**
 * PDF Processing Types
 */

export interface PdfFile {
  id: string;
  name: string;
  size: number;
  type: string;
  lastModified: number;
  file: File;
  preview?: string;
  metadata?: PdfMetadata;
}

export interface PdfMetadata {
  pageCount: number;
  author?: string;
  title?: string;
  subject?: string;
  keywords?: string;
  creator?: string;
  producer?: string;
  creationDate?: Date;
  modificationDate?: Date;
  hasImages: boolean;
  estimatedImageCount?: number;
  /** True when the PDF has an XMP metadata stream (catalog or page level). */
  hasXmpMetadata?: boolean;
}

export interface PdfCompressionOptions {
  imageQuality: number;
  removeMetadata: boolean;
  compressImages: boolean;
  scaleImages: boolean;
  maxImageDimension?: number;
}

/**
 * Keep this result structure compatible with the existing UI.
 */
export interface PdfCompressionResult {
  id: string;
  originalFile: {
    name: string;
    size: number;
    type: string;
  };
  compressedFile: {
    name: string;
    size: number;
    type: string;
    data: Blob;
  };
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
  savingsBytes: number;
  savingsPercentage: number;
  processingTime: number;
  settings: PdfCompressionOptions;
  metadata?: PdfMetadata;
}

/**
 * Result of rewriting a PDF specifically to remove document metadata.
 *
 * Unlike compression, the rewritten file is always returned: keeping the
 * original would also keep the metadata the user asked to remove.
 */
export interface PdfMetadataRemovalResult {
  id: string;
  originalFile: {
    name: string;
    size: number;
    type: string;
  };
  outputFile: {
    name: string;
    size: number;
    type: string;
    data: Blob;
  };
  originalSize: number;
  outputSize: number;
  processingTime: number;
  metadataBefore?: PdfMetadata;
  removedXmpMetadata: boolean;
}
