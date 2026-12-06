/**
 * Per-tool global settings exposed in the workspace.
 *
 * The engine accepts a superset of settings; this map hides controls that have
 * no effect on the selected encoding path so the UI and the "At a glance"
 * spec table stay truthful.
 */
export type WorkspaceSettingsField =
  | 'quality'
  | 'keepMetadata'
  | 'maxDimension';

/**
 * The one decision that stays visible when settings are collapsed. Quality is
 * the primary control for lossy encoders; resize's max dimension is its whole
 * purpose. Lossless compression pages have no primary control.
 */
export function getPrimarySettingsField(
  toolId: 'compress' | 'convert' | 'resize',
  format?: string,
  targetFormat?: string
): WorkspaceSettingsField | undefined {
  if (toolId === 'resize') {
    return 'maxDimension';
  }
  if (toolId === 'convert') {
    return targetFormat === 'png' || targetFormat === 'bmp' || targetFormat === 'gif'
      ? undefined
      : 'quality';
  }
  return format === 'png' || format === 'gif' || format === 'bmp'
    ? undefined
    : 'quality';
}

/** Extra default chips that explain a lossless/experimental encoder. */
export function getSettingsSummaryTags(
  toolId: 'compress' | 'convert' | 'resize',
  format?: string,
  targetFormat?: string
): string[] {
  if (toolId === 'resize') {
    return ['Aspect ratio preserved'];
  }
  if (toolId === 'convert') {
    return targetFormat === 'png' || targetFormat === 'bmp'
      ? ['Lossless output']
      : [];
  }
  if (format === 'png') {
    return ['Lossless'];
  }
  if (format === 'bmp') {
    return ['Lossless', 'Experimental'];
  }
  if (format === 'gif') {
    return ['Palette-based', 'Experimental'];
  }
  return [];
}

/**
 * Resolve the visible settings fields for a tool. Quality is omitted for
 * lossless targets (PNG output, GIF/BMP compression) where the encoder ignores
 * it; max dimension is omitted for format conversion, which does not resize.
 */
export function getWorkspaceSettingsFields(
  toolId: 'compress' | 'convert' | 'resize',
  format?: string,
  targetFormat?: string
): WorkspaceSettingsField[] {
  if (toolId === 'resize') {
    // The resize canvas pipeline discards metadata; do not offer a no-op toggle.
    return ['maxDimension', 'quality'];
  }

  if (toolId === 'convert') {
    const losslessTarget =
      targetFormat === 'png' || targetFormat === 'bmp' || targetFormat === 'gif';
    // The HEIC decoder does not carry EXIF/metadata into its PNG output, so a
    // "keep metadata" toggle would be a no-op and is hidden for this source.
    const metadataSupported = format !== 'heic' && format !== 'heif';
    return [
      ...(losslessTarget ? [] : (['quality'] as const)),
      ...(metadataSupported ? (['keepMetadata'] as const) : []),
    ];
  }

  const losslessFormat =
    format === 'png' || format === 'gif' || format === 'bmp';
  const metadataSupported = format !== 'gif' && format !== 'bmp';
  return [
    ...(losslessFormat ? [] : (['quality'] as const)),
    ...(metadataSupported ? (['keepMetadata'] as const) : []),
    'maxDimension',
  ];
}
