import { getWorkspaceSettingsFields } from '@/components/workspace/settingsFields';

describe('getWorkspaceSettingsFields', () => {
  it('shows quality for lossy image compressors', () => {
    expect(getWorkspaceSettingsFields('compress', 'jpeg')).toEqual([
      'quality',
      'keepMetadata',
      'maxDimension',
    ]);
  });

  it('hides quality for lossless PNG compression but keeps metadata', () => {
    expect(getWorkspaceSettingsFields('compress', 'png')).toEqual([
      'keepMetadata',
      'maxDimension',
    ]);
  });

  it('hides quality and metadata for GIF/BMP encoders that ignore them', () => {
    expect(getWorkspaceSettingsFields('compress', 'gif')).toEqual([
      'maxDimension',
    ]);
    expect(getWorkspaceSettingsFields('compress', 'bmp')).toEqual([
      'maxDimension',
    ]);
  });

  it('shows quality for lossy converter targets only', () => {
    expect(getWorkspaceSettingsFields('convert', 'png', 'jpg')).toEqual([
      'quality',
      'keepMetadata',
    ]);
    expect(getWorkspaceSettingsFields('convert', 'jpg', 'png')).toEqual([
      'keepMetadata',
    ]);
    // The HEIC decoder does not carry metadata into the JPG, so the toggle is hidden.
    expect(getWorkspaceSettingsFields('convert', 'heic', 'jpg')).toEqual([
      'quality',
    ]);
  });

  it('keeps max dimension and quality for the resize tool', () => {
    expect(getWorkspaceSettingsFields('resize', 'resize')).toEqual([
      'maxDimension',
      'quality',
    ]);
  });
});
