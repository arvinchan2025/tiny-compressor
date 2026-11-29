'use client';

import type { Batch } from '@/lib/image-processing/workspace/types';
import { effectiveFileSettings } from '@/lib/image-processing/workspace/settings';

import { getNestedTranslationString, translateWithFallback } from './i18n';
import { workspacePanelClass, type WorkspacePanelVariant } from './panelStyles';
import { useWorkspaceStore } from './store';

export interface SettingsPanelProps {
  batch: Batch;
  t: (key: string, params?: Record<string, string | number>) => string;
  /** Which global controls to render; defaults to all supported ones. */
  settingsFields?: string[];
  /** `flat` renders inside the unified workspace shell without a card. */
  variant?: WorkspacePanelVariant;
  /**
   * Tool-specific translations (e.g. the `resize` module) used to render
   * tool-specific labels/descriptions (e.g. the resize max-dimension field).
   * When absent, the shared `common/operation` keys are used.
   */
  translations?: Record<string, unknown>;
}

const DEFAULT_FIELDS = ['quality', 'keepMetadata', 'maxDimension'];

function toNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : undefined;
}

/**
 * Global defaults (B1/D04) plus compact per-file override rows, driven by the
 * frozen A2 settings engine through the store.
 */
export default function SettingsPanel({
  batch,
  t,
  settingsFields = DEFAULT_FIELDS,
  variant = 'card',
  translations,
}: SettingsPanelProps) {
  const setGlobals = useWorkspaceStore((s) => s.setGlobals);
  const setFileOverride = useWorkspaceStore((s) => s.setFileOverride);
  const resetFileOverride = useWorkspaceStore((s) => s.resetFileOverride);

  const globals = batch.settings.globals;
  const quality = toNumber(globals['quality']) ?? 80;
  const keepMetadata = Boolean(globals['keepMetadata']);
  const maxDimension = toNumber(globals['maxDimension']);

  const showQuality = settingsFields.includes('quality');
  const showKeepMetadata = settingsFields.includes('keepMetadata');
  const showMaxDimension = settingsFields.includes('maxDimension');

  // Tool-specific label/description for the max-dimension field. When the
  // tool module (e.g. `resize`) is provided, prefer its keys
  // (`operation.settings.maxDimension` / `maxDimensionDesc`); otherwise fall
  // back to the shared `common/operation` key with a literal fallback.
  const maxDimensionLabel =
    getNestedTranslationString(
      translations,
      'operation.settings.maxDimension'
    ) ??
    translateWithFallback(
      t,
      'operation.workspace.settings.maxDimension',
      'Max dimension'
    );
  const maxDimensionDesc = getNestedTranslationString(
    translations,
    'operation.settings.maxDimensionDesc'
  );

  return (
    <section
      aria-labelledby="workspace-settings-title"
      className={workspacePanelClass(variant)}
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-hairline pb-2 dark:border-gray-800">
        <h3
          id="workspace-settings-title"
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-mute2 dark:text-gray-400"
        >
          {t('operation.workspace.settings.title')}
        </h3>
        <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-ink-mute2 dark:text-gray-400">
          {t('operation.workspace.settings.globalDefaults')}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
        {showQuality ? (
          <div>
            <label
              htmlFor="workspace-quality"
              className="flex items-center justify-between text-sm text-ink-secondary dark:text-gray-300"
            >
              <span>{t('operation.settings.quality')}</span>
              <span className="font-mono text-xs text-ink-mute2 dark:text-gray-400">
                {quality}
              </span>
            </label>
            <input
              id="workspace-quality"
              type="range"
              min={1}
              max={100}
              value={quality}
              onChange={(e) =>
                setGlobals(batch.id, { quality: Number(e.target.value) })
              }
              className="slider mt-2 w-full"
            />
          </div>
        ) : null}

        {showMaxDimension ? (
          <div>
            <label
              htmlFor="workspace-max-dimension"
              className="block text-sm text-ink-secondary dark:text-gray-300"
            >
              {maxDimensionLabel}
            </label>
            {maxDimensionDesc ? (
              <p className="mt-1 text-xs text-ink-mute2 dark:text-gray-400">{maxDimensionDesc}</p>
            ) : null}
            <input
              id="workspace-max-dimension"
              type="number"
              min={1}
              placeholder="e.g. 1920"
              value={maxDimension ?? ''}
              onChange={(e) =>
                setGlobals(batch.id, { maxDimension: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>
        ) : null}

        {showKeepMetadata ? (
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-secondary dark:text-gray-300 sm:col-span-2">
            <input
              type="checkbox"
              checked={keepMetadata}
              onChange={(e) =>
                setGlobals(batch.id, { keepMetadata: e.target.checked })
              }
              className="h-4 w-4 accent-brand"
            />
            {t('operation.settings.keepMetadata')}
          </label>
        ) : null}
      </div>

      {batch.files.length > 0 && showQuality ? (
        <div className="mt-6 border-t border-hairline pt-4 dark:border-gray-800">
          <h3 className="mb-3 text-sm font-medium text-ink-secondary dark:text-gray-300">
            {t('operation.workspace.settings.perFileOverride')}
          </h3>
          <ul className="space-y-3">
            {batch.files.map((file) => {
              const overridden = file.id in batch.settings.perFile;
              const effective = effectiveFileSettings(batch.settings, file.id);
              const effectiveQuality = toNumber(effective['quality']) ?? 80;
              const overrideQuality =
                toNumber(batch.settings.perFile[file.id]?.['quality']) ??
                effectiveQuality;

              return (
                <li
                  key={file.id}
                  className="rounded-lg border border-hairline p-3 dark:border-gray-800"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 truncate text-sm text-ink dark:text-white">
                      {file.name}
                    </span>
                    <button
                      type="button"
                      aria-pressed={!overridden}
                      onClick={() => {
                        if (overridden) {
                          resetFileOverride(batch.id, file.id);
                        } else {
                          setFileOverride(batch.id, file.id, {
                            quality: effectiveQuality,
                          });
                        }
                      }}
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        overridden
                          ? 'bg-brand/10 text-brand dark:bg-brand/20 dark:text-brand-soft'
                          : 'bg-canvas-soft text-ink-secondary dark:bg-gray-800 dark:text-gray-300'
                      }`}
                    >
                      {t('operation.workspace.settings.useGlobal')}
                    </button>
                  </div>

                  {overridden ? (
                    <div className="mt-3 flex items-center gap-3">
                      <span className="shrink-0 rounded-lg bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand dark:bg-brand/20 dark:text-brand-soft">
                        {t('operation.workspace.settings.overridden')}
                      </span>
                      <input
                        type="range"
                        min={1}
                        max={100}
                        value={overrideQuality}
                        onChange={(e) =>
                          setFileOverride(batch.id, file.id, {
                            quality: Number(e.target.value),
                          })
                        }
                        aria-label={`${file.name} ${t(
                          'operation.settings.quality'
                        )}`}
                        className="slider min-w-0 flex-1"
                      />
                      <span className="w-8 shrink-0 text-right text-xs text-ink-mute2 dark:text-gray-400">
                        {overrideQuality}
                      </span>
                      <button
                        type="button"
                        onClick={() => resetFileOverride(batch.id, file.id)}
                        className="shrink-0 text-xs font-medium text-brand hover:text-brand-deep hover:underline dark:text-brand-soft"
                      >
                        {t('operation.workspace.settings.useGlobal')}
                      </button>
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-ink-mute2 dark:text-gray-400">
                      {t('operation.settings.quality')}: {effectiveQuality}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
