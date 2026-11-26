/**
 * Temporary sanity check: verify the barrel loads in jest via requireActual.
 */
describe('barrel sanity', () => {
  it('loads the real barrel', () => {
    const actual = jest.requireActual('@/lib/image-processing');
    expect(typeof actual.createWorkspaceState).toBe('function');
    expect(typeof actual.runBatch).toBe('function');
    expect(typeof actual.enqueueBatch).toBe('function');
    expect(typeof actual.retryFailed).toBe('function');
    expect(typeof actual.normalizeCompressionOptions).toBe('function');
    expect(typeof actual.FORMAT_DEFAULTS).toBe('object');
    expect(typeof actual.createImageFile).toBe('function');
  });
});
