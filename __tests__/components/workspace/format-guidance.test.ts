import { getFileToolGuide } from '@/components/tool-page/fileGuidance';
import { getWorkspaceFormatPolicy } from '@/components/workspace/formatGuidance';
import {
  canonicalImageFormat,
  detectImageFormat,
} from '@/lib/image-processing/workspace/format-detection';
import { isPdfFile, isVideoFile } from '@/lib/media/file-types';

describe('image format detection', () => {
  it('uses the MIME type first and canonicalizes JPEG', () => {
    expect(
      detectImageFormat({ name: 'photo.jpg', type: 'image/jpeg' })
    ).toBe('jpeg');
    expect(canonicalImageFormat('jpg')).toBe('jpeg');
  });

  it('falls back to the extension when the MIME type is empty', () => {
    expect(detectImageFormat({ name: 'graphic.webp', type: '' })).toBe('webp');
    expect(detectImageFormat({ name: 'photo.HEIC', type: '' })).toBe('heic');
  });

  it('returns undefined for non-image files', () => {
    expect(
      detectImageFormat({ name: 'notes.pdf', type: 'application/pdf' })
    ).toBeUndefined();
  });
});

describe('dedicated tool format policy', () => {
  it('restricts a compressor page to its own format', () => {
    const policy = getWorkspaceFormatPolicy({
      toolId: 'compress',
      format: 'webp',
      locale: 'en',
    });

    expect(policy).not.toBeNull();
    expect(policy?.accept).toContain('image/webp');
    expect(
      policy?.matches({ name: 'photo.webp', type: 'image/webp' })
    ).toBe(true);
    expect(
      policy?.matches({ name: 'photo.png', type: 'image/png' })
    ).toBe(false);

    const guide = policy?.guideFor({
      name: 'photo.png',
      type: 'image/png',
    });
    expect(guide?.href).toBe('/compressor/compress-png');
    expect(guide?.label).toBe('Open the PNG compressor');
  });

  it('restricts a converter page to its source format and guides to another converter', () => {
    const policy = getWorkspaceFormatPolicy({
      toolId: 'convert',
      format: 'png',
      targetFormat: 'jpg',
      locale: 'en',
    });

    expect(
      policy?.matches({ name: 'photo.png', type: 'image/png' })
    ).toBe(true);
    expect(
      policy?.matches({ name: 'photo.webp', type: 'image/webp' })
    ).toBe(false);

    const guide = policy?.guideFor({
      name: 'photo.webp',
      type: 'image/webp',
    });
    expect(guide?.href).toBe('/converter/convert-webp-to-jpg');
    expect(guide?.label).toBe('Open the WebP to JPG converter');
  });

  it('sends a file that is already the target format to its compressor', () => {
    const policy = getWorkspaceFormatPolicy({
      toolId: 'convert',
      format: 'png',
      targetFormat: 'jpg',
      locale: 'en',
    });

    const guide = policy?.guideFor({
      name: 'photo.jpg',
      type: 'image/jpeg',
    });
    expect(guide?.href).toBe('/compressor/compress-jpeg');
    expect(guide?.label).toBe('Open the JPEG compressor');
  });

  it('leaves resize open to every supported image', () => {
    expect(
      getWorkspaceFormatPolicy({ toolId: 'resize', locale: 'en' })
    ).toBeNull();
  });
});

describe('PDF/video rejected-file guidance', () => {
  it('recognizes PDF and video files by MIME or extension', () => {
    expect(isPdfFile({ name: 'doc.pdf', type: '' })).toBe(true);
    expect(isPdfFile({ name: 'image.png', type: 'image/png' })).toBe(false);
    expect(isVideoFile({ name: 'clip.MP4', type: '' })).toBe(true);
    expect(isVideoFile({ name: 'clip.webm', type: 'video/webm' })).toBe(true);
    expect(isVideoFile({ name: 'doc.pdf', type: 'application/pdf' })).toBe(false);
  });

  it('points rejected images at the matching compressor', () => {
    expect(
      getFileToolGuide({ name: 'photo.png', type: 'image/png' }, 'en')
    ).toEqual({
      href: '/compressor/compress-png',
      label: 'Open the PNG compressor',
    });
    expect(
      getFileToolGuide({ name: 'photo.heic', type: 'image/heic' }, 'en')
    ).toEqual({
      href: '/converter/convert-heic-to-jpg',
      label: 'Open the HEIC to JPG converter',
    });
    expect(
      getFileToolGuide({ name: 'doc.pdf', type: 'application/pdf' }, 'en')
    ).toEqual({
      href: '/tools',
      label: 'Browse all tools',
    });
  });
});
