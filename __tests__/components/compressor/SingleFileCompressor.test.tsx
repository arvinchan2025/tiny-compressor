/**
 * TASK-2: Tests for SingleFileCompressor
 *
 * Covers four approved areas:
 *   A. Object URL lifecycle (create / revoke on replace, reset, unmount, decode failure)
 *   B. Image decode failure & timeout
 *   C. Interval cleanup during compression
 *   D. File object reuse during compression
 *
 * IMPORTANT OWNERSHIP RULE: The component does NOT own `initialFile.preview`
 * (passed by the parent). These tests only assert revocation of preview URLs
 * created via the upload flow (handleFileSelect), never a parent-passed
 * initialFile's preview.
 *
 * NOTE ON REACHABILITY: UploadArea (the only file input) is rendered ONLY in the
 * 'empty' state. After a successful select the component moves to 'config' and
 * the input is removed. As a result two code paths in the component are NOT
 * reachable through the current UI without modifying business code:
 *   - the "replace file" branch in handleFileSelect (revokes the old preview),
 *   - the "decode error with a prior file -> 'config'" recovery branch.
 * These are documented with `.skip` tests below (see A.2 and B.2b).
 */

import React from 'react';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import SingleFileCompressor from '@/components/compressor/SingleFileCompressor';
import { compressImage } from '@/lib/image-processing';

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------

// Stable translation hook: no dynamic JSON import runs.
jest.mock('@/hooks/useTranslation', () => ({
  useTranslation: jest.fn(() => ({
    t: (key: string) => key,
    isLoading: false,
    locale: 'en',
    switchLocale: jest.fn(),
    availableLocales: ['en'],
    availableModules: [],
  })),
}));

// No-op analytics.
jest.mock('@/lib/analytics', () => ({
  Analytics: {
    ui: { upload: jest.fn(), click: jest.fn(), reset: jest.fn(), settings: jest.fn() },
    compression: { start: jest.fn(), complete: jest.fn(), error: jest.fn() },
    download: { start: jest.fn(), complete: jest.fn(), error: jest.fn() },
    conversion: { start: jest.fn(), complete: jest.fn(), error: jest.fn() },
    navigation: { pageView: jest.fn(), menuClick: jest.fn(), breadcrumb: jest.fn() },
    preferences: { language: jest.fn(), theme: jest.fn() },
  },
}));

// Mock the image-processing module so the component's `compressImage` import
// resolves to a controllable jest.fn. Only `compressImage` is needed at runtime;
// the type-only import from '@/lib/image-processing/types' needs no mock.
jest.mock('@/lib/image-processing', () => ({
  compressImage: jest.fn(),
}));

// ---------------------------------------------------------------------------
// Controlled global.Image mock
// ---------------------------------------------------------------------------

const RealImage = global.Image;

class MockImage {
  static instances: MockImage[] = [];
  width = 0;
  height = 0;
  src = '';
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor() {
    MockImage.instances.push(this);
  }

