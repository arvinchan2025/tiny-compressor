/**
 * ToolsSection - 工具展示区域组件
 *
 * 性能优化版本：
 * - 延迟渲染，等待翻译加载完成
 * - 动画优化，减少渲染复杂度
 * - 按需加载，提升首屏性能
 *
 * 批次 7b：迁移到 DESIGN.md (Kraken) 的卡片、按钮与字号 token；
 * 文案、链接与 Optimize 的不可用占位行为保持不变。
 */

import React from 'react';
import StandardContainer from '@/components/ui/StandardContainer';
import StandardIcon from '@/components/ui/StandardIcon';
import { getLocalizedPath, type Locale } from '@/lib/i18n';
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';

interface Tool {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  /** Legacy emoji, used only when the SVG icon name is unknown. */
  icon: string;
  iconName: string;
  /** Route for interactive cards. Absent => non-interactive placeholder. */
  href?: string;
  features: string[];
  stats: string;
  popular: boolean;
  /** CTA label; defaults to "Get Started" for interactive cards. */
  buttonText?: string;
}

interface ToolsSectionProps {
  locale: Locale;
  translator: ServerTranslator;
}

export default function ToolsSection({ locale, translator }: ToolsSectionProps) {
  const { t } = translator;

  const featureList = (key: string, fallback: string[] = []): string[] => {
    const value = translator.getTranslation(key);
    const features = Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string')
      : [];
    return features.length > 0 ? features : fallback;
  };

  const tools: Tool[] = [
    {
      id: 'images',
      title: t('toolCategories.images.title'),
      subtitle: t('toolCategories.images.subtitle'),
      description: t('toolCategories.images.description'),
      icon: t('toolCategories.images.icon') || '🗜️',
      iconName: 'image',
      href: getLocalizedPath('/compressor/compress-jpeg', locale),
      features: featureList('toolCategories.images.features'),
      stats: t('toolCategories.images.stats') || 'Up to 95% reduction',
      popular: true,
    },
    {
      id: 'conversion',
      title: t('toolCategories.conversion.title') || 'Format Conversion',
      subtitle: t('toolCategories.conversion.subtitle') || 'Transform file types',
      description:
        t('toolCategories.conversion.description') ||
        'Convert between different image formats',
      icon: t('toolCategories.conversion.icon') || '🔄',
      iconName: 'convert',
      href: getLocalizedPath('/converter/convert-png-to-jpg', locale),
      features: featureList('toolCategories.conversion.features'),
      stats: t('toolCategories.conversion.stats'),
      popular: false,
    },
    {
      id: 'pdf',
      title: t('toolCategories.pdf.title') || 'PDF Compression',
      subtitle: t('toolCategories.pdf.subtitle') || 'Reduce documents',
      description:
        t('toolCategories.pdf.description') ||
        'Reduce PDF file sizes with advanced compression',
      icon: t('toolCategories.pdf.icon') || '📄',
      iconName: 'file',
      href: getLocalizedPath('/compressor/compress-pdf', locale),
      features: featureList('toolCategories.pdf.features'),
      stats: t('toolCategories.pdf.stats'),
      popular: false,
    },
    {
      id: 'video',
      title: t('toolCategories.video.title') || 'Video Processing',
      subtitle: t('toolCategories.video.subtitle') || 'Optimize videos',
      description:
        t('toolCategories.video.description') ||
        'Compress video files with FFmpeg technology',
      icon: t('toolCategories.video.icon') || '🎬',
      iconName: 'video',
      href: getLocalizedPath('/compressor/compress-video', locale),
      features: featureList('toolCategories.video.features'),
      stats: t('toolCategories.video.stats'),
      popular: false,
    },
    {
      id: 'resize',
      title: t('toolCategories.resize.title') || 'Image Resizer',
      subtitle:
        t('toolCategories.resize.subtitle') || 'Resize to a max dimension',
      description:
        t('toolCategories.resize.description') ||
        'Resize images to a maximum dimension while preserving aspect ratio. Free, fast, and browser-local.',
      icon: t('toolCategories.resize.icon') || '📐',
      iconName: 'resize',
      href: getLocalizedPath('/compressor/resize', locale),
      features: featureList('toolCategories.resize.features', [
        'Longest-edge resize',
        'Aspect ratio preserved',
        'Browser-local',
      ]),
      stats: t('toolCategories.resize.stats') || 'Preserve aspect ratio',
      popular: false,
    },
    {
      id: 'optimize',
      title: t('toolCategories.optimize.title') || 'Optimize',
      subtitle: t('toolCategories.optimize.subtitle') || 'Coming later',
      description:
        t('toolCategories.optimize.description') ||
        'Optimize is not available yet. It will be added in a future update.',
      icon: t('toolCategories.optimize.icon') || '✨',
      iconName: 'sparkles',
      // Intentionally NO href: Optimize is an unavailable, non-interactive
      // placeholder (D-PLAN-1 / decision D24). It must not link or route
      // anywhere, must not imply a defined behavior or launch date, and must
      // create no Registry entry.
      features: featureList('toolCategories.optimize.features'),
      stats: t('toolCategories.optimize.stats') || 'Unavailable',
      popular: false,
      buttonText: t('toolCategories.optimize.buttonText') || 'Unavailable',
    },
  ];

  return (
    <section className="bg-canvas py-20 dark:bg-gray-950 md:py-24">
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-12 text-center md:mb-16">
          <h2 className="text-display-xl mb-4 text-ink dark:text-white">
            {t('sections.chooseTool.title')}
          </h2>
          <p className="text-body-lg mx-auto max-w-3xl text-ink-secondary dark:text-gray-300">
            {t('sections.chooseTool.subtitle')}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {tools.map((tool) => (
            <div
              key={tool.id}
              data-testid={`tool-card-${tool.id}`}
              className="card-surface flex flex-col p-6 transition-shadow duration-300 hover:shadow-card-hover md:p-8"
            >
              {tool.popular ? (
                <div className="mb-4">
                  <span className="inline-flex rounded-lg bg-brand-soft/15 px-2.5 py-1 text-xs font-semibold text-brand dark:bg-brand/20 dark:text-brand-soft">
                    {t('labels.mostPopular')}
                  </span>
                </div>
              ) : null}

              <div className="mb-5 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-surface border border-hairline bg-canvas-soft text-2xl dark:border-gray-700 dark:bg-gray-800">
                  <StandardIcon
                    name={tool.iconName}
                    size="xl"
                    variant="brand"
                    aria-hidden="true"
                    fallback={tool.icon}
                  />
                </div>
                <div>
                  <h3 className="text-feature-title mb-1 text-ink dark:text-white">
                    {tool.title}
                  </h3>
                  <p className="text-sm font-medium text-ink-mute2 dark:text-gray-400">
                    {tool.subtitle}
                  </p>
                </div>
              </div>

              <p className="text-body-md mb-5 text-ink-secondary dark:text-gray-300">
                {tool.description}
              </p>

              <div className="mb-5 flex flex-wrap gap-2">
                {tool.features.map((feature, featureIndex) => (
                  <span
                    key={featureIndex}
                    className="rounded-lg bg-ink-mute2/10 px-2.5 py-1 text-xs font-medium text-ink-secondary dark:bg-gray-800 dark:text-gray-300"
                  >
                    {feature}
                  </span>
                ))}
              </div>

              <div className="mb-6">
                <div className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-mute2 dark:text-gray-400">
                  Performance
                </div>
                <div className="text-base font-semibold text-ink dark:text-white">
                  {tool.stats}
                </div>
              </div>

              <div className="mt-auto">
                {tool.href ? (
                  <a
                    href={tool.href}
                    className="group/btn btn-brand-outline gap-2"
                  >
                    <span>Get Started</span>
                    <svg
                      aria-hidden="true"
                      focusable="false"
                      className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </a>
                ) : (
                  /* Non-interactive placeholder CTA (Optimize): NOT an
                      <a href>, does not route anywhere, does not imply a
                      defined behavior or launch date. */
                  <div
                    aria-disabled="true"
                    className="inline-flex cursor-not-allowed select-none items-center justify-center rounded-surface border border-hairline bg-canvas-soft px-4 py-[13px] text-base font-medium text-ink-mute dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
                  >
                    {tool.buttonText || 'Unavailable'}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </StandardContainer>
    </section>
  );
}
