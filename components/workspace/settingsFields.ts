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
    return ['maxDimension', 'quality', 'keepMetadata'];
  }

  if (toolId === 'convert') {
    const losslessTarget =
      targetFormat === 'png' || targetFormat === 'bmp' || targetFormat === 'gif';
    return [
      ...(losslessTarget ? [] : (['quality'] as const)),
      'keepMetadata',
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
