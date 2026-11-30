'use client';

import { useState } from 'react';

import StandardIcon from '@/components/ui/StandardIcon';
import { translateWithFallback } from '@/components/workspace/i18n';

type Quality = 'low' | 'medium' | 'high';
type Resolution = 'keep' | '720p' | '480p' | '360p';
type CustomResolution = 'keep' | '1080p' | '720p' | '480p' | '360p';
type FfmpegQuality = Quality | 'custom';
type Codec = 'h264' | 'h265' | 'vp9';
type Engine = 'simple' | 'ffmpeg';

type TFunction = (
  key: string,
  params?: Record<string, string | number>,
) => string;

interface Props {
  t: TFunction;
  compressionEngine: Engine;
  setCompressionEngine: (value: Engine) => void;
  quality: Quality;
  setQuality: (value: Quality) => void;
  resolution: Resolution;
  setResolution: (value: Resolution) => void;
  ffmpegQuality: FfmpegQuality;
  setFfmpegQuality: (value: FfmpegQuality) => void;
  ffmpegUseCustom: boolean;
  setFfmpegUseCustom: (value: boolean) => void;
  customResolution: CustomResolution;
  setCustomResolution: (value: CustomResolution) => void;
  customBitrate: number;
  setCustomBitrate: (value: number) => void;
  customFps: number;
  setCustomFps: (value: number) => void;
  customCodec: Codec;
  setCustomCodec: (value: Codec) => void;
  removeAudio: boolean;
  setRemoveAudio: (value: boolean) => void;
}

const PRESET_KEYS: Quality[] = ['low', 'medium', 'high'];

const fieldClass =
  'w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-gray-700 dark:bg-gray-900 dark:text-white';

const labelClass =
  'block text-sm text-ink-secondary dark:text-gray-300';

