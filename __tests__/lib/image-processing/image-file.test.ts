/**
 * C2 — `createImageFile` preview URL lifecycle tests.
 *
 * Covers:
 *  (a) default options → preview URL created and REVOKED when metadata intake
 *      fails (failure-path regression);
 *  (b) `{ preview: false }` → `createImageFile` creates NO preview URL
 *      (success AND failure; no URL ever);
 *  (c) default success still returns a preview (legacy-caller regression).
 *
 * `URL.createObjectURL` / `URL.revokeObjectURL` are monkey-patched with
 * counters. `getImageMetadata` runs for real: a tiny valid 1×1 PNG passes the
 * R-15 header gate and decodes via a controlled `global.Image` + canvas mock.
 *
 * NOTE on URL counts: `getImageMetadata` itself creates one internal decode
 * URL (and revokes it on load). So on the SUCCESS path there is always exactly
 * one `createObjectURL` call even with `{ preview: false }` — that call is
 * `getImageMetadata`'s own, balanced by its own revoke, and is NOT a preview
 * URL. The assertions below distinguish "preview URL created by
 * `createImageFile`" (zero with `{ preview: false }`) from the internal decode
 * URL.
 */

import { createImageFile } from '@/lib/image-processing/image-file';

const PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

/** A tiny valid 1×1 PNG that passes the R-15 header gate and decodes. */
function validPngFile(): File {
  return new File([base64ToBytes(PNG_BASE64)], 'pixel.png', {
    type: 'image/png',
  });
}

/** An empty file whose header fails `getImageMetadata` before any decode. */
function emptyFile(): File {
  return new File([], 'empty.png', { type: 'image/png' });
}

let createCalls: string[] = [];
let revokeCalls: string[] = [];

beforeEach(() => {
  createCalls = [];
  revokeCalls = [];
  URL.createObjectURL = jest.fn((_obj: Blob) => {
    createCalls.push('created');
    return `blob:mock-${createCalls.length}`;
  }) as unknown as typeof URL.createObjectURL;
  URL.revokeObjectURL = jest.fn((url: string) => {
    revokeCalls.push(url);
  }) as unknown as typeof URL.revokeObjectURL;
});

/**
 * Installs a `global.Image` that fires onload/onerror when `src` is set.
 *
 * `src` is declared as an accessor pair (NOT a class field): under babel's
 * loose class-field transform a base-class field initializer would invoke the
 * overridden setter during construction and double-fire `onload`. With an
 * accessor there is no field initializer, so `img.src = url` fires exactly
 * once.
 */
function installImageMock(opts: {
  width: number;
  height: number;
  shouldError?: boolean;
}): void {
  const ctor = class {
    width = 0;
    height = 0;
    naturalWidth = 0;
    naturalHeight = 0;
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    private _src = '';
    get src(): string {
      return this._src;
    }
    set src(value: string) {
      this._src = value;
      // `getImageMetadata` performs an async header read before constructing
      // the Image, so fire `onload`/`onerror` asynchronously when `src` is set.
      Promise.resolve().then(() => {
        this.width = opts.width;
        this.height = opts.height;
        this.naturalWidth = opts.width;
        this.naturalHeight = opts.height;
        if (opts.shouldError) {
          this.onerror?.();
        } else {
          this.onload?.();
        }
      });
    }
  } as unknown as typeof Image;
  global.Image = ctor as unknown as typeof Image;
}

/** Installs a canvas whose 2d context returns an empty pixel buffer. */
function installCanvasMock(): void {
  const fakeCtx = {
    drawImage: jest.fn(),
    getImageData: jest.fn(() => ({
      width: 0,
      height: 0,
      data: new Uint8ClampedArray(0),
    })),
  };
  const canvas = {
    width: 0,
    height: 0,
    getContext: jest.fn(() => fakeCtx),
  } as unknown as HTMLCanvasElement;
  jest.spyOn(document, 'createElement').mockImplementation(((tag: string) => {
    if (tag === 'canvas') return canvas;
    return document.createElement(tag);
  }) as unknown as typeof document.createElement);
}

const RealImage = global.Image;

afterEach(() => {
  jest.restoreAllMocks();
  global.Image = RealImage;
});

describe('createImageFile preview URL lifecycle', () => {
  it('(a) default options: preview created and REVOKED when metadata intake fails', async () => {
    installImageMock({ width: 1, height: 1 });
    installCanvasMock();

    await expect(createImageFile(emptyFile())).rejects.toThrow(
      'Image file is empty.'
    );

    // The preview URL was created...
    expect(createCalls).toHaveLength(1);
    // ...and revoked on the failure path (no leak).
    expect(revokeCalls).toEqual(['blob:mock-1']);
  });

  it('(b) { preview: false }: no preview URL on success (only the internal decode URL)', async () => {
    installImageMock({ width: 1, height: 1 });
    installCanvasMock();

    const imageFile = await createImageFile(validPngFile(), { preview: false });

    expect(imageFile.preview).toBe('');
    // `createImageFile` created NO preview URL. The single createObjectURL
    // call is `getImageMetadata`'s internal decode URL, which it revokes
    // itself on load (balanced, no leak).
    expect(createCalls).toHaveLength(1);
    expect(revokeCalls).toHaveLength(1);
  });

  it('(b) { preview: false }: no URL at all when intake fails', async () => {
    await expect(
      createImageFile(emptyFile(), { preview: false })
    ).rejects.toThrow('Image file is empty.');

    expect(createCalls).toHaveLength(0);
    expect(revokeCalls).toHaveLength(0);
  });

  it('(c) default success still returns a preview (legacy callers)', async () => {
    installImageMock({ width: 1, height: 1 });
    installCanvasMock();

    const imageFile = await createImageFile(validPngFile());

    expect(imageFile.preview).toBe('blob:mock-1');
    expect(imageFile.metadata?.width).toBe(1);
    expect(imageFile.metadata?.height).toBe(1);
    // preview + getImageMetadata internal decode URL; the internal one is
    // revoked on load.
    expect(createCalls).toHaveLength(2);
    expect(revokeCalls).toEqual(['blob:mock-2']);
  });
});
