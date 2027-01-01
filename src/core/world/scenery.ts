/**
 * A zone's plan (#235) made into places: which tiles block, what stands where,
 * its lights and its lit windows. Pure: the scene only shows it, and the maps'
 * tests walk on it.
 */
import { PROPS, type FireLook, type PropDef, type PropKey } from '../../../data/maps/props';
import { isDry, SEASON_LOOKS, type Season } from '../../../data/seasons';
import { hash } from '../art/noise';
import type { Lantern, LanternLook } from '../lighting/lanterns';
import { TILE } from '../scale';

/** The letters of a plan's rows. */
const LETTERS = {
  '.': 'grass',
  ',': 'tallGrass',
  '#': 'forest',
  B: 'bamboo',
  ':': 'earth',
  '=': 'paving',
  o: 'gravel',
  m: 'moss',
  W: 'wall',
  '~': 'pond',
  p: 'paddy',
  r: 'rice',
  u: 'mud',
  T: 'terrace',
  s: 'sea',
  d: 'sand',
  z: 'surf',
  e: 'seabed',
  // Year 6: the bottom of the sea, dry; what grew on it; what is left of the water; the crack, and where it can be crossed.
  k: 'seaFloor',
  K: 'kelp',
  a: 'saltPool',
  x: 'chasm',
  X: 'span',
  i: 'ice',
  h: 'hotSpring',
  Q: 'quayWall',
  H: 'pier',
  // Year 7: the hill behind the door, and the sky all round it.
  y: 'whiteGrass',
  n: 'night',
  ' ': 'void',
  P: 'plaster',
  S: 'window',
  F: 'screen',
  t: 'tatami',
  w: 'boards',
  c: 'carpet',
} as const;
type Letter = keyof typeof LETTERS;
export type Terrain = (typeof LETTERS)[Letter];

const BLOCKING: ReadonlySet<Terrain> = new Set<Terrain>([
  'forest',
  'bamboo',
  'wall',
  'pond',
  'paddy',
  'terrace',
  'sea',
  'surf',
  'hotSpring',
  'kelp',
  'saltPool',
  'chasm',
  'quayWall',
  'night',
  'void',
  'plaster',
  'window',
  'screen',
]);

export interface Plan {
  /** One letter a tile. */
  readonly rows: readonly string[];
  /** What stands there: its key, then the tile of its foot's bottom left corner. */
  readonly props: readonly (readonly [key: PropKey, x: number, y: number])[];
  /** The rows of its sea one can walk on in the drought of year 6, the first and the last: bare mud. */
  readonly dried?: readonly [number, number];
  /** What floats in it, and where the bottom stopped it then. */
  readonly aground?: readonly [prop: PropKey, x: number, y: number];
}

