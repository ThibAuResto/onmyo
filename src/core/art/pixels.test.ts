import { describe, expect, it } from 'vitest';
import {
  type Bitmap,
  blit,
  borderColor,
  countColors,
  createBitmap,
  crop,
  opaqueBounds,
  parseHex,
  removeBackground,
  resizeMajority,
  resizeNearest,
  squareAround,
  toPalette,
} from './pixels';

const W: [number, number, number, number] = [255, 255, 255, 255];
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

describe('removeBackground', () => {
  it('clears the border-connected background and keeps the subject', () => {
    const image = bitmap([
      [W, W, W],
      [W, R, W],
      [W, W, W],
    ]);
    expect(rowsOf(removeBackground(image, 10))).toEqual([
      [_, _, _],
      [_, R, _],
      [_, _, _],
    ]);
  });

  it('keeps background-colored pixels enclosed by the subject', () => {
    const image = bitmap([
      [W, W, W, W, W],
      [W, R, R, R, W],
      [W, R, W, R, W],
      [W, R, R, R, W],
      [W, W, W, W, W],
    ]);
    const out = rowsOf(removeBackground(image, 10));
    expect(out[2]?.[2]).toEqual(W);
    expect(out[0]?.[0]).toEqual(_);
  });

  it('takes near-background colors within the tolerance', () => {
    const offWhite = [250, 250, 250, 255];
    const image = bitmap([[W, W, offWhite, R]]);
    expect(rowsOf(removeBackground(image, 10))).toEqual([[_, _, _, R]]);
    expect(rowsOf(removeBackground(image, 1))).toEqual([[_, _, offWhite, R]]);
  });

  it('ignores a logo in the top-left corner when picking the background', () => {
    const image = bitmap([
      [B, W, W, W],
      [W, W, R, W],
      [W, W, W, W],
    ]);
    const out = rowsOf(removeBackground(image, 10));
    expect(out[0]?.[1]).toEqual(_);
    expect(out[1]?.[2]).toEqual(R);
    expect(out[0]?.[0]).toEqual(B);
  });

  it('leaves the input untouched', () => {
    const image = bitmap([[W]]);
    removeBackground(image, 10);
    expect(rowsOf(image)).toEqual([[W]]);
  });
});

describe('opaqueBounds / squareAround', () => {
  it('finds the box around opaque pixels', () => {
    const image = bitmap([
      [_, _, _, _],
      [_, R, R, _],
      [_, _, _, _],
    ]);
    expect(opaqueBounds(image)).toEqual({ x: 1, y: 1, width: 2, height: 1 });
  });

  it('is null for a fully transparent image', () => {
    expect(opaqueBounds(bitmap([[_]]))).toBeNull();
  });

  it('squares a wide box, keeping its bottom edge', () => {
    expect(squareAround({ x: 10, y: 10, width: 4, height: 2 })).toEqual({
      x: 10,
      y: 8,
      width: 4,
      height: 4,
    });
  });

  it('squares a tall box, centered', () => {
    expect(squareAround({ x: 10, y: 10, width: 2, height: 4 })).toEqual({
      x: 9,
      y: 10,
      width: 4,
      height: 4,
    });
  });
});

describe('borderColor', () => {
  it('is the per-channel median of the border', () => {
    expect(borderColor(bitmap([[R, W, W, W]]))).toEqual([255, 255, 255]);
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

describe('crop', () => {
  it('copies a region and pads outside the image with transparency', () => {
    const image = bitmap([
      [R, B],
      [B, R],
    ]);
    expect(rowsOf(crop(image, { x: 1, y: -1, width: 2, height: 2 }))).toEqual([
      [_, _],
      [B, _],
    ]);
  });
});

describe('resizeNearest', () => {
  it('takes the pixel under each output pixel center', () => {
    const image = bitmap([
      [R, R, B, B],
      [R, R, B, B],
      [B, B, R, R],
      [B, B, R, R],
    ]);
    expect(rowsOf(resizeNearest(image, 2, 2))).toEqual([
      [R, B],
      [B, R],
    ]);
  });

  it('can upscale', () => {
    expect(rowsOf(resizeNearest(bitmap([[R, B]]), 4, 1))).toEqual([[R, R, B, B]]);
  });
});

describe('resizeMajority', () => {
  it('keeps the most common color of each block, even off-center', () => {
    const image = bitmap([
      [R, R, B, B],
      [R, B, B, B],
    ]);
    expect(rowsOf(resizeMajority(image, 2, 1))).toEqual([[R, B]]);
  });

  it('treats transparency as a color', () => {
    const image = bitmap([[_, _, R, _]]);
    expect(rowsOf(resizeMajority(image, 1, 1))).toEqual([[_]]);
  });
});

describe('toPalette', () => {
  const palette = [parseHex('#000000'), parseHex('#ff0000'), parseHex('#ffffff')];

  it('maps each pixel to its closest palette color', () => {
    const image = bitmap([
      [
        [200, 30, 20, 255],
        [10, 10, 10, 255],
        [240, 230, 250, 255],
      ],
    ]);
    expect(rowsOf(toPalette(image, palette))).toEqual([[R, [0, 0, 0, 255], W]]);
  });

  it('makes alpha all or nothing', () => {
    const image = bitmap([
      [
        [200, 0, 0, 100],
        [200, 0, 0, 200],
      ],
    ]);
    expect(rowsOf(toPalette(image, palette))).toEqual([[_, R]]);
  });

  it('rejects an empty palette', () => {
    expect(() => toPalette(bitmap([[R]]), [])).toThrow();
  });
});

describe('countColors', () => {
  it('counts distinct opaque colors only', () => {
    expect(countColors(bitmap([[R, R, B, _]]))).toBe(2);
  });
});
