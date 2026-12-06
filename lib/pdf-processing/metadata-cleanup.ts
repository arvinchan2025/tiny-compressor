import {
  PDFDict,
  PDFDocument,
  PDFName,
  PDFObject,
  PDFRawStream,
  PDFRef,
} from 'pdf-lib';

/**
 * Standard document information dictionary keys. These are the fields most
 * readers expose as Title, Author, Subject, Keywords, Creator, Producer, and
 * the creation/modification dates.
 */
const INFO_KEYS = [
  PDFName.Title,
  PDFName.Author,
  PDFName.Subject,
  PDFName.Keywords,
  PDFName.Creator,
  PDFName.Producer,
  PDFName.CreationDate,
  PDFName.ModDate,
  PDFName.of('Trapped'),
];

/**
 * Remove PDF metadata in place.
 *
 * This clears the document information dictionary and removes XMP metadata
 * streams. XMP is referenced through `/Metadata` entries on the catalog,
 * pages, or other dictionaries; the entries and their indirect stream objects
 * are both removed so the original XMP bytes are not serialized again.
 *
 * Visible page content, embedded images, annotations, and form fields are
 * intentionally untouched.
 *
 * @returns true when at least one XMP metadata reference/stream was removed.
 */
export function removePdfMetadata(pdfDoc: PDFDocument): boolean {
  const metadataRefs = collectMetadataReferences(pdfDoc);

  const infoValue = pdfDoc.context.trailerInfo.Info;
  const info =
    infoValue === undefined
      ? undefined
      : pdfDoc.context.lookupMaybe(infoValue, PDFDict);
  if (info !== undefined) {
    for (const key of INFO_KEYS) {
      const value = info.get(key);
      if (value instanceof PDFRef) {
        // The value itself can be an indirect string; remove it as well so
        // the original bytes are not serialized as an unreachable object.
        metadataRefs.add(value);
      }
      info.delete(key);
    }
  }

  // Also catch XMP streams that are not (or no longer) reachable through a
  // `/Metadata` dictionary entry, so their original bytes cannot survive in
  // the rewritten file.
  for (const [ref, object] of pdfDoc.context.enumerateIndirectObjects()) {
    if (isXmpMetadataStream(object)) {
      metadataRefs.add(ref);
    }
  }

  for (const ref of metadataRefs) {
    pdfDoc.context.delete(ref);
  }

  return metadataRefs.size > 0;
}

function collectMetadataReferences(pdfDoc: PDFDocument): Set<PDFRef> {
  const refs = new Set<PDFRef>();

  const dropMetadataKey = (dict: PDFDict) => {
    const key = PDFName.of('Metadata');
    if (!dict.has(key)) {
      return;
    }

    const value = dict.get(key);
    if (value instanceof PDFRef) {
      refs.add(value);
    }
    dict.delete(key);
  };

  dropMetadataKey(pdfDoc.catalog);
  for (const page of pdfDoc.getPages()) {
    dropMetadataKey(page.node);
  }

  // XMP can also be attached to annotations, form fields, embedded files,
  // or other dictionaries. Clear every `/Metadata` key we can find.
  for (const [, object] of pdfDoc.context.enumerateIndirectObjects()) {
    if (object instanceof PDFDict) {
      dropMetadataKey(object);
    }
  }

  return refs;
}

function isXmpMetadataStream(object: PDFObject): boolean {
  if (!(object instanceof PDFRawStream)) {
    return false;
  }

  const type = object.dict.lookupMaybe(PDFName.of('Type'), PDFName);
  return type !== undefined && type.asString() === '/Metadata';
}
