import {
  ImageProcessingError,
  compressionError,
  conversionError,
  errorReason,
  throwSameSourceTarget,
  throwUnsupportedFormat,
} from '@/lib/image-processing/errors';

describe('T3.3 unified error semantics', () => {
  it('builds a consistent compression error message', () => {
    expect(compressionError('PNG', 'boom')).toBe('PNG compression failed: boom');
  });

  it('builds a consistent conversion error message', () => {
    expect(conversionError('png', 'jpg', 'boom')).toBe(
      'Conversion from png to jpg failed: boom',
    );
  });

  it('throwUnsupportedFormat throws an ImageProcessingError', () => {
    expect(() => throwUnsupportedFormat('heic')).toThrow(ImageProcessingError);
    expect(() => throwUnsupportedFormat('heic')).toThrow('Unsupported format: heic');
  });

  it('throwSameSourceTarget throws a stable message', () => {
    expect(() => throwSameSourceTarget()).toThrow(
      'Source and target formats cannot be the same',
    );
  });

  it('ImageProcessingError captures Name and cause', () => {
    const cause = new Error('underlying');
    const err = new ImageProcessingError('outer', cause);
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe('ImageProcessingError');
    expect(err.cause).toBe(cause);
  });

  it('errorReason extracts a readable reason from Error, else Unknown error', () => {
    expect(errorReason(new Error('x y'))).toBe('x y');
    expect(errorReason('raw string')).toBe('Unknown error');
    expect(errorReason(undefined)).toBe('Unknown error');
  });
});