  static last(): MockImage {
    const img = MockImage.instances[MockImage.instances.length - 1];
    if (!img) throw new Error('No MockImage instance created');
    return img;
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let urlCounter = 0;

function makeFile(name = 'test.jpg', size = 1024, type = 'image/jpeg'): File {
  return new global.File(['x'.repeat(size)], name, { type });
}

function getFileInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector('input[type="file"]');
  if (!input) throw new Error('file input not found (component not in empty state?)');
  return input as HTMLInputElement;
}

/**
 * Drives the upload flow: fires change on the hidden file input, then resolves
 * the decode promise deterministically via the controlled Image mock.
 * - fail=true  -> triggers img.onerror()
 * - timeout    -> leaves the decode pending (caller advances fake timers)
 * - otherwise  -> triggers img.onload() with width/height
 */
async function selectFile(
  container: HTMLElement,
  file: File,
  opts: { fail?: boolean; timeout?: boolean } = {}
): Promise<void> {
  const input = getFileInput(container);
  fireEvent.change(input, { target: { files: [file] } });

  if (opts.timeout) {
    // Leave the decode promise pending; the 8000ms timer will reject it.
    return;
  }

  const img = MockImage.last();
  if (opts.fail) {
    await act(async () => {
      img.onerror?.();
    });
  } else {
    img.width = 100;
    img.height = 200;
    await act(async () => {
      img.onload?.();
    });
  }
}

function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function makeCompressionResult(overrides: Partial<ReturnType<typeof compressImage> extends never ? never : any> = {}) {
  return {
    id: 'file_1',
    originalFile: { name: 'test.jpg', size: 1024, type: 'image/jpeg' },
    compressedFile: {
      name: 'test.jpg',
      size: 512,
      type: 'image/jpeg',
      data: new global.Blob(['compressed'], { type: 'image/jpeg' }),
    },
    originalSize: 1024,
    compressedSize: 512,
    compressionRatio: 50,
    processingTime: 100,
    settings: { format: 'jpeg', quality: 80, keepMetadata: false },
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Setup / teardown
// ---------------------------------------------------------------------------

beforeEach(() => {
  urlCounter = 0;
  MockImage.instances = [];
  global.Image = MockImage as unknown as typeof Image;

  // jest.setup.js returns a CONSTANT 'mock-object-url'. Override it so each
  // createObjectURL call returns a UNIQUE url, letting us assert exactly which
  // url is revoked. revokeObjectURL is already a jest.fn from setup; spy to
  // track calls.
  jest.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:mock-${++urlCounter}`);
  jest.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  // The underlying jest.fns from jest.setup.js retain call history across
  // tests; clear them so each test starts with a clean slate.
  (URL.createObjectURL as jest.Mock).mockClear();
  (URL.revokeObjectURL as jest.Mock).mockClear();

  (compressImage as jest.Mock).mockReset();
});

afterEach(() => {
  global.Image = RealImage;
  jest.restoreAllMocks();
  jest.useRealTimers();
  cleanup();
});

// ---------------------------------------------------------------------------
// A. Object URL lifecycle
// ---------------------------------------------------------------------------

describe('A. Object URL lifecycle', () => {
  it('A.1 successful select creates a preview URL from the selected File', async () => {
    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);
    const file = makeFile();

    await selectFile(container, file);

    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(URL.createObjectURL).toHaveBeenCalledWith(file);
    // No revocation should happen on a successful first select.
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
  });

  it('A.2 after a successful select, the upload input is removed (replace branch unreachable)', async () => {
    // The "replace" branch in handleFileSelect (revoking the previous file's
    // preview) is NOT reachable through the current UI: UploadArea (the only
    // file input) is rendered exclusively in the 'empty' state, and after a
    // successful select the component moves to 'config' where the input is
    // removed. There is no user interaction that selects a second file while a
    // file is already held, so this branch is defensive/dead code in the
    // current UI. Exercising it would require modifying business code, which is
    // out of scope for this test-only task.
    //
    // The reachable way to change files is reset -> select, and reset's
    // revocation is covered by A.3. This test documents the reachable behavior:
    // after a successful select the upload input is gone (config state).
    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);
    await selectFile(container, makeFile());

    expect(container.querySelector('input[type="file"]')).toBeNull();
  });

  it('A.3 reset revokes the current preview URL', async () => {
    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);
    await selectFile(container, makeFile());

    expect(URL.revokeObjectURL).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Remove file' }));

    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-1');
    // Back to empty state -> upload input available again.
    expect(container.querySelector('input[type="file"]')).not.toBeNull();
  });

  it('A.4 unmount revokes the preview URL the component owns', async () => {
    const { container, unmount } = render(<SingleFileCompressor locale="en" format="jpeg" />);
    await selectFile(container, makeFile());

    expect(URL.revokeObjectURL).not.toHaveBeenCalled();

    unmount();

    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-1');
  });

  it('A.5 image decode failure revokes the failed file preview URL', async () => {
    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);

    await selectFile(container, makeFile(), { fail: true });

    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-1');
  });
});

// ---------------------------------------------------------------------------
// B. Image decode failure & timeout
// ---------------------------------------------------------------------------

describe('B. Image decode failure & timeout', () => {
  it('B.1 onload OK -> UI enters config state', async () => {
    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);
    await selectFile(container, makeFile());

    // Config state: file info card + action buttons, no upload input.
    expect(screen.getByText('test.jpg')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'operation.actions.compress' })).toBeInTheDocument();
    expect(container.querySelector('input[type="file"]')).toBeNull();
  });

  it('B.2a onerror -> loading ends, error shown, state recovers to empty (first upload)', async () => {
    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);

    await selectFile(container, makeFile(), { fail: true });

    // Error feedback shown.
    expect(screen.getByText('operation.error.unknownError')).toBeInTheDocument();
    // First upload failure -> back to empty state, upload input available again.
    expect(container.querySelector('input[type="file"]')).not.toBeNull();
    // No file info card (no file held).
    expect(screen.queryByText('test.jpg')).not.toBeInTheDocument();
  });

  // SKIPPED: Decode failure with a prior file already held would require a
  // second select while a file is in 'config' state. As documented in A.2, the
  // file input is only rendered in the 'empty' state, so this branch
  // (`setState(file ? 'config' : 'empty')`) is not reachable through the
  // current UI without modifying business code. Skipped rather than asserted
  // with a no-op so the suite does not report false confidence. If the UI is
  // later changed to allow in-place file replacement, update A.2 and re-enable
  // this test.
  it.skip('B.2b onerror with a prior file -> state recovers to config', async () => {
    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);
    await selectFile(container, makeFile());

    // A second decode failure with a file held would set state back to 'config'
    // and keep the previous file's info visible.
    await selectFile(container, makeFile(), { fail: true });

    expect(screen.getByText('test.jpg')).toBeInTheDocument();
    expect(container.querySelector('input[type="file"]')).toBeNull();
  });

  it('B.3 8000ms timeout rejects -> loading ends, error shown, state recovers to empty', async () => {
    jest.useFakeTimers();
    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);

    // Start a select but leave the decode pending (do not fire onload/onerror).
    const input = getFileInput(container);
    fireEvent.change(input, { target: { files: [makeFile()] } });

    // Advance past the 8000ms decode timeout.
    await act(async () => {
      jest.advanceTimersByTime(8000);
    });

    // Error shown, no permanent loading state, upload input available again.
    expect(screen.getByText('operation.error.unknownError')).toBeInTheDocument();
    expect(container.querySelector('input[type="file"]')).not.toBeNull();
  });

  it('B.4 after timeout, an eventually-firing onload does not double-apply / hang', async () => {
    jest.useFakeTimers();
    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);

    const input = getFileInput(container);
    fireEvent.change(input, { target: { files: [makeFile()] } });

    await act(async () => {
      jest.advanceTimersByTime(8000);
    });
    expect(screen.getByText('operation.error.unknownError')).toBeInTheDocument();

    // The decode promise already rejected; a late onload must be a no-op.
    const img = MockImage.last();
    img.width = 100;
    img.height = 200;
    await act(async () => {
      img.onload?.();
    });

    // Still empty + error; no file info card appeared, no hang.
    expect(screen.getByText('operation.error.unknownError')).toBeInTheDocument();
    expect(container.querySelector('input[type="file"]')).not.toBeNull();
    expect(screen.queryByText('test.jpg')).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// C. Interval cleanup
// ---------------------------------------------------------------------------

describe('C. Interval cleanup during compression', () => {
  it('C.1 compression success -> interval cleared', async () => {
    jest.useFakeTimers();
    const clearSpy = jest.spyOn(global, 'clearInterval');

    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);
    await selectFile(container, makeFile());

    (compressImage as jest.Mock).mockResolvedValue(makeCompressionResult());

    fireEvent.click(screen.getByRole('button', { name: 'operation.actions.compress' }));

    // Flush the resolved compressImage promise -> finally clears the interval.
    await act(async () => {
      await Promise.resolve();
    });

    expect(clearSpy).toHaveBeenCalled();
    // Result state reached.
    expect(screen.getByText('operation.results.title')).toBeInTheDocument();

    clearSpy.mockRestore();
  });

  it('C.2 compression failure -> interval cleared', async () => {
    jest.useFakeTimers();
    const clearSpy = jest.spyOn(global, 'clearInterval');

    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);
    await selectFile(container, makeFile());

    (compressImage as jest.Mock).mockRejectedValue(new Error('boom'));

    fireEvent.click(screen.getByRole('button', { name: 'operation.actions.compress' }));

    await act(async () => {
      await Promise.resolve();
    });

    expect(clearSpy).toHaveBeenCalled();
    // Back to config state with error feedback.
    expect(screen.getByText('boom')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'operation.actions.compress' })).toBeInTheDocument();

    clearSpy.mockRestore();
  });

  it('C.3 unmount during compression -> interval cleared, no state update on unmounted component', async () => {
    // FIXED BEHAVIOR (TASK-3): if the component unmounts DURING compression,
    // the progress interval IS cleared by the unmount effect (via
    // progressIntervalRef), and once the pending compression promise resolves
    // the code skips all UI updates (setProgress/setResult/setState/onComplete)
    // because isMountedRef is false. This prevents a leaked timer and React
    // "state update on an unmounted component" warnings.
    jest.useFakeTimers();
    const clearSpy = jest.spyOn(global, 'clearInterval');
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const onCompleteSpy = jest.fn();

    const { container, unmount } = render(
      <SingleFileCompressor locale="en" format="jpeg" onComplete={onCompleteSpy} />
    );
    await selectFile(container, makeFile());

    // Keep compression pending so the component unmounts mid-compression.
    const pending = deferred<unknown>();
    (compressImage as jest.Mock).mockReturnValue(pending.promise);

    fireEvent.click(screen.getByRole('button', { name: 'operation.actions.compress' }));

    // Unmount while the compression promise is still pending.
    unmount();

    // The interval is cleared on unmount (no longer leaked).
    expect(clearSpy).toHaveBeenCalled();

    // Resolve the pending compression after unmount: no state update, no
    // onComplete, and no React "state update on an unmounted component" warning.
    await act(async () => {
      pending.resolve(makeCompressionResult());
    });

    expect(onCompleteSpy).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalledWith(
      expect.stringContaining('unmounted component')
    );
    expect(errorSpy).not.toHaveBeenCalledWith(
      expect.stringContaining('state update on an unmounted')
    );

    clearSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it('C.4 unmount during compression -> reject path also skips UI updates', async () => {
    // FIXED BEHAVIOR (TASK-3): the same guard applies when the pending
    // compression promise REJECTS after unmount: no setError/setState and no
    // React "state update on an unmounted component" warning.
    jest.useFakeTimers();
    const clearSpy = jest.spyOn(global, 'clearInterval');
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const { container, unmount } = render(<SingleFileCompressor locale="en" format="jpeg" />);
    await selectFile(container, makeFile());

    const pending = deferred<unknown>();
    (compressImage as jest.Mock).mockReturnValue(pending.promise);

    fireEvent.click(screen.getByRole('button', { name: 'operation.actions.compress' }));

    unmount();

    expect(clearSpy).toHaveBeenCalled();

    await act(async () => {
      pending.reject(new Error('boom'));
    });

    expect(errorSpy).not.toHaveBeenCalledWith(
      expect.stringContaining('unmounted component')
    );
    expect(errorSpy).not.toHaveBeenCalledWith(
      expect.stringContaining('state update on an unmounted')
    );

    clearSpy.mockRestore();
    errorSpy.mockRestore();
  });
});

// ---------------------------------------------------------------------------
// D. File object reuse
// ---------------------------------------------------------------------------

describe('D. File object reuse during compression', () => {
  it('D.1 compressImage receives the component\'s existing file object (reference equality)', async () => {
    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);
    const rawFile = makeFile();
    await selectFile(container, rawFile);

    (compressImage as jest.Mock).mockResolvedValue(makeCompressionResult());

    fireEvent.click(screen.getByRole('button', { name: 'operation.actions.compress' }));
    await act(async () => {
      await Promise.resolve();
    });

    expect(compressImage).toHaveBeenCalledTimes(1);
    const received = (compressImage as jest.Mock).mock.calls[0][0];
    // The component wraps the raw File into an ImageFile whose `.data` is the
    // exact File object passed to handleFileSelect. Assert reference equality
    // with the file created during select.
    expect(received.data).toBe(rawFile);
    expect(received.name).toBe(rawFile.name);
    expect(received.size).toBe(rawFile.size);
    expect(received.type).toBe(rawFile.type);
  });

  it('D.2 compression does not create an extra preview URL', async () => {
    const { container } = render(<SingleFileCompressor locale="en" format="jpeg" />);
    await selectFile(container, makeFile());

    // One preview URL created during select.
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);

    (compressImage as jest.Mock).mockResolvedValue(makeCompressionResult());

    fireEvent.click(screen.getByRole('button', { name: 'operation.actions.compress' }));
    await act(async () => {
      await Promise.resolve();
    });

    // No additional preview URL created during compression.
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
  });
});