export default function VideoCompressionSettings({
  t,
  compressionEngine,
  setCompressionEngine,
  quality,
  setQuality,
  resolution,
  setResolution,
  ffmpegQuality,
  setFfmpegQuality,
  ffmpegUseCustom,
  setFfmpegUseCustom,
  customResolution,
  setCustomResolution,
  customBitrate,
  setCustomBitrate,
  customFps,
  setCustomFps,
  customCodec,
  setCustomCodec,
  removeAudio,
  setRemoveAudio,
}: Props) {
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const qualityNames: Record<Quality, string> = {
    low: translateWithFallback(
      t,
      'operation.workspace.videoSettings.qualityLow',
      'Low'
    ),
    medium: translateWithFallback(
      t,
      'operation.workspace.videoSettings.qualityMedium',
      'Medium'
    ),
    high: translateWithFallback(
      t,
      'operation.workspace.videoSettings.qualityHigh',
      'High'
    ),
  };
  const simpleResolutionName =
    resolution === 'keep'
      ? t('operation.settings.resolutionKeep')
      : t(`operation.settings.resolution${resolution}`);
  const ffmpegPresetName = ffmpegUseCustom
    ? translateWithFallback(t, 'operation.workspace.ui.custom', 'Custom')
    : qualityNames[ffmpegQuality === 'custom' ? 'medium' : ffmpegQuality];

  const simpleCustom =
    compressionEngine === 'simple' &&
    (quality !== 'medium' || resolution !== 'keep');
  const ffmpegCustom =
    compressionEngine === 'ffmpeg' &&
    (ffmpegUseCustom ||
      ffmpegQuality !== 'medium' ||
      customResolution !== 'keep' ||
      customBitrate !== 1500 ||
      customFps !== 30 ||
      customCodec !== 'h264' ||
      removeAudio);
  const isCustom = compressionEngine !== 'simple' || simpleCustom || ffmpegCustom;

  const summaryChips: { label: string; value: string }[] = [
    {
      label: translateWithFallback(
        t,
        'operation.workspace.videoSettings.engine',
        'Engine'
      ),
      value:
        compressionEngine === 'simple'
          ? translateWithFallback(
              t,
              'operation.workspace.videoSettings.simple',
              'Simple'
            )
          : translateWithFallback(
              t,
              'operation.workspace.videoSettings.ffmpeg',
              'FFmpeg'
            ),
    },
  ];
  if (compressionEngine === 'simple') {
    summaryChips.push(
      { label: t('operation.settings.quality'), value: qualityNames[quality] },
      { label: t('operation.settings.resolution'), value: simpleResolutionName }
    );
  } else {
    summaryChips.push({
      label: t('operation.settings.qualityLabel'),
      value: ffmpegPresetName,
    });
    if (removeAudio) {
      summaryChips.push({
        label: translateWithFallback(
          t,
          'operation.workspace.videoSettings.audio',
          'Audio'
        ),
        value: translateWithFallback(
          t,
          'operation.workspace.videoSettings.removed',
          'Removed'
        ),
      });
    }
  }

  const resetToDefaults = () => {
    setCompressionEngine('simple');
    setQuality('medium');
    setResolution('keep');
    setFfmpegQuality('medium');
    setFfmpegUseCustom(false);
    setCustomResolution('keep');
    setCustomBitrate(1500);
    setCustomFps(30);
    setCustomCodec('h264');
    setRemoveAudio(false);
    setAdvancedOpen(false);
  };

  const engineButtonClass = (active: boolean) =>
    `rounded-lg border p-3 text-left transition-colors ${
      active
        ? 'border-brand bg-brand/5'
        : 'border-hairline bg-canvas hover:border-brand/40 dark:border-gray-700 dark:bg-gray-900'
    }`;

  return (
    <section
      aria-labelledby="video-settings-title"
      className="border-t border-hairline pt-4 dark:border-gray-800"
    >
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3
          id="video-settings-title"
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-mute2 dark:text-gray-400"
        >
          {t('operation.settings.advancedTitle')}
        </h3>
        <span
          className={`rounded-md px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.05em] ${
            isCustom
              ? 'bg-brand/10 text-brand-deep dark:bg-brand/20 dark:text-brand-soft'
              : 'bg-canvas-soft text-ink-mute2 dark:bg-gray-800 dark:text-gray-400'
          }`}
        >
          {isCustom
            ? translateWithFallback(
                t,
                'operation.workspace.ui.custom',
                'Custom'
              )
            : translateWithFallback(
                t,
                'operation.workspace.ui.defaults',
                'Defaults'
              )}
        </span>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {summaryChips.map((chip) => (
          <span
            key={chip.label}
            className="rounded-md border border-hairline bg-canvas-soft/70 px-2 py-1 text-[11px] text-ink-secondary dark:border-gray-700 dark:bg-gray-900/50 dark:text-gray-300"
          >
            {chip.label}:{' '}
            <strong className="font-semibold text-ink dark:text-white">
              {chip.value}
            </strong>
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          aria-pressed={compressionEngine === 'simple'}
          onClick={() => {
            setCompressionEngine('simple');
            setAdvancedOpen(false);
          }}
          className={engineButtonClass(compressionEngine === 'simple')}
        >
          <span className="text-[13px] font-semibold text-ink dark:text-white">
            {t('operation.settings.simpleCompression')}
          </span>
          <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-mute2 dark:text-gray-400">
            {t('operation.settings.simpleCompressionDesc')}
          </span>
        </button>

        <button
          type="button"
          aria-pressed={compressionEngine === 'ffmpeg'}
          onClick={() => setCompressionEngine('ffmpeg')}
          className={engineButtonClass(compressionEngine === 'ffmpeg')}
        >
          <span className="text-[13px] font-semibold text-ink dark:text-white">
            {t('operation.settings.ffmpegCompression')}
          </span>
          <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-mute2 dark:text-gray-400">
            {t('operation.settings.ffmpegCompressionDesc')}
          </span>
        </button>
      </div>

      {compressionEngine === 'simple' ? (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="video-quality">
              {t('operation.settings.quality')}
            </label>
            <select
              id="video-quality"
              value={quality}
              onChange={(event) =>
                setQuality(event.target.value as Quality)
              }
              className={`${fieldClass} mt-1`}
            >
              <option value="low">{t('operation.settings.low')}</option>
              <option value="medium">{t('operation.settings.medium')}</option>
              <option value="high">{t('operation.settings.high')}</option>
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="video-resolution">
              {t('operation.settings.resolution')}
            </label>
            <select
              id="video-resolution"
              value={resolution}
              onChange={(event) =>
                setResolution(event.target.value as Resolution)
              }
              className={`${fieldClass} mt-1`}
            >
              <option value="keep">
                {t('operation.settings.resolutionKeep')}
              </option>
              <option value="720p">
                {t('operation.settings.resolution720p')}
              </option>
              <option value="480p">
                {t('operation.settings.resolution480p')}
              </option>
              <option value="360p">
                {t('operation.settings.resolution360p')}
              </option>
            </select>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <p className="rounded-lg border border-warning-200 bg-warning-50 px-3 py-2 text-xs leading-relaxed text-warning-800 dark:border-warning-800 dark:bg-warning-900/20 dark:text-warning-200">
            {t('operation.settings.ffmpegWarning')}
          </p>

          <button
            type="button"
            aria-expanded={advancedOpen}
            aria-controls="video-advanced-settings"
            onClick={() => setAdvancedOpen((open) => !open)}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-deep transition-colors hover:text-brand dark:text-brand-soft"
          >
            <StandardIcon name="settings" size="xs" aria-hidden="true" />
            {advancedOpen
              ? translateWithFallback(
                  t,
                  'operation.workspace.ui.hideAdvanced',
                  'Hide advanced settings'
                )
              : translateWithFallback(
                  t,
                  'operation.workspace.ui.advanced',
                  'Advanced settings'
                )}
            <span aria-hidden="true">{advancedOpen ? '−' : '+'}</span>
          </button>

          {advancedOpen ? (
            <div id="video-advanced-settings" className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              aria-pressed={!ffmpegUseCustom}
              onClick={() => setFfmpegUseCustom(false)}
              className={`flex-1 rounded-lg px-3 py-2 text-[12.5px] font-medium transition-colors ${
                !ffmpegUseCustom
                  ? 'bg-brand text-white'
                  : 'bg-canvas-soft text-ink-secondary hover:text-ink dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {t('operation.settings.presets')}
            </button>
            <button
              type="button"
              aria-pressed={ffmpegUseCustom}
              onClick={() => setFfmpegUseCustom(true)}
              className={`flex-1 rounded-lg px-3 py-2 text-[12.5px] font-medium transition-colors ${
                ffmpegUseCustom
                  ? 'bg-brand text-white'
                  : 'bg-canvas-soft text-ink-secondary hover:text-ink dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {t('operation.settings.custom')}
            </button>
          </div>

          {!ffmpegUseCustom ? (
            <div className="space-y-2">
              {PRESET_KEYS.map((key) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={ffmpegQuality === key}
                  onClick={() => setFfmpegQuality(key)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors ${
                    ffmpegQuality === key
                      ? 'border-brand bg-brand/5'
                      : 'border-hairline hover:border-brand/40 dark:border-gray-700'
                  }`}
                >
                  <span className="block text-[13px] font-semibold text-ink dark:text-white">
                    {t(`operation.settings.${key}`)}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-mute2 dark:text-gray-400">
                    {t(`operation.settings.${key}Desc`)}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="video-custom-resolution">
                    {t('operation.settings.resolution')}
                  </label>
                  <select
                    id="video-custom-resolution"
                    value={customResolution}
                    onChange={(event) =>
                      setCustomResolution(
                        event.target.value as CustomResolution
                      )
                    }
                    className={`${fieldClass} mt-1`}
                  >
                    <option value="keep">
                      {t('operation.settings.resolutionKeep')}
                    </option>
                    <option value="1080p">
                      {t('operation.settings.resolution1080p')}
                    </option>
                    <option value="720p">
                      {t('operation.settings.resolution720p')}
                    </option>
                    <option value="480p">
                      {t('operation.settings.resolution480p')}
                    </option>
                    <option value="360p">
                      {t('operation.settings.resolution360p')}
                    </option>
                  </select>
                </div>

                <div>
                  <label className={labelClass} htmlFor="video-custom-codec">
                    {t('operation.settings.codec')}
                  </label>
                  <select
                    id="video-custom-codec"
                    value={customCodec}
                    onChange={(event) =>
                      setCustomCodec(event.target.value as Codec)
                    }
                    className={`${fieldClass} mt-1`}
                  >
                    <option value="h264">
                      {t('operation.settings.codecH264')}
                    </option>
                    <option value="h265">
                      {t('operation.settings.codecH265')}
                    </option>
                    <option value="vp9">
                      {t('operation.settings.codecVP9')}
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  className="flex items-center justify-between text-sm text-ink-secondary dark:text-gray-300"
                  htmlFor="video-custom-bitrate"
                >
                  <span>{t('operation.settings.bitrate')}</span>
                  <span className="font-mono text-xs text-ink-mute2 dark:text-gray-400">
                    {t('operation.settings.bitrateValue', {
                      value: customBitrate,
                    })}
                  </span>
                </label>
                <input
                  id="video-custom-bitrate"
                  type="range"
                  min="500"
                  max="5000"
                  step="100"
                  value={customBitrate}
                  onChange={(event) =>
                    setCustomBitrate(
                      Number.parseInt(event.target.value, 10)
                    )
                  }
                  className="slider mt-2 w-full"
                />
              </div>

              <div>
                <label
                  className="flex items-center justify-between text-sm text-ink-secondary dark:text-gray-300"
                  htmlFor="video-custom-fps"
                >
                  <span>{t('operation.settings.frameRate')}</span>
                  <span className="font-mono text-xs text-ink-mute2 dark:text-gray-400">
                    {t('operation.settings.frameRateValue', {
                      value: customFps,
                    })}
                  </span>
                </label>
                <input
                  id="video-custom-fps"
                  type="range"
                  min="15"
                  max="60"
                  step="5"
                  value={customFps}
                  onChange={(event) =>
                    setCustomFps(
                      Number.parseInt(event.target.value, 10)
                    )
                  }
                  className="slider mt-2 w-full"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink-secondary dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={removeAudio}
                  onChange={(event) => setRemoveAudio(event.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-brand"
                />
                <span>
                  {t('operation.settings.removeAudio')}
                  <span className="mt-0.5 block text-xs text-ink-mute2 dark:text-gray-400">
                    {t('operation.settings.removeAudioDesc')}
                  </span>
                </span>
              </label>
            </div>
          )}
            </div>
          ) : null}
        </div>
      )}

      <div className="mt-4 flex justify-end border-t border-hairline pt-3 dark:border-gray-800">
        <button
          type="button"
          onClick={resetToDefaults}
          disabled={!isCustom}
          className="text-[12px] font-medium text-ink-mute2 transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-400 dark:hover:text-white"
        >
          {translateWithFallback(
            t,
            'operation.workspace.videoSettings.resetDefaults',
            'Reset to defaults'
          )}
        </button>
      </div>
    </section>
  );
}
