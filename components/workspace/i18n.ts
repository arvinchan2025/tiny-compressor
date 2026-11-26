/**
 * Workspace i18n helpers (TASK-8 Phase B).
 *
 * The parallel i18n task is adding the `operation.workspace.*` keys to all
 * locales. Until they land, the `t` translator returns the key itself for a
 * missing key, so `translateWithFallback` swaps that out for a literal
 * fallback to keep the UI readable and the build green.
 */

export type Translator = (
  key: string,
  params?: Record<string, string | number>
) => string;

/**
 * Translate `key` via `t`, falling back to `fallback` when the key is not
 * present in the loaded locale (i.e. `t` returned the key itself).
 */
export function translateWithFallback(
  t: Translator,
  key: string,
  fallback: string,
  params?: Record<string, string | number>
): string {
  const value = t(key, params);
  return value === key ? fallback : value;
}
