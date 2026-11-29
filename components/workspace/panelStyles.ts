/**
 * Workspace panel chrome.
 *
 * `card` keeps the standalone look used by the previews/tests; `flat` lets the
 * same panel sit inside the unified workspace shell without nesting cards.
 */
export type WorkspacePanelVariant = 'card' | 'flat';

export function workspacePanelClass(
  variant: WorkspacePanelVariant = 'card'
): string {
  return variant === 'flat' ? '' : 'card-surface p-6';
}
