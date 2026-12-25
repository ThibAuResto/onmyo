/**
 * Draws what each attack looks like on its target (#326), from the recipes of
 * data/effects.ts and the pixelfx library (scripts/vendor/pixelfx,
 * ADR 0014): sheets in public/assets/gen/effects/, their cuts in
 * data/effectSheets.json.
 * Usage: bun run effects:gen
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import {
  EFFECT_FPS,
  effectFile,
  EFFECTS,
  type EffectId,
  type EffectPart,
  type EffectRecipe,
} from '../data/effects';
import { type Bitmap, blit, createBitmap, parseHex, type Rgb } from '../src/core/art/pixels';
import { encodePng } from './png';
import { clearFrame, composite, createFrame, createFx } from './vendor/pixelfx/src/core/index.js';

/** The canvas everything is drawn on before the cut, and the target's feet on it. */
const STAGE = { width: 320, height: 260, x: 160, y: 200 };
/** How strong their glow is: over a day sky, a full one is a flat disc. */
const GLOW = 0.4;
/** Glow and smoke in flat steps, like the rest of the pixel art; the faintest go. */
const flatAlpha = (a: number): number => (a < 50 ? 0 : a < 115 ? 80 : a < 200 ? 150 : 255);

export interface EffectSheet {
  readonly width: number;
  readonly height: number;
  readonly frames: number;
  /** The target's feet in a frame. */
  readonly x: number;
  readonly y: number;
}

/** Cuts the pixel to the recipe's colours and to a few alphas. */
function flatten(rgba: Uint8ClampedArray, colors: readonly Rgb[]): void {
  const nearest = new Map<number, Rgb>();
  for (let i = 0; i < rgba.length; i += 4) {
    const [r = 0, g = 0, b = 0, a = 0] = rgba.subarray(i, i + 4);
    const alpha = flatAlpha(a);
    if (alpha === 0) {
      rgba.fill(0, i, i + 4);
      continue;
    }
    const key = (r << 16) | (g << 8) | b;
    let color = nearest.get(key);
    if (color === undefined) {
      const far = (c: Rgb): number =>
        2 * (c[0] - r) ** 2 + 4 * (c[1] - g) ** 2 + 3 * (c[2] - b) ** 2;
      color = colors.reduce((best, c) => (far(c) < far(best) ? c : best));
      nearest.set(key, color);
    }
    rgba.set([...color, alpha], i);
  }
}

const load = async (fx: string): Promise<object> => {
  const file = new URL(`vendor/pixelfx/src/fx/${fx}.js`, import.meta.url).href;
  return (await import(/* @vite-ignore */ file)) as object;
};

async function framesOf(recipe: EffectRecipe): Promise<Bitmap[]> {
  const colors = [...new Set(recipe.colors)].map(parseHex);
  const start = async (part: EffectPart) => {
    const { x = 0, y = 0, from = 0 } = part;
    const at = { x: STAGE.x + x, y: STAGE.y + y, light: GLOW };
    const fx = createFx(await load(part.fx), { ...part.options, ...at });
    if (from > 0) fx.update(from);
    return { fx, part };
  };
  const parts = await Promise.all(recipe.parts.map(start));
  const frame = createFrame(STAGE.width, STAGE.height);
  return Array.from({ length: Math.round(recipe.seconds * EFFECT_FPS) }, (_, i) => {
    clearFrame(frame);
    for (const { fx, part } of parts) {
      if (i / EFFECT_FPS < (part.delay ?? 0)) continue;
      if (i / EFFECT_FPS >= (part.until ?? Infinity)) fx.stop();
      fx.draw(frame);
      fx.update((part.speed ?? 1) / EFFECT_FPS);
    }
    const image = createBitmap(STAGE.width, STAGE.height);
    composite(frame, image.data as Uint8ClampedArray, null);
    flatten(image.data as Uint8ClampedArray, colors);
    return image;
  });
}

/** One effect's frames side by side, cut to what they use. */
export async function drawEffect(id: EffectId): Promise<{ image: Bitmap; sheet: EffectSheet }> {
  const frames = await framesOf(EFFECTS[id]);
  let [left, top, right, bottom] = [STAGE.width, STAGE.height, 0, 0];
  for (const { data } of frames) {
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] === 0) continue;
      const x = ((i - 3) / 4) % STAGE.width;
      const y = Math.floor((i - 3) / 4 / STAGE.width);
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + 1);
    }
  }
  const [width, height] = [right - left, bottom - top];
  const columns = Math.ceil(Math.sqrt((frames.length * height) / width));
  const image = createBitmap(columns * width, Math.ceil(frames.length / columns) * height);
  frames.forEach((frame, i) => {
    const at = { x: (i % columns) * width, y: Math.floor(i / columns) * height };
    blit(image, frame, at.x, at.y, { x: left, y: top, width, height });
  });
  const sheet = { width, height, frames: frames.length, x: STAGE.x - left, y: STAGE.y - top };
  return { image, sheet };
}

if (import.meta.main) {
  mkdirSync('public/assets/gen/effects', { recursive: true });
  const sheets: Partial<Record<EffectId, EffectSheet>> = {};
  let total = 0;
  for (const id of Object.keys(EFFECTS) as EffectId[]) {
    const { image, sheet } = await drawEffect(id);
    const png = encodePng(image);
    writeFileSync(`public/${effectFile(id)}`, png);
    sheets[id] = sheet;
    total += png.length;
    console.log(
      `${id}: ${sheet.width}×${sheet.height} × ${sheet.frames}, ${(png.length / 1024).toFixed(0)} kB`,
    );
  }
  writeFileSync('data/effectSheets.json', `${JSON.stringify(sheets, null, 2)}\n`);
  console.log(`total: ${(total / 1024).toFixed(0)} kB`);
}
