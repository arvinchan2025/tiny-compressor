/**
 * Browser-side HEIC/HEIF decoding.
 *
 * The decoder is loaded on demand only when a HEIC/HEIF source is converted,
 * so the main bundle is unaffected. Decoding happens locally in the browser;
 * the file is never uploaded. Output is PNG (lossless) so the subsequent JPG
 * encode applies exactly one lossy step at the user-selected quality.
 */

import { checkDimensions } from './dimension-guard';
import { readHeaderDimensions } from './dimension-reader';

type Heic2AnyOptions = {
  blob: Blob;
  toType?: string;
  quality?: number;
  gifInterval?: number;
  multiple?: true;
};

export interface DecodedHeic {
  blob: Blob;
  width: number;
  height: number;
}

type Heic2Any = (options: Heic2AnyOptions) => Promise<Blob | Blob[]>;

let decoderPromise: Promise<Heic2Any> | null = null;

async function loadHeicDecoder(): Promise<Heic2Any> {
  if (!decoderPromise) {
    decoderPromise = import('heic2any')
      .then((module) => module.default)
      .catch((error: unknown) => {
        decoderPromise = null;
        throw new Error(
          `Could not load the HEIC decoder. ${
            error instanceof Error ? error.message : String(error)
          }`
        );
      });
  }
  return decoderPromise;
}

/**
 * Decode a HEIC/HEIF blob to a lossless PNG blob in the browser.
 *
 * HEIC containers can hold several images (bursts/animation); the converter
 * uses the primary (first) image. Metadata is not carried over — the page copy
 * and specs must not claim metadata preservation for this route.
 */
export async function decodeHeicToPng(blob: Blob): Promise<DecodedHeic> {
  if (blob.size === 0) {
    throw new Error('The HEIC/HEIF file is empty.');
  }

  const heic2any = await loadHeicDecoder();

  let result: Blob | Blob[];
  try {
    result = await heic2any({ blob, toType: 'image/png' });
  } catch (error: unknown) {
    throw new Error(
      `Could not decode this HEIC/HEIF file. ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }

  const output = Array.isArray(result) ? result[0] : result;

  if (!output || output.size === 0) {
    throw new Error('The HEIC decoder returned no image data.');
  }
  if (output.type !== 'image/png') {
    throw new Error(
      `The HEIC decoder returned "${output.type || 'unknown'}" instead of image/png.`
    );
  }

  // Defense in depth: verify the decoded PNG's real dimensions before the JPG
  // encoder allocates a full-size canvas, even if the HEIC container's ispe
  // metadata was inconsistent.
  const header = new Uint8Array(
    await output.slice(0, 16 * 1024).arrayBuffer()
  );
  const decodedDims = readHeaderDimensions(header);
  if (!decodedDims) {
    throw new Error('Could not read the decoded HEIC dimensions.');
  }
  checkDimensions(decodedDims.width, decodedDims.height, 'decoded HEIC');

  return {
    blob: output,
    width: decodedDims.width,
    height: decodedDims.height,
  };
}
