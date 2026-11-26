import type { CompressionResult } from './types';

/**
 * Trigger a single-file browser download of a result blob.
 *
 * Reports "Download Requested" only — the browser download is a request, not a
 * confirmed save. We never claim the file was saved to disk.
 */
export function downloadResult(result: CompressionResult): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(result.compressedFile.data);
  link.download = result.compressedFile.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}

/**
 * Trigger a single-file browser download of a { name, data } blob.
 *
 * Reports "Download Requested" only — the browser download is a request, not a
 * confirmed save. We never claim the file was saved to disk.
 */
export function downloadFileResult(entry: { name: string; data: Blob }): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(entry.data);
  link.download = entry.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}

/**
 * Resolve filename collisions deterministically: when two results would write
 * to the same name, later entries get a numeric suffix before the extension
 * (e.g. "a.jpg", "a (1).jpg"). The first occurrence keeps the original name.
 */
export function resolveFilenames(
  names: string[]
): string[] {
  const counts = new Map<string, number>();
  return names.map((name) => {
    const current = counts.get(name) ?? 0;
    counts.set(name, current + 1);
    if (current === 0) {
      return name;
    }
    const dot = name.lastIndexOf('.');
    if (dot <= 0) {
      return `${name} (${current})`;
    }
    return `${name.slice(0, dot)} (${current})${name.slice(dot)}`;
  });
}

/**
 * Package a list of { name, data } blobs into a single ZIP and download it.
 *
 * Only successful results should be passed in. Filenames are collision-resolved
 * before packaging. Uses `jszip` (already a project dependency) loaded lazily.
 *
 * @returns a Promise that resolves when the ZIP download was requested (or
 *          rejects if packaging failed).
 */
export async function downloadBlobsAsZip(
  entries: { name: string; data: Blob }[]
): Promise<void> {
  if (entries.length === 0) {
    return;
  }

  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();

  const resolved = resolveFilenames(entries.map((e) => e.name));
  entries.forEach((entry, index) => {
    const name = resolved[index];
    if (name) {
      zip.file(name, entry.data);
    }
  });

  const blob = await zip.generateAsync({ type: 'blob' });

  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'tinycompressor-results.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}

/**
 * Download multiple results as a ZIP.
 *
 * A5: this now produces a real ZIP (not a loop of single downloads). Only
 * successful results are included. If packaging fails, an error is thrown
 * (callers may fall back to individual downloads — they are never removed).
 *
 * Reports "Download Requested"; never "Saved".
 */
export async function downloadResultsAsZip(
  results: CompressionResult[]
): Promise<void> {
  const successes = results.filter((r) => r.compressedFile?.data);
  return downloadBlobsAsZip(
    successes.map((r) => ({
      name: r.compressedFile.name,
      data: r.compressedFile.data,
    }))
  );
}
