/**
 * ToolsSection - 压缩器/转换器 hub 页的工具选择区域
 *
 * 批次 7g：迁移到 Kraken 的卡片、按钮与字号 token；工具链接、数量、
 * 标签与 Registry 驱动的 Experimental 标记保持不变。
 */

import React from 'react';
import Link from 'next/link';
import StandardContainer from '@/components/ui/StandardContainer';
import StandardIcon from '@/components/ui/StandardIcon';
import { resolveIconName } from '@/components/ui/icon-from-emoji';
import type { NavigationTool, NavigationToolLabels } from './types';

interface ToolsSectionProps {
  title: string;
  subtitle: string;
  tools: NavigationTool[];
  labels: NavigationToolLabels;
}

export default function ToolsSection({
  title,
  subtitle,
  tools,
  labels,
}: ToolsSectionProps) {
  return (
    <section className="border-y border-hairline bg-canvas-soft py-20 dark:border-gray-800 dark:bg-gray-900 md:py-24">
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-12 text-center md:mb-16">
          <h2 className="text-display-xl mb-4 text-ink dark:text-white">
            {title}
          </h2>
          <p className="text-body-lg mx-auto max-w-3xl text-ink-secondary dark:text-gray-300">
            {subtitle}
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => {
            const iconName = resolveIconName(tool.icon);
            return (
              <article
                key={tool.id}
                className="card-surface relative flex h-full flex-col p-6"
              >
                {tool.popular || tool.indexable === false ? (
                  <div className="absolute right-4 top-4 flex max-w-[55%] flex-wrap justify-end gap-2">
                    {tool.popular ? (
                      <span className="rounded-lg bg-brand-soft/15 px-2.5 py-1 text-xs font-semibold text-brand dark:bg-brand/20 dark:text-brand-soft">
                        {labels.popular}
                      </span>
                    ) : null}
                    {tool.indexable === false ? (
                      <span className="rounded-lg bg-ink-mute2/10 px-2.5 py-1 text-xs font-medium text-ink-secondary dark:bg-gray-800 dark:text-gray-300">
                        {labels.experimental}
                      </span>
                    ) : null}
                  </div>
                ) : null}

                <div
                  className={`mb-5 flex items-center gap-3 ${
                    tool.popular || tool.indexable === false ? 'pr-24' : ''
                  }`}
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-surface border border-hairline bg-canvas text-2xl dark:border-gray-700 dark:bg-gray-800">
                    {iconName ? (
                      <StandardIcon
                        name={iconName}
                        size="lg"
                        variant="brand"
                        aria-hidden="true"
                      />
                    ) : (
                      <span>{tool.icon}</span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-ink dark:text-white">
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

                {tool.features.length > 0 ? (
                  <div className="mb-5">
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-mute2 dark:text-gray-400">
                      {labels.keyFeatures}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {tool.features.map((feature, index) => (
                        <span
                          key={index}
                          className="rounded-lg bg-ink-mute2/10 px-2.5 py-1 text-xs font-medium text-ink-secondary dark:bg-gray-800 dark:text-gray-300"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="mb-5">
                  <div className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-mute2 dark:text-gray-400">
                    Performance
                  </div>
                  <div className="text-base font-semibold text-ink dark:text-white">
                    {tool.stats}
                  </div>
                </div>

                <div className="mt-auto">
                  <Link href={tool.href} className="btn-brand-outline w-full">
                    {tool.buttonText || 'Get Started'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </StandardContainer>
    </section>
  );
}