/** Where a drawing is in the atlas. Written by `bun run scenery:gen`. */
export interface AtlasFrame {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** The drawing of what shines in another one at night. */
export const litFrame = (frame: string): string => `${frame}-lit`;

/** A prop of a plan by its key and place: the same in every season. */
export const propId = (key: string, x: number, y: number): string => `${key}@${x},${y}`;

/** A thing on the map, in world px. */
interface Placed {
  /** Which prop it is, whatever it wears: `propId`. */
  readonly id: string;
  /** Its drawing in the atlas. */
  readonly frame: string;
  /** Top left corner of the drawing. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Who is in front: the same scale as walkers, the middle of their tile. */
  readonly depth: number;
  /** The lowest row of its foot. */
  readonly row: number;
  /** Tall enough to hide who is behind it. */
  readonly hides: boolean;
  /** The drawing of what shines in it at night, laid over it; null if nothing does. */
  readonly lit: string | null;
  /** Where a fire burns in it, on the map; null if none does. */
  readonly fire: { readonly x: number; readonly y: number; readonly look: FireLook } | null;
}

export interface Scenery {
  readonly width: number;
  readonly height: number;
  terrain(x: number, y: number): Terrain;
  blocks(x: number, y: number): boolean;
  /** Something that stands lower on the map hides most of this tile. */
  hides(x: number, y: number): boolean;
  readonly placed: readonly Placed[];
  readonly lights: readonly Lantern[];
}

interface Standing {
  readonly frame: string;
  readonly def: PropDef;
  readonly x: number;
  readonly y: number;
  /** Moves a tree off the grid, in px, so a wood does not look planted. */
  readonly shift?: number;
}

export function layOut(
  plan: Plan,
  atlas: Readonly<Record<string, AtlasFrame>>,
  look: LanternLook,
  season: Season = 'spring',
  /** What has gone out, by `propId`: it stands there, and gives no light. */
  out: ReadonlySet<string> = new Set(),
): Scenery {
  const height = plan.rows.length;
  const width = plan.rows[0]?.length ?? 0;
  for (const [y, row] of plan.rows.entries()) {
    if (row.length !== width) throw new Error(`Row ${y} of the plan is ${row.length} wide`);
  }
  const terrain = (x: number, y: number): Terrain => {
    const letter =
      plan.rows[Math.max(0, Math.min(height - 1, y))]?.[Math.max(0, Math.min(width - 1, x))];
    if (letter === undefined || !Object.hasOwn(LETTERS, letter)) {
      throw new Error(`Unknown letter "${letter}" at ${x},${y}`);
    }
    return LETTERS[letter as Letter];
  };

  const blocked = new Set<number>();
  const taken = new Set<number>();
  const standing: Standing[] = [];
  const { aground } = plan;
  const props =
    aground !== undefined && isDry(season)
      ? plan.props.map((prop) => (prop[0] === aground[0] ? aground : prop))
      : plan.props;
  for (const [key, x, y] of props) {
    const def: PropDef = PROPS[key];
    standing.push({ frame: key, def, x, y });
    def.foot.forEach((row, j) => {
      [...row].forEach((cell, i) => {
        const at = (y - def.foot.length + 1 + j) * width + x + i;
        taken.add(at);
        if (cell === '#') blocked.add(at);
      });
    });
  }
  const [bare, last] = (isDry(season) ? plan.dried : undefined) ?? [height, -1];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const kind = terrain(x, y);
      const dry = (kind === 'sea' || kind === 'surf') && y >= bare && y <= last;
      if (BLOCKING.has(kind) && !dry) blocked.add(y * width + x);
      if (!taken.has(y * width + x)) standing.push(...growing(terrain, x, y));
    }
  }

  const placed = standing
    .map((one) => place(one, dressed(one, season), atlas))
    .map((one) => (out.has(one.id) ? { ...one, lit: null } : one))
    .sort((a, b) => a.depth - b.depth);
  const tall = placed.filter((p) => p.hides);
  return {
    width,
    height,
    terrain,
    blocks: (x, y) => x < 0 || y < 0 || x >= width || y >= height || blocked.has(y * width + x),
    hides: (x, y) => {
      const middle = { x: (x + 0.5) * TILE, y: (y + 0.5) * TILE };
      return tall.some(
        (p) =>
          p.row > y &&
          middle.x > p.x + p.width * 0.15 &&
          middle.x < p.x + p.width * 0.85 &&
          middle.y > p.y + TILE / 4,
      );
    },
    placed,
    lights: standing.flatMap(({ frame, def, x, y }): Lantern[] =>
      def.light === undefined || out.has(propId(frame, x, y))
        ? []
        : [
            {
              ...look,
              x: (x + (def.foot[0]?.length ?? 1) / 2) * TILE,
              y: (y + 1) * TILE - def.light,
            },
          ],
    ),
  };
}

/** The drawing a thing takes in a season: it stands, blocks and hides the same. */
function dressed({ frame, x, y }: Standing, season: Season): string {
  const looks = (SEASON_LOOKS[season] as Partial<Record<string, readonly string[]>>)[frame];
  return looks?.[Math.floor(hash(x, y, 13) * looks.length)] ?? frame;
}

