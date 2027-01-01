import { describe, expect, it } from 'vitest';
import { createBitmap } from '../src/core/art/pixels';
import { decodePng, encodePng, trimPngHeight, within256 } from './png';

/** A PNG whose pixel (x, y) is red x, green y: rows stay tellable apart. */
function gradient(width: number, height: number): Buffer {
  const image = createBitmap(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) image.data.set([x, y, 0, 255], (y * width + x) * 4);
  }
  return encodePng(image);
}

describe('encodePng', () => {
  it('gives every pixel back, by a palette up to 256 colours and whole past them', () => {
    for (const [count, type] of [
      [256, 3],
      [257, 6],
    ] as const) {
      const image = createBitmap(count, 2);
      for (let p = 0; p < count * 2; p++) {
        const i = p % count;
        image.data.set([i & 255, i >> 8, 7, i % 3 === 0 ? i & 255 : 255], p * 4);
      }
      const png = encodePng(image);
      expect(png[25]).toBe(type);
      expect(decodePng(png)).toEqual(image);
    }
  });
});

describe('within256', () => {
  it('sends the rarest colours to the nearest that stays', () => {
    const image = createBitmap(300, 3);
    for (let p = 0; p < 900; p++) {
      // 256 colours seen twice or more, then 44 seen once, each a shade away from one of them.
      const i = p < 600 ? p % 256 : p - 600 < 44 ? p - 600 : 0;
      const rare = p >= 600 && p - 600 < 44;
      image.data.set([i, 0, rare ? 1 : 0, 255], p * 4);
    }
    const out = within256(image);
    expect(encodePng(out)[25]).toBe(3);
    expect([...out.data.subarray(643 * 4, 644 * 4)]).toEqual([43, 0, 0, 255]);
    expect(out.data.subarray(0, 600 * 4)).toEqual(image.data.subarray(0, 600 * 4));
  });

  it('leaves an image that fits as it is', () => {
    const image = createBitmap(16, 16);
    expect(within256(image)).toBe(image);
  });
});

describe('trimPngHeight', () => {
  it('drops the bottom rows down to a multiple of the step', () => {
    const { png, trimmed } = trimPngHeight(gradient(32, 37), 16);
    expect(trimmed).toBe(5);
    const image = decodePng(png);
    expect([image.width, image.height]).toEqual([32, 32]);
    expect([...image.data.subarray(0, 4)]).toEqual([0, 0, 0, 255]);
    const last = (31 * 32 + 31) * 4;
    expect([...image.data.subarray(last, last + 4)]).toEqual([31, 31, 0, 255]);
  });

  it('keeps an image already made of whole tiles as it is', () => {
    const source = gradient(16, 32);
    expect(trimPngHeight(source, 16)).toEqual({ png: source, trimmed: 0 });
  });

  it('rejects a width that is not whole tiles', () => {
    expect(() => trimPngHeight(gradient(20, 32), 16)).toThrow(/width 20 is not a multiple of 16/);
  });

  it('rejects an image shorter than one tile, rather than emptying it', () => {
    expect(() => trimPngHeight(gradient(16, 10), 16)).toThrow(/height 10 is under 16/);
  });
});
