'use client';

import type { Locale } from '@/lib/i18n';

import WorkspacePage from './WorkspacePage';

export interface WorkspaceOperationProps {
  locale: Locale;
  toolId: 'compress' | 'convert' | 'resize';
  format?: string;
  targetFormat?: string;
  defaultGlobals?: Record<string, unknown>;
  /** Tool-specific translations (e.g. the `resize` module) from the layout. */
  translations?: Record<string, unknown>;
}

/**
 * TASK-8 Phase B, PART 4 — Thin adapter so ModernPageLayout's
 * `<Operation {...operationProps} />` invocation can mount the page-level
 * WorkspacePage on the dedicated Compress / Convert tool pages.
 *
 * ModernPageLayout also passes `translations` / `operationTranslations` (and
 * its own props); this wrapper ignores everything except the fields the
 * WorkspacePage needs.
 */
export function WorkspaceOperation(props: WorkspaceOperationProps) {
  const { locale, toolId, format, targetFormat, defaultGlobals, translations } =
    props;
  return (
    <WorkspacePage
      locale={locale}
      toolId={toolId}
      {...(format !== undefined ? { format } : {})}
      {...(targetFormat !== undefined ? { targetFormat } : {})}
      {...(defaultGlobals !== undefined ? { defaultGlobals } : {})}
      {...(translations !== undefined ? { translations } : {})}
    />
  );
}