/** What grows on a tile by itself: the trees of a wood, tall grass, a flower here and there. */
function growing(terrain: (x: number, y: number) => Terrain, x: number, y: number): Standing[] {
  const kind = terrain(x, y);
  const one = (frame: PropKey, shift = 0): Standing[] => [
    { frame, def: PROPS[frame], x, y, shift },
  ];
  const roll = hash(x, y, 11);
  switch (kind) {
    case 'forest': {
      const wood = (dx: number, dy: number): boolean => terrain(x + dx, y + dy) === 'forest';
      // Low trees where one walks right behind: a tall one would hide them. Moss is for getting lost in.
      const low = [-1, -2, -3].some((dy) => !wood(0, dy) && terrain(x, y + dy) !== 'moss');
      if (low)
        return one(roll < 0.5 ? 'cedar3' : 'cedar4', Math.round((hash(x, y, 12) - 0.5) * 10));
      const lonely = !wood(-1, 0) && !wood(1, 0);
      if ((x + y) % 2 !== 0 && !lonely) return [];
      return one(
        roll < 0.4 ? 'cedar0' : roll < 0.7 ? 'cedar1' : 'cedar2',
        Math.round((hash(x, y, 12) - 0.5) * 12),
      );
    }
    case 'bamboo':
      return one(roll < 0.5 ? 'bamboo0' : 'bamboo1', Math.round((hash(x, y, 12) - 0.5) * 10));
    case 'tallGrass':
      return one(roll < 0.5 ? 'reeds0' : 'reeds1');
    case 'sand':
    case 'seabed':
      return roll < 0.03 ? one('shells') : [];
    case 'seaFloor':
      return roll < 0.035 ? one('shells') : [];
    case 'kelp': {
      // Stumps where one walks right behind: the tall ones would hide them.
      const low = [-1, -2, -3].some((dy) => terrain(x, y + dy) !== 'kelp');
      if (low) return one('kelp2', Math.round((hash(x, y, 12) - 0.5) * 12));
      if ((x + y) % 2 !== 0) return [];
      return one(roll < 0.5 ? 'kelp0' : 'kelp1', Math.round((hash(x, y, 12) - 0.5) * 14));
    }
    case 'rice':
      return one(roll < 0.5 ? 'rice0' : 'rice1');
    case 'wall': {
      const goesOn = (dx: number, dy: number): boolean => terrain(x + dx, y + dy) === 'wall';
      const mask =
        (goesOn(0, -1) ? 1 : 0) |
        (goesOn(1, 0) ? 2 : 0) |
        (goesOn(0, 1) ? 4 : 0) |
        (goesOn(-1, 0) ? 8 : 0);
      return [{ frame: `wall${mask}`, def: { foot: ['#'] }, x, y }];
    }
    case 'grass':
      if (roll < 0.035) return one('daisy');
      if (roll < 0.06) return one('bellflower');
      if (roll < 0.08) return one('spiderlily');
      return roll < 0.13 ? one('fern') : [];
    default:
      return [];
  }
}

function place(
  { frame: key, def, x, y, shift = 0 }: Standing,
  frame: string,
  atlas: Readonly<Record<string, AtlasFrame>>,
): Placed {
  const art = atlas[frame];
  if (art === undefined) throw new Error(`No drawing for "${frame}": run bun run scenery:gen`);
  const wide = def.foot[0]?.length ?? 1;
  const left = Math.round((x + wide / 2) * TILE - art.width / 2) + shift;
  const top = (y + 1) * TILE - art.height;
  const middle = (y + 0.5) * TILE;
  const flat = def.flat === true;
  return {
    id: propId(key, x, y),
    frame,
    x: left,
    y: top,
    width: art.width,
    height: art.height,
    // Whoever stands on its own row is in front of it, but for what one wades in.
    depth: flat ? 0 : def.wade === true ? middle + 1 : middle - 1,
    row: y,
    hides: !flat && def.open !== true,
    lit: Object.hasOwn(atlas, litFrame(frame)) ? litFrame(frame) : null,
    fire:
      def.fire === undefined
        ? null
        : { x: left + def.fire.x, y: top + def.fire.y, look: def.fire.look ?? 'fire' },
  };
}
