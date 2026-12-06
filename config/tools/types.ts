import type { Locale } from '@/lib/i18n';

export type ToolCategory = 'image' | 'pdf' | 'video' | 'converter';
export type ToolOperation = 'compression' | 'conversion' | 'resize' | 'metadata';
export type ToolVerification = 'route-verified' | 'needs-review';

/**
 * A route-level registry entry. `indexable` is an explicit SEO decision;
 * it must not be inferred from the existence of a route alone.
 */
export interface ToolDefinition {
  id: string;
  category: ToolCategory;
  slug: string;
  path: `/${string}`;
  operations: ToolOperation[];
  sourceFormats: string[];
  targetFormats?: string[];
  status: 'active' | 'inactive';
  indexable: boolean;
  verification: ToolVerification;
  /** Translation module used by the existing page metadata/content loader. */
  translationModule: string;
  /** Locales currently configured by the site's shared i18n system. */
  locales: Locale[];
  /**
   * When set together with `indexable: true`, only these locales may be
   * indexed/sitemapped. Omit to index the route in every configured locale.
   */
  indexableLocales?: Locale[];
  notes?: string;
}
