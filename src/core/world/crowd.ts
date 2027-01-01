import {
  CROWD_FOLK,
  CROWD_KINDS,
  CROWD_SHEET,
  MARCH,
  PARTS,
  type CrowdKind,
} from '../../../data/crowds';
import { hash } from '../art/noise';
import type { Direction, TilePoint } from '../movement/Walker';
import { TILE } from '../scale';
import { wrapInto } from './snowfall';
import type { TileArea } from './zone';

/** One of a crowd: where its foot is, in px, and its frame of the crowd's image. */
export interface Standing {
  readonly x: number;
  readonly y: number;
  readonly frame: number;
}

const POSES = CROWD_SHEET.walk + CROWD_SHEET.bound.length;

/** The frame of a kind in a pose, facing that way. */
export const crowdFrame = (kind: number, facing: Direction, pose: number): number =>
  (kind * CROWD_SHEET.ways.length + CROWD_SHEET.ways.indexOf(facing)) * POSES + pose;

/** The same one, in the same pose, looking that way. */
export const facingFrame = (frame: number, facing: Direction): number =>
  crowdFrame(Math.floor(frame / (POSES * CROWD_SHEET.ways.length)), facing, frame % POSES);

const kindOf = (a: number, b: number): number => Math.floor(hash(a, b, 211) * CROWD_KINDS.length);
/** The row of someone among them. */
const folkOf = (a: number, b: number): number =>
  CROWD_KINDS.length + Math.floor(hash(a, b, 215) * CROWD_FOLK);

/** The tiles ranks stand on: every one of the areas that nothing else takes. */
export const rankTiles = (
  areas: readonly TileArea[],
  free: (x: number, y: number) => boolean,
): TilePoint[] =>
  areas.flatMap((area) =>
    Array.from({ length: area.width * area.height }, (_, i) => ({
      x: area.x + (i % area.width),
      y: area.y + Math.floor(i / area.width),
    })).filter(({ x, y }) => free(x, y)),
  );

/** Ranks of the bound, people among them or not: always the same one on the same tile. */
export const ranksOn = (tiles: readonly TilePoint[], facing: Direction, folk = false): Standing[] =>
  tiles.map(({ x, y }) => ({
    x: (x + 0.5) * TILE,
    y: (y + 0.5) * TILE,
    frame: crowdFrame(
      folk && hash(x, y, 216) < 0.5 ? folkOf(x, y) : kindOf(x, y),
      facing,
      CROWD_SHEET.walk + Math.floor(hash(x, y, 212) * CROWD_SHEET.bound.length),
    ),
  }));

/** One of the bound, of a chosen kind. */
export const apartOn = ({ x, y }: TilePoint, kind: CrowdKind, facing: Direction): Standing => ({
  x: (x + 0.5) * TILE,
  y: (y + 0.5) * TILE,
  frame: crowdFrame(CROWD_KINDS.indexOf(kind), facing, CROWD_SHEET.walk),
});

/** Those who march over an area, at that time: out by one end, back by the other. Fills `into`. */
export function marchAt(
  area: TileArea,
  count: number,
  facing: Direction,
  ms: number,
  into: { x: number; y: number; frame: number }[],
): void {
  const upright = facing === 'up' || facing === 'down';
  const way = facing === 'down' || facing === 'right' ? 1 : -1;
  const [wide, long] = upright ? [area.width, area.height] : [area.height, area.width];
  const lanes = Math.max(1, Math.floor((wide * TILE) / MARCH.lane));
  const ranks = Math.ceil(count / lanes);
  // Shoulder to shoulder, whatever the length of the road: the column wraps as a whole.
  const column = Math.max(long * TILE, ranks * MARCH.rank);
  const pose = Math.floor(ms / MARCH.rowMs) % CROWD_SHEET.walk;
  const gone = (ms / 1000) * MARCH.speed;
  const start = (upright ? area.y : area.x) * TILE;
  const side = (upright ? area.x : area.y) * TILE;
  for (let i = 0; i < count; i++) {
    const rank = Math.floor(i / lanes);
    const along = rank * MARCH.rank + (hash(i, 1, 213) - 0.5) * 10 + gone;
    const across = Math.round(
      side + ((i % lanes) + 0.5) * MARCH.lane + (hash(i, 2, 213) - 0.5) * 8,
    );
    const far = Math.round(wrapInto(start + way * along, start, column));
    const one = (into[i] ??= { x: 0, y: 0, frame: 0 });
    one.x = upright ? across : far;
    one.y = upright ? far : across;
    one.frame = crowdFrame(kindOf(i, 7), facing, pose);
  }
}

/**
 * How far aside one of them stands for whoever comes by, in px: across the way
 * they walk, to the side it is already on, and as far as they are near.
 */
export function asideFor(
  one: { readonly x: number; readonly y: number },
  by: { readonly x: number; readonly y: number },
  facing: Direction,
): { readonly x: number; readonly y: number } {
  const [dx, dy] = [one.x - by.x, one.y - by.y];
  const near = Math.max(0, 1 - Math.hypot(dx, dy) / PARTS.reach);
  if (near === 0) return { x: 0, y: 0 };
  const upright = facing === 'up' || facing === 'down';
  const off = upright ? dx : dy;
  // Right in the way: always to the same side.
  const side = Math.abs(off) > 2 ? Math.sign(off) : hash(one.x, one.y, 217) < 0.5 ? -1 : 1;
  const far = side * Math.min(1, near * 1.8) * PARTS.aside;
  return upright ? { x: far, y: 0 } : { x: 0, y: far };
}
