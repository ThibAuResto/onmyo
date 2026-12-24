import { describe, expect, it } from 'vitest';
import { type Bitmap, blit, createBitmap, parseHex } from './pixels';

const R: [number, number, number, number] = [255, 0, 0, 255];
const B: [number, number, number, number] = [0, 0, 255, 255];
const _: [number, number, number, number] = [0, 0, 0, 0];

/** Builds a bitmap from rows of RGBA pixels. */
function bitmap(rows: number[][][]): Bitmap {
  const height = rows.length;
  const width = rows[0]?.length ?? 0;
  const image = createBitmap(width, height);
  rows.flat().forEach((px, i) => image.data.set(px, i * 4));
  return image;
}

/** The bitmap back as rows of RGBA pixels. */
function rowsOf(image: Bitmap): number[][][] {
  return Array.from({ length: image.height }, (_y, y) =>
    Array.from({ length: image.width }, (_x, x) => {
      const at = (y * image.width + x) * 4;
      return [...image.data.subarray(at, at + 4)];
    }),
  );
}

describe('parseHex', () => {
  it('reads #rrggbb with or without the hash', () => {
    expect(parseHex('#be4a2f')).toEqual([0xbe, 0x4a, 0x2f]);
    expect(parseHex('FFFFFF')).toEqual([255, 255, 255]);
  });

  it('rejects anything else', () => {
    expect(() => parseHex('#fff')).toThrow();
  });
});

describe('blit', () => {
  it('copies a region in place and drops what falls outside', () => {
    const into = bitmap([
      [_, _],
      [_, _],
    ]);
    blit(into, bitmap([[R, B, R]]), 1, 1, { x: 1, y: 0, width: 2, height: 1 });
    expect(rowsOf(into)).toEqual([
      [_, _],
      [_, B],
    ]);
  });

  it('copies the whole image by default', () => {
    const into = bitmap([[_, _, _]]);
    blit(into, bitmap([[R, B]]), -1, 0);
    expect(rowsOf(into)).toEqual([[B, _, _]]);
  });
});
