'use client';

import { useCallback, useRef, useState } from 'react';

type PdfProcessingModule = typeof import('@/lib/pdf-processing');

export type PdfFile = Awaited<
  ReturnType<PdfProcessingModule['createPdfFile']>
>;

export type PdfMetadataRemovalResult = Awaited<
  ReturnType<PdfProcessingModule['removePdfMetadataFile']>
>;

type PdfMetadataRemoverState =
  | 'empty'
  | 'ready'
  | 'processing'
  | 'result';

let modulePromise: Promise<PdfProcessingModule> | null = null;

async function loadPdfModule(): Promise<PdfProcessingModule> {
  if (!modulePromise) {
    modulePromise = import('@/lib/pdf-processing').catch((error) => {
      modulePromise = null;
      throw error;
    });
  }

  return modulePromise;
}

export function usePdfMetadataRemover() {
  const [state, setState] = useState<PdfMetadataRemoverState>('empty');
  const [file, setFile] = useState<PdfFile | null>(null);
  const [result, setResult] = useState<PdfMetadataRemovalResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const processingRef = useRef(false);

  const handleFileSelect = useCallback(async (selectedFile: File) => {
    if (processingRef.current) {
      return;
    }

    setError(null);
    setResult(null);

    try {
      const pdfModule = await loadPdfModule();
      const validation = pdfModule.validatePdfFile(selectedFile);

      if (!validation.valid) {
        setFile(null);
        setState('empty');
        setError(validation.error || 'Invalid PDF file');
        return;
      }

      const pdfFile = await pdfModule.createPdfFile(selectedFile);
      setFile(pdfFile);
      setState('ready');
    } catch (loadError) {
      setFile(null);
      setState('empty');
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Failed to load the PDF'
      );
    }
  }, []);

  const handleRemove = useCallback(async () => {
    if (file === null || processingRef.current) {
      return;
    }

    processingRef.current = true;
    setError(null);
    setState('processing');

    try {
      const pdfModule = await loadPdfModule();
      const removalResult = await pdfModule.removePdfMetadataFile(file);
      setResult(removalResult);
      setState('result');
    } catch (processError) {
      setError(
        processError instanceof Error
          ? processError.message
          : 'PDF metadata removal failed'
      );
      setState('ready');
    } finally {
      processingRef.current = false;
    }
  }, [file]);

  const handleDownload = useCallback(() => {
    if (result === null) {
      return;
    }

    const url = URL.createObjectURL(result.outputFile.data);
    const link = document.createElement('a');

    link.href = url;
    link.download = result.outputFile.name;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }, [result]);

  const handleReset = useCallback(() => {
    if (processingRef.current) {
      return;
    }

    setFile(null);
    setResult(null);
    setError(null);
    setState('empty');
  }, []);

  return {
    state,
    file,
    result,
    error,
    handleFileSelect,
    handleRemove,
    handleDownload,
    handleReset,
  };
}
