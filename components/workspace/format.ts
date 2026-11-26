/**
 * Small pure formatting helpers shared by the workspace UI components.
 */

/** Human-readable byte size (B / KB / MB, 1 decimal). */
export function humanBytes(n: number): string {
  if (!Number.isFinite(n) || n <= 0) {
    return '0 B';
  }
  if (n < 1024) {
    return `${n} B`;
  }
  const kb = n / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  return `${(kb / 1024).toFixed(1)} MB`;
}

/**
 * Percentage of bytes saved relative to the original size.
 * Returns 0 when the original size is missing or non-positive.
 */
export function savingsPercent(original: number, output: number): number {
  if (!Number.isFinite(original) || original <= 0) {
    return 0;
  }
  return Math.round(((original - output) / original) * 100);
}
