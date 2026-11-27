/**
 * HeroSection - 压缩器/转换器 hub 页 Hero 区域
 *
 * 批次 7g：迁移到 Kraken 的白色画布、display 字号与统计卡片；
 * 标题、副标题与统计文案仍由页面翻译数据提供。
 */

import React from 'react';
import StandardContainer from '@/components/ui/StandardContainer';
import type { NavigationStat } from './types';

interface HeroSectionProps {
  title: string;
  subtitle: string;
  heroStats: NavigationStat[];
}

export default function HeroSection({
  title,
  subtitle,
  heroStats,
}: HeroSectionProps) {
  return (
    <section className="bg-canvas dark:bg-gray-950">
      <StandardContainer variant="content" size="xl" center>
        <div className="pb-16 pt-20 text-center">
          <h1 className="text-display-xxl mx-auto mb-6 max-w-4xl text-ink dark:text-white">
            {title}
          </h1>
          <p className="text-body-lg mx-auto max-w-3xl text-ink-secondary dark:text-gray-300">
            {subtitle}
          </p>

          {heroStats.length > 0 ? (
            <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-4 md:grid-cols-4">
              {heroStats.map((stat, index) => (
                <div key={index} className="card-surface p-6 text-center">
                  <div className="mb-2 text-2xl font-bold tabular-nums text-ink dark:text-white">
                    {stat.number}
                  </div>
                  <div className="text-sm text-ink-mute2 dark:text-gray-400">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </StandardContainer>
    </section>
  );
}
