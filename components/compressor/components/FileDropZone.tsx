/**
 * 文件拖拽上传区域组件
 */

'use client';

import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { ImageFile } from '@/lib/image-processing/types';
import { Locale } from '@/lib/i18n';
import { useTranslation } from '@/hooks/useTranslation';

interface FileDropZoneProps {
  onFileSelect: (file: ImageFile) => void;
  locale?: Locale;
  format?: string;
  resetKey?: number; // 用于重置文件输入
}

export default function FileDropZone({ onFileSelect, locale = 'en', format = 'png', resetKey = 0 }: FileDropZoneProps) {
  const { t } = useTranslation(`compressors/${format}` as any, locale as any);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileSelect = useCallback((file: File) => {
    const imageFile: ImageFile = {
      id: `file_${Date.now()}`,
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      data: file,
      preview: URL.createObjectURL(file)
    };
    
    onFileSelect(imageFile);
  }, [onFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      handleFileSelect(imageFile);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  return (
    <motion.div
      className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
        isDragOver
          ? 'border-blue-400 dark:border-blue-500 bg-blue-50 dark:bg-blue-900/30'
          : 'border-slate-300 dark:border-gray-600 bg-slate-50 dark:bg-gray-800 hover:border-slate-400 dark:hover:border-gray-500 hover:bg-slate-100 dark:hover:bg-gray-700'
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        animate={{ 
          rotate: isDragOver ? 360 : 0,
          scale: isDragOver ? 1.1 : 1
        }}
        transition={{ duration: 0.3 }}
        className="w-16 h-16 mx-auto mb-4"
      >
        <div className="w-full h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
          <span className="text-white text-2xl">📁</span>
        </div>
      </motion.div>

      <h3 className="text-lg font-semibold text-slate-800 dark:text-gray-200 mb-2 transition-colors">
        {t('operation.upload.title', { format: format.toUpperCase() })}
      </h3>
      
      <p className="text-slate-600 dark:text-gray-400 mb-4 transition-colors">
        {t('operation.upload.subtitle', { format: format.toUpperCase(), maxFiles: 10 })}
      </p>

      <input
        key={resetKey}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
        onChange={handleFileInputChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />

      <div className="flex justify-center space-x-4 text-xs text-slate-500 dark:text-gray-400 transition-colors">
        <span>PNG</span>
        <span>•</span>
        <span>JPEG</span>
        <span>•</span>
        <span>WebP</span>
        <span>•</span>
        <span>GIF</span>
      </div>
    </motion.div>
  );
}