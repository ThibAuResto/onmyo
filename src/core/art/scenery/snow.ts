/** The first snow (#305): laid on what already stands, so each thing keeps its shape and its place. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { Figure, limb, type Point } from '../figure';
import { hash, noise } from '../noise';
import { createBitmap, parseHex, type Bitmap } from '../pixels';
import { ramp } from '../sculpt';
import type { Drawn } from './buildings';
import { BARK } from './plants';

const SNOW = ramp(...P.snow);
const [SHADE, SOFT, , BRIGHT] = SNOW;

/** A crust on everything that has the sky above it, `depth` px thick at most, under its own outline. */
export function snowed({ image, ...rest }: Drawn, depth = 4): Drawn {
  const { width, height } = image;
  const data = new Uint8ClampedArray(image.data);
  const solid = (x: number, y: number): boolean =>
    x >= 0 && x < width && y >= 0 && y < height && (image.data[(y * width + x) * 4 + 3] ?? 0) > 0;
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      if (!solid(x, y) || solid(x, y - 1)) continue;
      const thick = 1 + Math.round(noise(x, y, 5, 71) * depth);
      for (let i = 1; i <= thick && solid(x, y + i + 1); i++)
        data.set([...((i === thick ? SOFT : BRIGHT) ?? [0, 0, 0]), 255], ((y + i) * width + x) * 4);
    }
  }
  return { image: { width, height, data }, ...rest };
}

/** A tree without its leaves, snow along its branches. */
export function bareTree(width: number, height: number, seed: number): Bitmap {
  const f = new Figure(width, height, parseHex(P.hairCopper[0]));
  const branch = ([x, y]: Point, angle: number, long: number, r: number, left: number): void => {
    const to: Point = [x + Math.cos(angle) * long, y - Math.sin(angle) * long];
    f.part(BARK, [limb([x, y], r, to, r * 0.7)], { light: 1, shade: Math.round(r * 0.6) });
    if (left === 0) return;
    for (const side of [-1, 1, ...(left > 1 ? [0] : [])]) {
      const turn = 0.36 + hash(left * 7 + side, Math.round(x), seed) * 0.34;
      const shorter = 0.62 + hash(Math.round(y), side + 3, seed) * 0.16;
      branch(to, angle + side * turn, long * shorter, r * 0.66, left - 1);
    }
  };
  branch([width / 2, height - 3], Math.PI / 2, height * 0.33, width * 0.055, 4);
  f.outline();
  return snowed({ image: f.image, panes: [] }, 2).image;
}

/** A drift across a path, up to the knee. */
export function drift(): Bitmap {
  const f = new Figure(132, 40, SHADE ?? [0, 0, 0]);
  f.fill((x, y) => {
    const mound = Math.sin((x / 131) * Math.PI) ** 0.4 * 26 + noise(x, 1, 22, 72) * 10;
    const up = 39 - y;
    if (up > mound) return null;
    const lit = up / Math.max(1, mound) + (noise(x, y, 9, 73) - 0.5) * 0.5;
    return SNOW[lit > 0.7 ? 3 : lit > 0.35 ? 2 : 1] ?? null;
  });
  return f.outline().image;
}

/** Where a breath has thawed the snow: a round of dark, wet stone. */
export function melted(): Bitmap {
  const f = new Figure(22, 16, SHADE ?? [0, 0, 0]);
  const wet = ramp(P.stone[1], P.stone[2], P.paving[0]);
  f.fill((x, y) => {
    const d =
      Math.hypot((x + 0.5 - 11) / 9.5, (y + 0.5 - 8) / 6.4) + (noise(x, y, 4, 74) - 0.5) * 0.2;
    return d > 1 ? null : (wet[d > 0.82 ? 2 : noise(x, y, 5, 75) > 0.55 ? 1 : 0] ?? null);
  });
  return f.outline().image;
}

/** A bank of mist laid on the ground: thick at the foot, torn at the top, see-through. */
export function mistBank(): Bitmap {
  const image = createBitmap(256, 128);
  const pale = SNOW[2] ?? [0, 0, 0];
  const light = BRIGHT ?? pale;
  for (let y = 0; y < image.height; y++)
    for (let x = 0; x < image.width; x++) {
      const sides = Math.sin(((x + 0.5) / image.width) * Math.PI) ** 0.6;
      const up = 1 - y / image.height;
      const cloud = noise(x * 0.6, y * 1.6, 26, 76) * 0.7 + noise(x, y * 2, 9, 77) * 0.3;
      const thick = sides * (1.25 - up * 1.1) + (cloud - 0.5) * 0.9;
      if (thick <= 0.12) continue;
      // Steps, not a slide: the same flat tones as the rest.
      const alpha = Math.min(4, Math.ceil(thick * 4)) * 56;
      image.data.set([...(cloud > 0.56 ? light : pale), alpha], (y * image.width + x) * 4);
    }
  return image;
}

/** What the snow leaves of the tall grass: a few dry blades. */
export function tuft(): Bitmap {
  const f = new Figure(32, 32, parseHex(P.tea[1]));
  for (const [x, y, lean] of [
    [9, 20, -3],
    [12, 21, 2],
    [21, 14, 3],
    [24, 27, -2],
  ] as const)
    f.part(ramp(P.tea[1], P.straw[0], P.straw[1]), [limb([x, y], 1, [x + lean, y - 7], 0.8)], {
      light: 0,
      shade: 0,
    });
  return f.image;
}
