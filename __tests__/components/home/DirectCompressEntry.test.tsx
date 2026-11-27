/**
 * DirectCompressEntry tests (D3-1 / batch 7i).
 *
 * Verifies:
 *  - SSR-safe / no-JS fallback: the initial render shows a static link to the
 *    Compress page (no interactive dropzone), so home SSR is never broken.
 *  - After mount, the interactive dropzone appears and selecting same-format
 *    files bridges them into the matching compressor page.
 *  - Mixed or unsupported formats are rejected with a visible alert instead of
 *    silently landing on the wrong compressor.
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';

import DirectCompressEntry from '@/components/home/DirectCompressEntry';
import { bridgeFilesToCompressBatch } from '@/components/home/bridgeCompressFiles';

// Polyfill TextEncoder/TextDecoder for react-dom/server in the jsdom env.
const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = global.TextEncoder || TextEncoder;
global.TextDecoder = global.TextDecoder || TextDecoder;

jest.mock('@/components/home/bridgeCompressFiles', () => ({
  bridgeFilesToCompressBatch: jest.fn(),
}));

const pushMock = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

const bridgeMock = bridgeFilesToCompressBatch as jest.Mock;

const text = {
  title: 'directCompress.title',
  subtitle: 'directCompress.subtitle',
  dropzoneTitle: 'directCompress.dropzone.title',
  dropzoneSubtitle: 'Supports {formats} — processed locally in your browser',
  browse: 'directCompress.dropzone.browse',
  adding: 'Adding files…',
  mixedFormats: 'Please select images of the same format.',
  unsupported: 'Unsupported format.',
  failed: 'Could not add the selected files.',
  freeLocalTitle: 'directCompress.freeLocal.title',
  freeLocalDescription: 'directCompress.freeLocal.description',
};

const baseProps = { locale: 'en', href: '/compressor/compress-jpeg', text };

describe('DirectCompressEntry', () => {
  beforeEach(() => {
    bridgeMock.mockReset();
    bridgeMock.mockResolvedValue('b_test');
    pushMock.mockReset();
  });

  it('renders a static link to the compress page as the no-JS/SSR fallback', () => {
    // renderToString simulates SSR: effects do NOT run, so `mounted` stays
    // false and the control degrades to a plain static link (no-JS fallback).
    const { renderToString } = require('react-dom/server');
    const html = renderToString(<DirectCompressEntry {...baseProps} />);
    expect(html).toContain('href="/compressor/compress-jpeg"');
    // The interactive dropzone (role="button") must NOT be in the SSR output.
    expect(html).not.toContain('role="button"');
  });

  it('shows an adding label instead of the empty-state copy while bridging', async () => {
    bridgeMock.mockReturnValue(new Promise(() => {}));
    render(<DirectCompressEntry {...baseProps} />);
    const dropzone = await screen.findByRole('button');
    const file = new File(['x'], 'photo.jpg', { type: 'image/jpeg' });
    const input = dropzone.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    fireEvent.change(input, { target: { files: [file] } });

    expect(await screen.findByText('Adding files…')).toBeVisible();
  });

  it('routes a PNG selection to the PNG compressor', async () => {
    render(<DirectCompressEntry {...baseProps} />);

    const dropzone = await screen.findByRole('button');
    const file = new File(['x'], 'a.png', { type: 'image/png' });
    const input = dropzone.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(bridgeMock).toHaveBeenCalledTimes(1));
    expect(bridgeMock).toHaveBeenCalledWith([file], 'png');
    await waitFor(() =>
      expect(pushMock).toHaveBeenCalledWith('/compressor/compress-png')
    );
  });

  it('routes a JPEG selection to the JPEG compressor', async () => {
    render(<DirectCompressEntry {...baseProps} />);
    const dropzone = await screen.findByRole('button');
    const file = new File(['x'], 'photo.jpg', { type: 'image/jpeg' });
    const input = dropzone.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(bridgeMock).toHaveBeenCalledWith([file], 'jpeg'));
    await waitFor(() =>
      expect(pushMock).toHaveBeenCalledWith('/compressor/compress-jpeg')
    );
  });

  it('rejects mixed formats without bridging or navigating', async () => {
    render(<DirectCompressEntry {...baseProps} />);
    const dropzone = await screen.findByRole('button');
    const png = new File(['x'], 'a.png', { type: 'image/png' });
    const jpg = new File(['x'], 'b.jpg', { type: 'image/jpeg' });
    const input = dropzone.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    fireEvent.change(input, { target: { files: [png, jpg] } });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Please select images of the same format.'
    );
    expect(bridgeMock).not.toHaveBeenCalled();
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('rejects unsupported formats without bridging or navigating', async () => {
    render(<DirectCompressEntry {...baseProps} />);
    const dropzone = await screen.findByRole('button');
    const heic = new File(['x'], 'photo.heic', { type: 'image/heic' });
    const input = dropzone.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    fireEvent.change(input, { target: { files: [heic] } });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unsupported format.'
    );
    expect(bridgeMock).not.toHaveBeenCalled();
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('does not bridge or navigate when no files are selected', async () => {
    render(<DirectCompressEntry {...baseProps} />);
    const dropzone = await screen.findByRole('button');
    const input = dropzone.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    fireEvent.change(input, { target: { files: [] } });

    await new Promise((r) => setTimeout(r, 20));
    expect(bridgeMock).not.toHaveBeenCalled();
    expect(pushMock).not.toHaveBeenCalled();
  });
});
