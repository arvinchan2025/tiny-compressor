import { TextDecoder, TextEncoder } from 'util';

import {
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFRawStream,
} from 'pdf-lib';

import { removePdfMetadata } from '@/lib/pdf-processing/metadata-cleanup';

const XMP = `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/">
      <dc:creator>Alice XMP Example</dc:creator>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;

async function createPdfWithMetadata(): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create({ updateMetadata: false });
  pdfDoc.addPage([200, 200]);
  pdfDoc.setTitle('Quarterly plan');
  pdfDoc.setAuthor('Alice Example');
  pdfDoc.setSubject('Confidential');
  pdfDoc.setKeywords(['secret', 'internal']);
  pdfDoc.setCreator('Word 365');
  pdfDoc.setProducer('Contoso PDF Engine');
  pdfDoc.setCreationDate(new Date('2024-01-02T03:04:05Z'));
  pdfDoc.setModificationDate(new Date('2024-02-03T04:05:06Z'));

  const xmpStream = PDFRawStream.of(
    pdfDoc.context.obj({ Type: 'Metadata', Subtype: 'XML' }),
    new TextEncoder().encode(XMP)
  );
  const xmpRef = pdfDoc.context.register(xmpStream);
  pdfDoc.catalog.set(PDFName.of('Metadata'), xmpRef);

  return pdfDoc.save({ useObjectStreams: false });
}

describe('removePdfMetadata', () => {
  it('clears document information fields and removes XMP streams', async () => {
    const input = await createPdfWithMetadata();

    const inputDoc = await PDFDocument.load(input, {
      updateMetadata: false,
    });
    expect(inputDoc.getTitle()).toBe('Quarterly plan');
    expect(inputDoc.getAuthor()).toBe('Alice Example');
    expect(inputDoc.getProducer()).toBe('Contoso PDF Engine');
    expect(inputDoc.catalog.has(PDFName.of('Metadata'))).toBe(true);

    const removedXmp = removePdfMetadata(inputDoc);
    expect(removedXmp).toBe(true);

    expect(inputDoc.getTitle()).toBeUndefined();
    expect(inputDoc.getAuthor()).toBeUndefined();
    expect(inputDoc.getSubject()).toBeUndefined();
    expect(inputDoc.getKeywords()).toBeUndefined();
    expect(inputDoc.getCreator()).toBeUndefined();
    expect(inputDoc.getProducer()).toBeUndefined();
    expect(inputDoc.getCreationDate()).toBeUndefined();
    expect(inputDoc.getModificationDate()).toBeUndefined();
    expect(inputDoc.catalog.has(PDFName.of('Metadata'))).toBe(false);

    const output = await inputDoc.save({ useObjectStreams: false });
    const raw = new TextDecoder('latin1').decode(output);
    expect(raw).not.toContain('Alice XMP Example');
    expect(raw).not.toContain('x:xmpmeta');
  });

  it('returns false when the PDF has no XMP metadata', async () => {
    const pdfDoc = await PDFDocument.create({ updateMetadata: false });
    pdfDoc.addPage([100, 100]);
    pdfDoc.setAuthor('Bob Example');

    expect(removePdfMetadata(pdfDoc)).toBe(false);
    expect(pdfDoc.getAuthor()).toBeUndefined();
  });

  it('removes indirect information values', async () => {
    const pdfDoc = await PDFDocument.create({ updateMetadata: false });
    pdfDoc.addPage([100, 100]);
    pdfDoc.setAuthor('placeholder');

    const info = pdfDoc.context.lookup(
      pdfDoc.context.trailerInfo.Info,
      PDFDict
    );
    const authorRef = pdfDoc.context.register(
      PDFHexString.fromText('Alice Indirect')
    );
    info.set(PDFName.Author, authorRef);

    removePdfMetadata(pdfDoc);

    const output = await pdfDoc.save({ useObjectStreams: false });
    const reloaded = await PDFDocument.load(output, {
      updateMetadata: false,
    });
    expect(reloaded.getAuthor()).toBeUndefined();

    const leftovers = reloaded.context
      .enumerateIndirectObjects()
      .filter(
        ([, object]) =>
          object instanceof PDFHexString &&
          object.decodeText() === 'Alice Indirect'
      );
    expect(leftovers).toHaveLength(0);
  });

  it('removes page-level XMP references', async () => {
    const pdfDoc = await PDFDocument.create({ updateMetadata: false });
    const page = pdfDoc.addPage([100, 100]);
    const xmpStream = PDFRawStream.of(
      pdfDoc.context.obj({ Type: 'Metadata', Subtype: 'XML' }),
      new TextEncoder().encode(XMP)
    );
    const xmpRef = pdfDoc.context.register(xmpStream);
    page.node.set(PDFName.of('Metadata'), xmpRef);

    expect(removePdfMetadata(pdfDoc)).toBe(true);
    expect(page.node.has(PDFName.of('Metadata'))).toBe(false);

    const output = await pdfDoc.save({ useObjectStreams: false });
    const raw = new TextDecoder('latin1').decode(output);
    expect(raw).not.toContain('Alice XMP Example');
  });
});
