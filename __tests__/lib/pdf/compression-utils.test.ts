import {
  createPdfBlob,
  formatFileSize,
  calculateCompressionStats,
} from '@/lib/pdf-processing/compression-utils';

describe('PDF compression-utils', () => {
  describe('createPdfBlob', () => {
    // jsdom's Blob/FileReader in this environment is incomplete (byte reads
    // via arrayBuffer()/FileReader throw), so we assert only the jsdom-safe
    // surface: the object is a Blob with the correct MIME type. Byte-level
    // fidelity of this helper is verified in a browser runtime via e2e.
    it('creates a Blob with application/pdf type', () => {
      const bytes = new Uint8Array([37, 80, 68, 70, 1, 2, 3]); // %PDF...
      const blob = createPdfBlob(bytes);

      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe('application/pdf');
    });

    it('does not mutate the input array', () => {
      const bytes = new Uint8Array([1, 2, 3, 4]);
      createPdfBlob(bytes);
      expect(Array.from(bytes)).toEqual([1, 2, 3, 4]);
    });
  });

  describe('calculateCompressionStats', () => {
    it('computes savings bytes and percentage', () => {
      const stats = calculateCompressionStats(1000, 600);
      expect(stats.savingsBytes).toBe(400);
      expect(stats.savingsPercentage).toBe(40);
    });

    it('returns zero savings when output is not smaller', () => {
      expect(calculateCompressionStats(1000, 1200).savingsBytes).toBe(0);
      expect(calculateCompressionStats(1000, 1200).savingsPercentage).toBe(0);
      expect(calculateCompressionStats(500, 500).savingsBytes).toBe(0);
    });

    it('clamps percentage to non-negative', () => {
      expect(calculateCompressionStats(1000, 1500).savingsPercentage).toBe(0);
    });

    it('handles zero original size', () => {
      expect(calculateCompressionStats(0, 100).savingsBytes).toBe(0);
      expect(calculateCompressionStats(0, 100).savingsPercentage).toBe(0);
    });
  });

  describe('formatFileSize', () => {
    it('formats readable sizes', () => {
      expect(formatFileSize(0)).toBe('0 Bytes');
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1048576)).toBe('1 MB');
    });
  });
});
