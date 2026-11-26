/**
 * ModernCompressorPage - 现代化压缩器页面组件
 *
 * 这是一个完整的、现代化的压缩器页面组件
 * 支持所有图像格式的压缩，具有统一的现代化设计
 * 使用增强的翻译系统，支持懒加载和多语言
 */

// 'use client';

import React from 'react';
import {CompressionOptions, CompressionResult, ImageFile} from '@/lib/image-processing/types';
import {CompressorOperationSection} from "components/operations";
import ModernPageLayout, {getPageStaticProps} from "@/components/layout/ModernPageLayout";

// 懒加载压缩管理器组件 - LCP优化版本
const category = 'compressors'
export async function getCompressorStaticProps({params, format}: any) {
  const pathname = `/compressor/compress-${format}`
  const i18nPath = `${category}/${format}`
  return await getPageStaticProps({
    params,
    category,
    format,
    pathname,
    i18nPath
  })
}

/**
 * Static props for the standalone Resize tool page.
 *
 * Unlike the per-format compressors, the Resize tool uses its own i18n module
 * (`resize`) and its own route (`/compressor/resize`), so it cannot reuse the
 * compress-specific `getCompressorStaticProps` (which builds
 * `compressors/{format}` / `/compressor/compress-{format}`).
 */
export async function getResizeStaticProps({params}: any) {
  const pathname = `/compressor/resize`
  const i18nPath = `resize`
  return await getPageStaticProps({
    params,
    category,
    format: 'resize',
    pathname,
    i18nPath
  })
}

interface ModernCompressorPageProps {
  locale: string;
  format: string;
  imageFiles: ImageFile[];
  onFilesSelected: (files: ImageFile[]) => void;
  onRemoveFile: (fileId: string) => void;
  onCompress: () => void;
  isCompressing: boolean;
  compressionProgress: number;
  compressionStatus: 'idle' | 'processing' | 'completed' | 'error';
  compressionResults: CompressionResult[];
  onDownloadResult: (result: CompressionResult) => void;
  onDownloadAll?: () => void;
  onSettingsChange?: (settings: Partial<CompressionOptions>) => void;
  onReset?: () => void;
  compressionSettings?: CompressionOptions;
  maxFiles: number;
}

export default async function ModernCompressorLayout(props: any) {
  const i18nPath = `${category}/${props.format}`
  return (
    <ModernPageLayout
      category={category}
      operation={CompressorOperationSection}
      i18nPath={i18nPath}
      pathname={`/compressor/compress-${props.format}`}
      {...props}
    />
  );
}