import type { ToolCategory, ToolDefinition } from './types';
import { getCleanPath, type Locale } from '@/lib/i18n';
import { imageTools } from './definitions/image';
import { documentTools } from './definitions/document';
import { videoTools } from './definitions/video';
import { converterTools } from './definitions/converter';

export * from './types';

/** Single source of truth for existing tool routes. */
export const toolRegistry: ToolDefinition[] = [
  ...imageTools,
  ...documentTools,
  ...videoTools,
  ...converterTools,
];

export function getToolById(id: string): ToolDefinition | undefined {
  return toolRegistry.find((tool) => tool.id === id);
}

export function getToolByPath(path: string): ToolDefinition | undefined {
  const pathname = path.split(/[?#]/, 1)[0]?.replace(/\/$/, '') || '/';
  const cleanPath = getCleanPath(pathname);
  return toolRegistry.find((tool) => tool.path === cleanPath);
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return toolRegistry.filter((tool) => tool.category === category);
}

/** Only explicitly approved, active routes should be exposed to SEO consumers. */
export function getIndexableTools(): ToolDefinition[] {
  return toolRegistry.filter(
    (tool) => tool.status === 'active' && tool.indexable && tool.verification === 'route-verified',
  );
}

/** Locale-aware indexability: a tool can be indexable only in some locales. */
export function isToolIndexableForLocale(
  tool: ToolDefinition,
  locale: Locale,
): boolean {
  return (
    tool.status === 'active' &&
    tool.indexable &&
    tool.verification === 'route-verified' &&
    (tool.indexableLocales === undefined ||
      tool.indexableLocales.includes(locale))
  );
}

export interface ToolCounts {
  indexable: number;
  experimental: number;
  total: number;
}

/**
 * Counts shown on the homepage and /tools. `experimental` mirrors the badge
 * rule in getToolMenu: any registry route that is not indexable for the
 * current locale is presented as experimental.
 */
export function getToolCounts(locale: Locale): ToolCounts {
  const indexable = toolRegistry.filter((tool) =>
    isToolIndexableForLocale(tool, locale)
  ).length;
  return {
    indexable,
    experimental: toolRegistry.length - indexable,
    total: toolRegistry.length,
  };
}

export function validateToolRegistry(): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const paths = new Set<string>();

  for (const tool of toolRegistry) {
    if (ids.has(tool.id)) errors.push(`Duplicate tool id: ${tool.id}`);
    if (paths.has(tool.path)) errors.push(`Duplicate tool path: ${tool.path}`);
    ids.add(tool.id);
    paths.add(tool.path);
    if (!tool.path.startsWith('/')) errors.push(`Tool path must start with '/': ${tool.id}`);
    if (!tool.locales.length) errors.push(`Tool has no locales: ${tool.id}`);
    if (tool.indexable && tool.verification !== 'route-verified') {
      errors.push(`Indexable tool is not route-verified: ${tool.id}`);
    }
  }

  return errors;
}

export interface SitemapPage {
  path: string;
  priority: number;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  isStatic: boolean;
  /** When set, only these locales are eligible for the sitemap. */
  locales?: Locale[];
}

const FUNCTIONAL_HOME_PAGES: { path: string; priority: number; changefreq: SitemapPage['changefreq'] }[] = [
  { path: '/tools', priority: 0.95, changefreq: 'weekly' },
  { path: '/compressor', priority: 0.9, changefreq: 'weekly' },
  { path: '/converter', priority: 0.9, changefreq: 'weekly' },
];

const STATIC_PAGES: { path: string; priority: number; changefreq: SitemapPage['changefreq'] }[] = [
  { path: '/', priority: 1.0, changefreq: 'daily' },
];

/**
 * Full list of pages eligible for the sitemap (single source of truth).
 * Includes static pages, functional home pages, and only indexable
 * route-verified tools. Pages marked noindex by the registry are excluded.
 */
export function getSitemapPages(): SitemapPage[] {
  const staticPages: SitemapPage[] = STATIC_PAGES.map((p) => ({
    ...p,
    isStatic: true,
  }));
  const functionalPages: SitemapPage[] = FUNCTIONAL_HOME_PAGES.map((p) => ({
    ...p,
    isStatic: true,
  }));
  const toolPages: SitemapPage[] = getIndexableTools().map((tool) => ({
    path: tool.path,
    priority: 0.9,
    changefreq: 'weekly',
    isStatic: false,
    ...(tool.indexableLocales !== undefined
      ? { locales: tool.indexableLocales }
      : {}),
  }));
  return [...staticPages, ...functionalPages, ...toolPages];
}
