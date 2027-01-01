/**
 * Draws what stands on the maps, and the ground of each zone (#235):
 * public/assets/gen/scenery.png with data/maps/scenery.json (where each drawing
 * is in it; `<key>-lit` is what shines in it at night), and public/assets/gen/ground-<zone>.png,
 * with one more for each season that changes it (data/seasons.ts).
 * Usage: bun run scenery:gen
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { LANTERN_DEFAULTS, WINDOW_GLOW, WINDOW_HALO } from '../data/lighting';
import { PLANS } from '../data/maps/plans';
import type { ZoneKey } from '../data/maps/zones';
import { groundOf, wornIn, zonesIn, type Season } from '../data/seasons';
import { createBitmap, type Bitmap } from '../src/core/art/pixels';
import { groundImage, groundKinds } from '../src/core/art/scenery/ground';
import { PAINTERS, WALL_MASKS } from '../src/core/art/scenery/index';
import { gardenWall } from '../src/core/art/scenery/stones';
import type { Drawn } from '../src/core/art/scenery/buildings';
import { layOut, litFrame, type AtlasFrame } from '../src/core/world/scenery';
import { TILE } from '../src/core/scale';
import type { Way } from '../src/core/world/route';
import { parseDoors, parseWilds } from '../src/core/world/zone';
import type { WildHome } from '../src/story/whereabouts';
import { encodePng, within256 } from './png';

const GEN = 'public/assets/gen';
const ATLAS_WIDTH = 1024;

/** Rows of drawings, the tallest first, a transparent pixel between them. Two alike share one place. */
function pack(drawings: readonly (readonly [string, Bitmap])[]): {
  readonly image: Bitmap;
  readonly frames: Record<string, AtlasFrame>;
} {
  const frames: Record<string, AtlasFrame> = {};
  /** Where each picture went: the same windows shine under the snow. */
  const placed = new Map<string, AtlasFrame>();
  let [x, y, row] = [1, 1, 0];
  const sorted = [...drawings].sort(([a, p], [b, q]) => q.height - p.height || (a < b ? -1 : 1));
  for (const [key, image] of sorted) {
    const picture = `${image.width}:${Buffer.from(image.data).toString('base64')}`;
    const twin = placed.get(picture);
    if (twin !== undefined) {
      frames[key] = twin;
      continue;
    }
    if (x + image.width + 1 > ATLAS_WIDTH) {
      x = 1;
      y += row + 1;
      row = 0;
    }
    const frame = { x, y, width: image.width, height: image.height };
    frames[key] = frame;
    placed.set(picture, frame);
    row = Math.max(row, image.height);
    x += image.width + 1;
  }
  const atlas = createBitmap(ATLAS_WIDTH, y + row + 1);
  for (const [key, image] of sorted) {
    const frame = frames[key];
    if (frame === undefined) continue;
    for (let line = 0; line < image.height; line++) {
      const from = line * image.width * 4;
      atlas.data.set(
        image.data.subarray(from, from + image.width * 4),
        ((frame.y + line) * ATLAS_WIDTH + frame.x) * 4,
      );
    }
  }
  return { image: atlas, frames };
}

/** What shines in a drawing at night, alone: its lit panes with a rim of light. */
function shining({ image, panes }: Drawn): Bitmap | null {
  if (panes.length === 0) return null;
  const lit = createBitmap(image.width, image.height);
  const glow = [WINDOW_GLOW >> 16, (WINDOW_GLOW >> 8) & 255, WINDOW_GLOW & 255];
  const paint = (x0: number, y0: number, w: number, h: number, alpha: number): void => {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) lit.data.set([...glow, alpha], (y * lit.width + x) * 4);
    }
  };
  for (const [x, y, w, h] of panes)
    paint(x - 1, y - 1, w + 2, h + 2, Math.round(WINDOW_HALO * 255));
  for (const [x, y, w, h] of panes) paint(x, y, w, h, 255);
  return lit;
}

const SEASONS = [
  'spring',
  'summer',
  'autumn',
  'winter',
  'lateSpring',
  'drought',
  'heldAutumn',
] as const satisfies readonly Season[];

interface TiledLayer {
  readonly name: string;
  readonly objects?: readonly unknown[];
}

/** What of the maps the game must know without loading them: where its wild creatures live, and its doors. */
function whereabouts(): { readonly wilds: readonly WildHome[]; readonly ways: readonly Way[] } {
  const maps = (Object.keys(PLANS) as ZoneKey[]).map((zone) => {
    const { layers } = JSON.parse(readFileSync(`data/maps/${zone}.tmj`, 'utf8')) as {
      readonly layers: readonly TiledLayer[];
    };
    const of = (layer: string) => layers.find(({ name }) => name === layer)?.objects ?? [];
    return { zone, wilds: parseWilds(of('wilds'), TILE), doors: parseDoors(of('doors'), TILE) };
  });
  return {
    wilds: maps.flatMap(({ zone, wilds }) =>
      wilds.map(({ name, species, since }) => ({ zone, name, species, since })),
    ),
    ways: maps.flatMap(({ zone, doors }) =>
      [...new Set(doors.map(({ to }) => to))]
        .filter((to) => to !== zone)
        .map((to) => ({ zone, to })),
    ),
  };
}

/** Every file this script writes, by path. */
export function sceneryFiles(): ReadonlyMap<string, Buffer> {
  const drawings = Object.entries(PAINTERS).flatMap(([key, paint]): [string, Bitmap][] => {
    const drawn = paint();
    const lit = shining(drawn);
    return [
      [key, drawn.image],
      ...(lit === null ? [] : [[litFrame(key), lit] as [string, Bitmap]]),
    ];
  });
  const walls = Array.from({ length: WALL_MASKS }, (_, mask): [string, Bitmap] => [
    `wall${mask}`,
    gardenWall(mask),
  ]);
  const { image, frames } = pack([...drawings, ...walls]);
  const files = new Map<string, Buffer>([
    [`${GEN}/scenery.png`, encodePng(image)],
    ['data/maps/whereabouts.json', Buffer.from(`${JSON.stringify(whereabouts())}\n`)],
    ['data/maps/scenery.json', Buffer.from(`${JSON.stringify(frames)}\n`)],
  ]);
  for (const zone of Object.keys(PLANS) as ZoneKey[]) {
    // Its ways are the same in every season: worked out once.
    let kinds: ReturnType<typeof groundKinds> | undefined;
    for (const season of SEASONS) {
      const drawn =
        season === 'spring' ? wornIn(zone, season) === season : zonesIn(season).includes(zone);
      if (!drawn) continue;
      const scenery = layOut(PLANS[zone], frames, LANTERN_DEFAULTS, season);
      kinds ??= groundKinds(scenery);
      files.set(
        `${GEN}/${groundOf(zone, season)}.png`,
        encodePng(within256(groundImage(scenery, season, kinds))),
      );
    }
  }
  return files;
}

if (import.meta.main) {
  for (const [path, bytes] of sceneryFiles()) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, bytes);
    console.log(`${path}: ${(bytes.length / 1024).toFixed(0)} kB`);
  }
}
