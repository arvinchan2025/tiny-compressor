'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { keyboardNavigation, ariaLabels } from '@/lib/accessibility';
import { modalAnimations, transitions } from '@/lib/micro-interactions';
import { useTranslation } from '@/hooks/useTranslation';
import StandardButton from './StandardButton';
import StandardIcon from './StandardIcon';

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size: 'sm' | 'md' | 'lg' | 'xl';
  showCloseButton: boolean;
  closeOnOverlayClick: boolean;
  closeOnEscape: boolean;
  className: string;
}

export default function AccessibleModal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  className = ''
}: AccessibleModalProps) {
  // D-1: load the real `common/ui` module. The previous `common` maps to the
  // non-existent `translations/{locale}/common.json`, so `t` always returned
  // the raw key and the close button's accessible name was never localized.
  const { t } = useTranslation('common/ui');
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  // 尺寸样式
  const sizeStyles = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  // 处理关闭
  const handleClose = () => {
    onClose();
    // 恢复焦点到之前的元素
    if (previousActiveElement.current) {
      previousActiveElement.current.focus();
    }
  };

  // 处理键盘事件
  const handleKeyDown = (event: React.KeyboardEvent) => {
    keyboardNavigation.handleKeyDown(event, {
      onEscape: () => {
        if (closeOnEscape) {
          handleClose();
        }
      }
    });
  };

  // 处理遮罩点击
  const handleOverlayClick = (event: React.MouseEvent) => {
    if (closeOnOverlayClick && event.target === event.currentTarget) {
      handleClose();
    }
  };

  // D-1: localized close-button label with a hard English fallback. When the
  // `common/ui` module fails to load or `buttons.close` is missing, `t`
  // returns the raw key instead of an empty string, so the nullish fallback
  // alone is not enough — detect the raw key and never surface it as an
  // accessible name.
  const closeButtonLabel = ((): string => {
    const label = t('buttons.close');
    return typeof label === 'string' &&
      label.length > 0 &&
      label !== 'buttons.close'
      ? label
      : 'Close modal';
  })();

  // 焦点管理
  useEffect(() => {
    if (isOpen) {
      // 保存当前焦点元素
      previousActiveElement.current = document.activeElement as HTMLElement;
      
      // 设置焦点到模态框
      if (modalRef.current) {
        keyboardNavigation.focusManagement.focusFirst(modalRef.current);
      }
      
      // 阻止背景滚动
      document.body.style.overflow = 'hidden';
      
      // 添加焦点陷阱
      const handleTabKey = (event: KeyboardEvent) => {
        if (modalRef.current) {
          keyboardNavigation.focusManagement.trapFocus(modalRef.current, event);
        }
      };
      
      document.addEventListener('keydown', handleTabKey);
      
      return () => {
        document.body.style.overflow = 'unset';
        document.removeEventListener('keydown', handleTabKey);
      };
    }
    return undefined;
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={modalAnimations.backdrop.initial}
          animate={modalAnimations.backdrop.animate}
          exit={modalAnimations.backdrop.exit}
          transition={transitions.standard}
          onClick={handleOverlayClick}
        >
          {/* 背景遮罩 */}
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" />
          
          {/* 模态框内容 */}
          <motion.div
            ref={modalRef}
            className={`relative w-full rounded-surface border border-hairline bg-canvas shadow-card-hover dark:border-gray-700 dark:bg-gray-900 ${sizeStyles[size]} ${className}`}
            initial={modalAnimations.content.initial}
            animate={modalAnimations.content.animate}
            exit={modalAnimations.content.exit}
            transition={transitions.standard}
            onKeyDown={handleKeyDown}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            {...ariaLabels.dialog(title, { modal: true })}
          >
            {/* 标题*/}
            <div className="flex items-center justify-between border-b border-hairline p-6 dark:border-gray-800">
              <h2
                id="modal-title"
                className="text-lg font-semibold text-ink dark:text-white"
              >
                {title}
              </h2>
              
              {showCloseButton && (
                <StandardButton
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                  aria-label={closeButtonLabel}
                  className="p-2"
                >
                  <StandardIcon name="close" size="sm" />
                </StandardButton>
              )}
            </div>
            
            {/* 内容区域 */}
            <div className="p-6">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
