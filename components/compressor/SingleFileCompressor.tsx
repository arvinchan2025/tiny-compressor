'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
// Removed framer-motion for performance optimization
import { Download, Check } from 'lucide-react';
import { Locale } from '@/lib/i18n';
import { useTranslation } from '@/hooks/useTranslation';
import { ImageFile, CompressionOptions, CompressionResult } from '@/lib/image-processing/types';
import { compressImage as compressImageLib } from '@/lib/image-processing';
// Removed stateVariants import as framer-motion was removed
import { Analytics } from '@/lib/analytics';
import UploadArea from '@/components/shared/UploadArea';
import FileInfoCard from '@/components/shared/FileInfoCard';
import ProgressIndicator from '@/components/shared/ProgressIndicator';
import ResultStats from '@/components/shared/ResultStats';
import ActionButtons from '@/components/shared/ActionButtons';

interface SingleFileCompressorProps {
  locale: Locale;
  format: string;
  initialFile?: ImageFile; // 可选的初始文件
  onComplete?: (result: CompressionResult) => void;
  onReset?: () => void;
}

type OperationState = 'empty' | 'config' | 'processing' | 'result';

export default function SingleFileCompressor({
  locale,
  format,
  initialFile,
  onComplete,
  onReset
}: SingleFileCompressorProps) {
  const { t, isLoading } = useTranslation(`compressors/${format}` as any, locale);
  
  
  const [state, setState] = useState<OperationState>(initialFile ? 'config' : 'empty');
  const [file, setFile] = useState<ImageFile | null>(initialFile || null);
  const [isAdvancedMode, setIsAdvancedMode] = useState(false);
  const [settings, setSettings] = useState<CompressionOptions>({
    quality: 80,
    keepMetadata: false,
    format: format as any
  });
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 持有当前预览 Object URL，仅用于组件卸载时回收，避免每次渲染都触发清理
  const previewUrlRef = useRef<string | null>(null);
  // 持有当前压缩进度定时器 id，供 finally 与卸载清理共用
  const progressIntervalRef = useRef<number | null>(null);
  // 标记组件是否仍挂载，用于异步压缩完成后跳过对已卸载组件的 UI 更新
  const isMountedRef = useRef(true);

  // 组件卸载时回收当前预览 Object URL，防止内存泄漏
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (progressIntervalRef.current !== null) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  // 文件选择处理
  const handleFileSelect = useCallback(async (selectedFile: File) => {
    let imageFile: ImageFile | null = null;
    try {
      // 创建 ImageFile 对象
      imageFile = {
        id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: selectedFile.name,
        size: selectedFile.size,
        type: selectedFile.type,
        lastModified: selectedFile.lastModified,
        data: selectedFile,
        preview: URL.createObjectURL(selectedFile)
      };
      
      
      // 获取图片尺寸
      const img = new Image();
      img.src = imageFile.preview!;
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error(t('operation.error.unknownError')));
        }, 8000);
        img.onload = () => {
          clearTimeout(timeout);
          imageFile!.metadata = {
            width: img.width,
            height: img.height,
            colorSpace: '',
            hasTransparency: false,
            colorDepth: 24,
            format: selectedFile.type,
            fileSize: selectedFile.size,
            colorMode: 'rgb'
          };
          resolve();
        };
        img.onerror = () => {
          clearTimeout(timeout);
          reject(new Error(t('operation.error.unknownError')));
        };
      });
      
      
      // 新文件替换旧文件前，回收旧文件的预览 Object URL
      if (file?.preview) {
        URL.revokeObjectURL(file.preview);
      }
      previewUrlRef.current = imageFile.preview ?? null;
      setFile(imageFile);
      setState('config');
      setError(null);
      
      // 跟踪文件上传
      Analytics.ui.upload(format);
    } catch (err) {
      // 解码失败或超时：回收本次创建的预览 URL，避免泄漏
      if (imageFile?.preview) {
        URL.revokeObjectURL(imageFile.preview);
      }
      setError(err instanceof Error ? err.message : t('operation.error.unknownError'));
      // 若此前已有文件，则留在 config 态；若为首次上传失败（file 为空），
      // 回到 empty 态，保证上传区域仍可用，避免 UI 挂起在无内容状态。
      setState(file ? 'config' : 'empty');
    }
  }, [file, t, format]);

  // 压缩处理
  const handleCompress = useCallback(async () => {
    if (!file) return;
    
    // 确保 file.size 有效
    if (!file.size || file.size === 0) {
      setError(t('operation.error.unknownError'));
      return;
    }
    
    // 跟踪压缩开始
    Analytics.compression.start(format);
    
    setState('processing');
    setProgress(0);
    
    // 模拟进度更新（定时器 id 存入 ref，供 finally 与卸载清理共用）
    progressIntervalRef.current = window.setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          // 内部 90% 封顶：仅当 ref 仍指向本定时器时清理并重置，避免重复清理
          if (progressIntervalRef.current !== null) {
            clearInterval(progressIntervalRef.current);
            progressIntervalRef.current = null;
          }
          return 90;
        }
        return prev + 10;
      });
    }, 200);
    
    try {
      // 复用已持有的 file（含 data/preview/metadata），避免重复创建 Object URL
      const libResult: CompressionResult = await compressImageLib(file, {
        ...settings,
        format: format as any
      } as any);
      
      // 组件已卸载则不再更新 UI（压缩结果已产生，但不上屏）
      if (!isMountedRef.current) return;
      
      setProgress(100);
      
      // 确保使用正确的原始大小和压缩后大小
      // file.size 应该是原始文件大小
      // libResult.compressedSize 应该是压缩后的文件大小
      const originalSize = file.size || libResult.originalSize || 0;
      const compressedSize = libResult.compressedSize || 0;
      
      // 验证：压缩后的文件应该小于或等于原始文件（某些情况下可能相同）
      if (compressedSize > originalSize * 1.1) {
        console.warn('Compressed size is larger than original size. This may indicate a compression issue.');
      }
      
      const result: CompressionResult = {
        id: file.id,
        originalFile: {
          name: file.name,
          size: file.size,
          type: file.type
        },
        compressedFile: {
          name: libResult.compressedFile.name,
          size: libResult.compressedFile.size,
          type: libResult.compressedFile.type,
          data: libResult.compressedFile.data
        },
        originalSize,
        compressedSize,
        compressionRatio: libResult.compressionRatio,
        processingTime: libResult.processingTime,
        settings: { ...settings, format: format as any } as CompressionOptions
      };
      
      setResult(result);
      setState('result');
      
      // 跟踪压缩完成
      Analytics.compression.complete(format, libResult.compressionRatio);
      
      onComplete?.(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : t('operation.error.compressionFailed');
      // 组件已卸载则不再更新 UI（错误信息已计算，但不上屏）
      if (!isMountedRef.current) return;
      setError(errorMessage);
      
      // 跟踪压缩错误
      Analytics.compression.error(format, errorMessage);
      
      setState('config');
    } finally {
      // 无论成功/失败/卸载都清理进度定时器；重置 ref 防止重复清理
      if (progressIntervalRef.current !== null) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
    }
  }, [file, format, settings, onComplete, t]);

  // 下载处理
  const handleDownload = useCallback(() => {
    if (!result) return;
    
    // 跟踪下载开始
    Analytics.download.start(format);
    
    try {
      const link = document.createElement('a');
      
      const blob = result.compressedFile.data;
      const fileName = result.compressedFile.name || `compressed_${result.originalFile.name}`;
      
      // 验证 blob 是否有效
      if (!blob || !(blob instanceof Blob)) {
        throw new Error('Compressed file data is not a valid Blob or File');
      }
      
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
      
      // 跟踪下载完成
      Analytics.download.complete(format, result.compressedSize);
    } catch (error) {
      console.error('Download failed:', error);
      setError(error instanceof Error ? error.message : 'Download failed');
    }
  }, [result, format]);

  // 重置处理
  const handleReset = useCallback(() => {
    if (file?.preview) {
      URL.revokeObjectURL(file.preview);
    }
    previewUrlRef.current = null;
    setFile(null);
    setResult(null);
    setError(null);
    setProgress(0);
    setState('empty');
    onReset?.();
  }, [file, onReset]);

  const formatFileSize = (bytes: number | undefined): string => {
    // 处理 undefined、null、NaN 或无效�?
    if (bytes === undefined || bytes === null || isNaN(bytes) || bytes < 0) {
      return '0 KB';
    }
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="relative">

      <div>
        {/* 状�?: 上传区域 */}
        {state === 'empty' && (
          <div
            className="card-glass p-8"
            data-state="empty"
          >
            <UploadArea
              title={t('operation.upload.title', {format: format.toUpperCase()})}
              subtitle={t('operation.upload.subtitle', {format: format.toUpperCase()})}
              buttonText={t('operation.upload.selectFiles', {format: format.toUpperCase()})}
              acceptTypes={`image/${format}`}
              onFileSelect={handleFileSelect}
              accentColor="blue"
            />
          </div>
        )}

        {/* 状�?: 配置区域 */}
        {state === 'config' && file && (
          <div
            className="card-glass p-6 sm:p-8"
          >
            <div className="space-y-6">
              {/* 模式切换�?*/}
              {/* 高级设置开关 */}

            {/* 文件信息 */}
            <FileInfoCard
              fileName={file.name}
              fileSize={file.size}
              fileType="image"
              metadata={{
                ...(file.metadata?.width && file.metadata?.height ? { dimensions: { width: file.metadata.width, height: file.metadata.height } } : {}),
                format: format.toUpperCase()
              }}
              onRemove={handleReset}
              accentColor="blue"
            />

            {/* Advanced 模式：显示压缩设�?*/}
            {isAdvancedMode && (
              <div className="p-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 space-y-4">
                <h4 className="text-lg font-semibold text-text-primary mb-4">
                  {t('operation.settings.advancedTitle')}
                </h4>
                
                {/* 质量滑块（PNG 为无损，无质量滑杆） */}
                {format !== 'png' && (
                  <div>
                    <label className="text-sm text-text-secondary block mb-2">
                      {t('operation.settings.quality')}: {settings.quality}%
                    </label>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      step="5"
                      value={settings.quality}
                      onChange={(e) => setSettings({ ...settings, quality: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <div className="flex justify-between text-xs text-text-secondary mt-1">
                      <span>{t('operation.settings.qualityLow')}</span>
                      <span>{t('operation.settings.qualityHigh')}</span>
                    </div>
                  </div>
                )}

                {/* 最大边长选项 */}
                <div>
                  <label className="text-sm text-text-secondary block mb-2">
                    {t('operation.settings.maxDimension') || 'Max dimension'}
                  </label>
                  <select
                    value={settings.maxDimension ?? 0}
                    onChange={(e) => {
                      const numeric = parseInt(e.target.value) || 0;
                      setSettings({
                        ...settings,
                        ...(numeric > 0 ? { maxDimension: numeric } : {})
                      });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-gray-850 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={0}>{t('operation.settings.maxDimensionOriginal') || 'Original (no limit)'}</option>
                    <option value={4096}>4096 px</option>
                    <option value={2048}>2048 px</option>
                    <option value={1280}>1280 px</option>
                  </select>
                </div>

                {/* 元数据选项 */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <div>
                    <label className="text-sm font-medium text-text-primary cursor-pointer">
                      {t('operation.settings.keepMetadata')}
                    </label>
                    <p className="text-xs text-text-secondary mt-0.5">
                      {t('operation.settings.metadataDesc')}
                    </p>
                  </div>
                  <button
                    onClick={() => setSettings({ ...settings, keepMetadata: !settings.keepMetadata })}
                    className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                      settings.keepMetadata ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-200 ${
                      settings.keepMetadata ? 'translate-x-6' : 'translate-x-0.5'
                    }`}></div>
                  </button>
                </div>
              </div>
            )}

            {/* 高级设置开关 */}
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <span className="text-sm font-medium text-text-primary">
                  {t('operation.settings.advanced') || 'Advanced'}
                </span>
              </div>
              <button
                onClick={() => setIsAdvancedMode(!isAdvancedMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                  isAdvancedMode ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
                role="switch"
                aria-checked={isAdvancedMode}
                aria-label="Toggle advanced settings"
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                    isAdvancedMode ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {/* 操作按钮 */}
            <ActionButtons
              buttons={[
                {
                  label: t('operation.actions.compress'),
                  onClick: handleCompress,
                  variant: 'primary'
                },
                {
                  label: t('operation.actions.cancel'),
                  onClick: handleReset,
                  variant: 'secondary'
                }
              ]}
            />
            </div>
          </div>
        )}

        {/* 状�?: 处理�?*/}
        {state === 'processing' && (
          <div
            className="card-glass p-6 sm:p-8"
          >
            <ProgressIndicator
              progress={progress}
              title={t('operation.status.processing', { progress: progress })}
              subtitle={t('operation.progress.compressing', { format: format.toUpperCase() })}
              accentColor="blue"
            />
          </div>
        )}

        {/* 状�?: 结果展示 */}
        {state === 'result' && result && file && (
          <div
            className="card-glass p-6 sm:p-8"
          >
            <div className="space-y-6">
            
            {/* 成功消息 */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-500/10 dark:to-emerald-500/10 border border-green-200 dark:border-green-500/20 rounded-lg p-6 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500 rounded-full mb-4">
                <Check className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-green-800 dark:text-green-300 mb-2">
                {t('operation.results.title')}
              </h3>
              <p className="text-green-700 dark:text-green-400">
                {t('operation.results.subtitle')}
              </p>
            </div>

            {/* 文件信息 */}
            <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-semibold text-text-secondary mb-3">
                {t('operation.files.title')}
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-text-secondary">{t('operation.files.name')}:</span>
                  <span className="ml-2 text-text-primary font-medium truncate inline-block max-w-[200px]">{file.name}</span>
                </div>
                {file.metadata?.width && file.metadata?.height && (
                  <div>
                    <span className="text-text-secondary">{t('operation.files.dimensions')}:</span>
                    <span className="ml-2 text-text-primary font-medium">
                      {file.metadata.width} × {file.metadata.height}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-text-secondary">{t('operation.results.format')}:</span>
                  <span className="ml-2 text-text-primary font-medium uppercase">
                    {format}
                  </span>
                </div>
                {format !== 'png' && (
                  <div>
                    <span className="text-text-secondary">{t('operation.settings.quality')}:</span>
                    <span className="ml-2 text-text-primary font-medium">
                      {settings.quality}%
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* 大小对比可视�?*/}
            <div className="p-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
              <h4 className="text-lg font-semibold text-text-primary mb-4">
                {t('operation.results.sizeComparison')}
              </h4>
              
              {/* 可视化进度条 */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-text-secondary">{t('operation.results.original')}</span>
                    <span className="font-semibold text-text-primary">
                      {formatFileSize(result.originalFile.size)}
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gray-500 dark:bg-gray-400 rounded-full w-full" />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-text-secondary">{t('operation.results.compressed')}</span>
                    <span className="font-semibold text-green-600 dark:text-green-400">
                      {formatFileSize(result.compressedSize)}
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                      style={{ 
                        width: `${((result.compressedSize || 0) / (result.originalFile.size || 1)) * 100}%` 
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* 节省空间高亮 */}
              <div 
                className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-500/10 dark:to-emerald-500/10 border border-green-200 dark:border-green-500/20 rounded-lg text-center"
              >
                <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
                  -{Math.abs(result.compressionRatio || 0)}%
                </div>
                <div className="text-sm text-green-700 dark:text-green-300">
                  {t('operation.results.saved')} {formatFileSize((result.originalFile.size || 0) - (result.compressedSize || 0))}
                </div>
              </div>
            </div>

            {/* 详细统计 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
                <div className="text-lg font-bold text-text-primary mb-1">
                  {formatFileSize(result.originalFile.size)}
                </div>
                <div className="text-xs text-text-secondary">{t('operation.results.original')} {t('operation.files.sizeInfo')}</div>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
                <div className="text-lg font-bold text-green-600 dark:text-green-400 mb-1">
                  {formatFileSize(result.compressedSize)}
                </div>
                <div className="text-xs text-text-secondary">{t('operation.results.compressed')} {t('operation.files.sizeInfo')}</div>
              </div>
              {format !== 'png' && (
                <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
                  <div className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-1">
                    {settings.quality}%
                  </div>
                  <div className="text-xs text-text-secondary">{t('operation.stats.qualityUsed')}</div>
                </div>
              )}
              <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
                <div className="text-lg font-bold text-purple-600 dark:text-purple-400 mb-1">
                  {(result.processingTime / 1000).toFixed(1)}s
                </div>
                <div className="text-xs text-text-secondary">{t('operation.stats.processingTime')}</div>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleDownload}
                className="flex-1 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-700 dark:to-indigo-700 text-white rounded-lg font-semibold text-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                {t('operation.results.download')}
              </button>
              <button
                onClick={handleReset}
                className="py-4 px-6 border-2 border-border-default rounded-lg font-semibold text-text-primary hover:bg-gray-50 dark:hover:bg-gray-850 transition-all"
              >
                {t('operation.results.compressMore')}
              </button>
            </div>
            </div>
          </div>
        )}
      </div>

      {/* 错误提示 */}
      {error && (
        <div
          className="mt-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg p-4"
        >
          <p className="text-red-800 dark:text-red-300 font-medium">Error</p>
          <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}




