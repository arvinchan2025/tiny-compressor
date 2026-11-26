/**
 * DirectCompressEntry tests (D3-1).
 *
 * Verifies:
 *  - SSR-safe / no-JS fallback: the initial render shows a static link to the
 *    Compress page (no interactive dropzone), so home SSR is never broken.
 *  - After mount, the interactive dropzone appears and selecting files bridges
 *    them into the compress workspace batch and navigates to the Compress page.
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
  emptyStateTitle: 'directCompress.emptyState.title',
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

  it('bridges selected files and navigates to the compress page after mount', async () => {
    render(<DirectCompressEntry {...baseProps} />);

    // After mount the interactive dropzone appears.
    const dropzone = await screen.findByRole('button');

    const file = new File(['x'], 'a.png', { type: 'image/png' });
    const input = dropzone.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    expect(input).not.toBeNull();

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(bridgeMock).toHaveBeenCalledTimes(1));
    expect(bridgeMock).toHaveBeenCalledWith([file]);
    await waitFor(() =>
      expect(pushMock).toHaveBeenCalledWith('/compressor/compress-jpeg')
    );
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
