import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ATTACK_EFFECTS,
  EFFECT_FPS,
  effectFile,
  type EffectId,
  EFFECTS,
  GESTURE_PAUSE_MS,
} from '../data/effects';
import sheets from '../data/effectSheets.json';
import type { Bitmap } from '../src/core/art/pixels';
import { drawEffect } from './gen-effects';
import { decodePng } from './png';

/** bun and Node round sines differently: a particle in a thousand lands a pixel away. */
const STRAY_SHARE = 1 / 10_000;
/** The longest take over a second alone: enough for a busy machine. */
const DRAWING_MS = 30_000;

const pixels = ({ data }: Bitmap): Uint32Array => new Uint32Array(data.slice().buffer);

describe.each(Object.keys(EFFECTS) as EffectId[])('the effect of %s (#326)', (id) => {
  it(
    'is what the code draws (run `bun run effects:gen` if not)',
    async () => {
      const { image, sheet } = await drawEffect(id);
      expect(sheets[id]).toEqual(sheet);
      const committed = pixels(decodePng(readFileSync(`public/${effectFile(id)}`)));
      const drawn = pixels(image);
      expect(committed.length).toBe(drawn.length);
      const strays = drawn.filter((pixel, i) => pixel !== committed[i]).length;
      expect(strays).toBeLessThanOrEqual(drawn.length * STRAY_SHARE);
    },
    DRAWING_MS,
  );

  it.skipIf(EFFECTS[id].loop === true)('dies down before it goes', () => {
    const { width, height, frames } = sheets[id];
    const image = decodePng(readFileSync(`public/${effectFile(id)}`));
    const sheet = pixels(image);
    const drawn = Array.from({ length: frames }, (_, frame) => {
      const left = (frame % (image.width / width)) * width;
      const top = Math.floor(frame / (image.width / width)) * height;
      let count = 0;
      for (let y = top; y < top + height; y++)
        for (let x = left; x < left + width; x++) if (sheet[y * image.width + x] !== 0) count++;
      return count;
    });
    expect(frames).toBe(Math.round(EFFECTS[id].seconds * EFFECT_FPS));
    expect(drawn.at(-1)).toBeLessThan(Math.max(...drawn) * 0.12);
  });
});

it.each(Object.entries(ATTACK_EFFECTS))(
  '%s lands within the pause after a gesture, and before its own end',
  (_, { hitMs, seconds }) => {
    expect(hitMs).toBeLessThanOrEqual(GESTURE_PAUSE_MS);
    expect(hitMs).toBeLessThan(seconds * 1000);
  },
);
