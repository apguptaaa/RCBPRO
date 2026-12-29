import { IMAGE_MAX_DIMENSIONS, formatBytes, optimizeImageForUpload } from './image-optimizer';

describe('image-optimizer', () => {
  it('formats byte sizes cleanly', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(142 * 1024)).toBe('142 KB');
    expect(formatBytes(2.4 * 1024 * 1024)).toBe('2.4 MB');
  });

  it('uses target-appropriate max dimensions', () => {
    expect(IMAGE_MAX_DIMENSIONS.banner).toBe(1600);
    expect(IMAGE_MAX_DIMENSIONS.product).toBe(1200);
    expect(IMAGE_MAX_DIMENSIONS.review).toBe(400);
  });

  it('leaves animated GIF uploads untouched', async () => {
    const gif = new File([new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])], 'cake.gif', {
      type: 'image/gif'
    });

    const result = await optimizeImageForUpload(gif, { maxDimension: 1200 });
    expect(result.file).toBe(gif);
    expect(result.originalBytes).toBe(gif.size);
    expect(result.optimizedBytes).toBe(gif.size);
    expect(result.format).toBe('image/gif');
  });
});
