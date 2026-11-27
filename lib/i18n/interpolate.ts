/**
 * Shared translation interpolation.
 *
 * The codebase historically used two placeholder styles:
 *  - server/SSR translator: `{{name}}`
 *  - client useTranslation hook: `{name}`
 *
 * Both consumers now support both styles so mixed operation.json entries
 * cannot leak raw placeholders such as `{1} files` into the UI.
 */

export type InterpolationParams = Record<
  string,
  string | number | boolean | undefined
>;

export function interpolate(
  template: string,
  params?: InterpolationParams
): string {
  if (!params) {
    return template;
  }

  return template.replace(
    /\{\{\s*(\w+)\s*\}\}|\{(\w+)\}/g,
    (match: string, doubleKey?: string, singleKey?: string) => {
      const key = doubleKey ?? singleKey;
      if (!key) {
        return match;
      }

      const value = params[key];
      return value === undefined ? match : String(value);
    }
  );
}
