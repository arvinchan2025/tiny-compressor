/**
 * HeroSection - 主页Hero区域组件
 *
 * LCP优化版本：
 * - 关键内容立即渲染，不等待翻译
 * - 简化背景元素，减少渲染复杂度
 * - 默认文本fallback，翻译完成后渐进更新
 */

// 'use client';

import React from 'react';
import StandardContainer from '@/components/ui/StandardContainer';
import GradientMesh from '@/components/ui/GradientMesh';
import type { ServerTranslator } from '@/lib/i18n/ssr-optimization';
import {getLocalizedPath, type Locale} from "@/lib/i18n";
import DirectCompressEntry from './DirectCompressEntry';

export default function HeroSection({
  locale,
  translator,
}: {
  locale: Locale;
  translator: ServerTranslator;
}) {
  return (
    <section className="relative overflow-hidden bg-canvas dark:bg-gray-950">
      <GradientMesh />

      <StandardContainer variant="content" size="xl" center className="relative z-10">
        <div className="text-center pt-20 pb-16">
          {/* Main Headline - 关键内容优先渲染 */}
          <div className="mb-12">
            <h1 className="text-display-xxl mx-auto mb-6 max-w-4xl text-ink dark:text-white">
              {translator.t('hero.title')}
            </h1>

            <p className="text-body-lg mx-auto max-w-3xl text-ink-secondary dark:text-gray-300">
              {translator.t('hero.subtitle')}
            </p>
          </div>

          {/* Quick Actions - 关键内容优先渲染 */}
          <div className="mb-16 flex flex-wrap justify-center gap-4">
            <a
              href={getLocalizedPath('/compressor', locale)}
              className="btn-pill-primary"
            >
              {translator.t('hero.quickActions.compressFiles')}
            </a>
            <a
              href={getLocalizedPath('/converter', locale)}
              className="btn-pill-secondary"
            >
              {translator.t('hero.quickActions.convertFormats')}
            </a>
          </div>

          {/* Direct Compress Entry - 首屏直接压缩入口 (D3-1) */}
          <DirectCompressEntry
            locale={locale}
            href={getLocalizedPath('/compressor/compress-jpeg', locale)}
            text={{
              title: translator.t('directCompress.title'),
              subtitle: translator.t('directCompress.subtitle'),
              dropzoneTitle: translator.t('directCompress.dropzone.title'),
              dropzoneSubtitle: translator
                .t('directCompress.dropzone.subtitle')
                .replace('{formats}', 'JPG, PNG, WebP, AVIF, GIF, BMP'),
              browse: translator.t('directCompress.dropzone.browse'),
              emptyStateTitle: translator.t('directCompress.emptyState.title'),
              freeLocalTitle: translator.t('directCompress.freeLocal.title'),
              freeLocalDescription: translator.t(
                'directCompress.freeLocal.description'
              ),
            }}
          />

          {/* Stats - 关键内容优先渲染 */}
          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-4 md:grid-cols-4">
            {(() => {
              const heroStats = translator.getRecords('heroStats');
              const stats =
                heroStats.length > 0
                  ? heroStats
                  : [
                      { number: '90%', label: 'Size Reduction' },
                      { number: '16+', label: 'Formats' },
                      { number: '100%', label: 'Free' },
                      { number: '<1s', label: 'Processing' },
                    ];

              return stats.map((stat, index) => (
                <div key={index} className="card-surface p-6 text-center">
                  <div className="mb-2 text-3xl font-light tabular-nums text-ink dark:text-white">
                    {stat['number']}
                  </div>
                  <div className="text-sm text-ink-mute dark:text-gray-400">
                    {stat['label']}
                  </div>
                </div>
              ));
            })()}
          </div>
        </div>
      </StandardContainer>
    </section>
  );
}



