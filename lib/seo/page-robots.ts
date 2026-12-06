import { getToolByPath } from '@/config/tools';
import type { Locale } from '@/lib/i18n';

export interface PageRobots {
  index: boolean;
  follow: boolean;
}

/**
 * Derive page-level robots directives from the tool registry.
 *
 * Registry entries marked `indexable: false` (GIF, BMP, HEIC, AVIF-target
 * converters) must be noindex even though their routes exist. Returning
 * `undefined` for indexable or unknown paths keeps the locale layout's
 * default indexing policy untouched.
 *
 * Localized paths and trailing slashes/queries are handled by
 * `getToolByPath` (via `getCleanPath`), so this works for `/zh/...` too.
 */
export function getPageRobots(
  pathname: string | undefined,
  locale: Locale = 'en'
): PageRobots | undefined {
  if (pathname === undefined || pathname === '') {
    return undefined;
  }

  const tool = getToolByPath(pathname);

  if (!tool) {
    return undefined;
  }

  if (!tool.indexable) {
    return { index: false, follow: true };
  }

  if (
    tool.indexableLocales !== undefined &&
    !tool.indexableLocales.includes(locale)
  ) {
    return { index: false, follow: true };
  }

  return undefined;
}
