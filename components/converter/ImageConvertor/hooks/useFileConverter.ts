import {
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';

import {
  ImageFile,
  type ConversionResult,
} from '@/lib/image-processing/types';
import { convertImage } from '@/lib/image-processing';

interface UseSingleFileConverterOptions {
  sourceFormat: string;
  targetFormat: string;
  initialFile?: ImageFile;
  onComplete?: (result: ConversionResult) => void;
  onReset?: () => void;
}

type OperationState =
  | 'empty'
  | 'preview'
  | 'converting'
  | 'result';

function loadImageMetadata(
  url: string,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      resolve({
        width: image.width,
        height: image.height,
      });
    };

    image.onerror = () => {
      reject(new Error('Failed to load image.'));
    };

    image.src = url;
  });
}

export function useFileConverter({
                                   sourceFormat,
                                   targetFormat,
                                   initialFile,
                                   onComplete,
                                   onReset,
                                 }: any) {
  // -----------------------------------------------
  // State
  // -----------------------------------------------

  const [state, setState] = useState<OperationState>(
    initialFile ? 'preview' : 'empty',
  );

  const [file, setFile] = useState<ImageFile | null>(
    initialFile || null,
  );

  const [isAdvancedMode, setIsAdvancedMode] = useState(false);

  const [progress, setProgress] = useState(0);

  const [result, setResult] = useState<ConversionResult | null>(null);

  const [error, setError] = useState<string | null>(null);

  const [quality, setQuality] = useState(90);

  // -----------------------------------------------
  // Refs
  // -----------------------------------------------

  const previewUrlRef = useRef<string | null>(null);

  const isConvertingRef = useRef(false);

  const selectionIdRef = useRef(0);

  const mountedRef = useRef(false);

  // -----------------------------------------------
  // Object URL
  // -----------------------------------------------

  const releasePreviewUrl = useCallback(() => {
    if (!previewUrlRef.current) return;

    URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = null;
  }, []);

  // -----------------------------------------------
  // Lifecycle
  // -----------------------------------------------

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      selectionIdRef.current += 1;
      releasePreviewUrl();
    };
  }, [releasePreviewUrl]);

  // -----------------------------------------------
  // Initial file synchronization
  // -----------------------------------------------

  useEffect(() => {
    if (isConvertingRef.current) return;

    selectionIdRef.current += 1;

    releasePreviewUrl();

    setFile(initialFile || null);
    setState(initialFile ? 'preview' : 'empty');

    setProgress(0);
    setResult(null);
    setError(null);
  }, [initialFile, releasePreviewUrl]);

  // -----------------------------------------------
  // File selection
  // -----------------------------------------------

  const handleFileSelect = useCallback(
    async (selectedFile: File) => {
      if (isConvertingRef.current) return;

      const selectionId = ++selectionIdRef.current;

      setError(null);
      setResult(null);
      setProgress(0);

      const previewUrl = URL.createObjectURL(selectedFile);

      try {
        const metadata = await loadImageMetadata(previewUrl);

        if (
          !mountedRef.current ||
          selectionId !== selectionIdRef.current
        ) {
          URL.revokeObjectURL(previewUrl);
          return;
        }

        const imageFile: ImageFile = {
          id: `file_${Date.now()}_${Math.random()
            .toString(36)
            .slice(2, 11)}`,
          name: selectedFile.name,
          size: selectedFile.size,
          type: selectedFile.type,
          lastModified: selectedFile.lastModified,
          data: selectedFile,
          preview: previewUrl,
          metadata: {
            width: metadata.width,
            height: metadata.height,
            colorSpace: '',
            hasTransparency: false,
            colorDepth: 24,
            format: selectedFile.type,
            fileSize: selectedFile.size,
            colorMode: 'rgb',
          },
        };

        releasePreviewUrl();

        previewUrlRef.current = previewUrl;

        setFile(imageFile);
        setState('preview');
      } catch (err) {
        URL.revokeObjectURL(previewUrl);

        if (
          !mountedRef.current ||
          selectionId !== selectionIdRef.current
        ) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load image',
        );
      }
    },
    [releasePreviewUrl],
  );

  // -----------------------------------------------
  // Conversion
  // -----------------------------------------------

  const handleConvert = useCallback(async () => {
    if (!file || isConvertingRef.current) return;

    isConvertingRef.current = true;

    setState('converting');
    setProgress(0);
    setError(null);
    setResult(null);

    try {
      const libFile = {
        id: file.id,
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.data.lastModified,
        data: file.data,
        ...(file.preview ? { preview: file.preview } : {}),
      };

      const convertedResult = await convertImage(
        libFile,
        sourceFormat,
        targetFormat,
        { quality },
      );

      if (!mountedRef.current) return;

      setResult(convertedResult);
      setState('result');

      onComplete?.(convertedResult);
    } catch (err) {
      if (!mountedRef.current) return;

      setError(
        err instanceof Error
          ? err.message
          : 'Conversion failed',
      );

      setState('preview');
    } finally {
      isConvertingRef.current = false;
    }
  }, [
    file,
    sourceFormat,
    targetFormat,
    quality,
    onComplete,
  ]);

  // -----------------------------------------------
  // Download
  // -----------------------------------------------

  const handleDownload = useCallback(() => {
    if (!result) return;

    const objectUrl = URL.createObjectURL(
      result.convertedFile.data,
    );

    try {
      const link = document.createElement('a');

      link.href = objectUrl;
      link.download = result.convertedFile.name;

      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1000);
    }
  }, [result]);

  // -----------------------------------------------
  // Reset
  // -----------------------------------------------

  const handleReset = useCallback(() => {
    if (isConvertingRef.current) return;

    selectionIdRef.current += 1;

    releasePreviewUrl();

    setFile(null);
    setResult(null);
    setError(null);
    setProgress(0);
    setState('empty');

    onReset?.();
  }, [onReset, releasePreviewUrl]);

  // -----------------------------------------------
  // Settings
  // -----------------------------------------------

  const toggleAdvancedMode = useCallback(() => {
    setIsAdvancedMode((previous) => !previous);
  }, []);

  const updateQuality = useCallback((value: number) => {
    setQuality(value);
  }, []);

  return {
    // State
    state,
    file,
    isAdvancedMode,
    progress,
    result,
    error,
    quality,

    // Actions
    handleFileSelect,
    handleConvert,
    handleDownload,
    handleReset,
    toggleAdvancedMode,
    updateQuality,
  };
}
