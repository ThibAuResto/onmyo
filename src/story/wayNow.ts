import whereabouts from '../../data/maps/whereabouts.json';
import { zoneSince, type ZoneKey } from '../../data/maps/zones';
import { TRACES } from '../../data/traces';
import type { TilePoint } from '../core/movement/Walker';
import { doorsTo, wayTo } from '../core/world/route';
import {
  doorAt,
  inArea,
  type Door,
  type Npc,
  type TileArea,
  type WildSpot,
} from '../core/world/zone';
import type { Progress } from '../progress/installProgress';
import { goalsNow, type Goal } from './goal';
import { heldAreas, heldBack } from './storyNow';

/** The zone as it stands now: who and what is in it, and where nobody walks. */
export interface Here {
  readonly zone: ZoneKey;
  readonly at: TilePoint;
  readonly places: ReadonlyMap<string, TileArea>;
  readonly npcs: readonly Pick<Npc, 'name' | 'tile'>[];
  readonly wilds: readonly Pick<WildSpot, 'name' | 'tile'>[];
  readonly doors: readonly Door[];
  readonly blocks: (x: number, y: number) => boolean;
  /** Where something taller hides the ground: another way is better. */
  readonly hides: (x: number, y: number) => boolean;
}

/** How many more tiles a way may take to stay in sight. */
const DETOUR = 6;

/** The walk from there to the nearest of these, in sight all along if it is not much longer. */
function walkTo({ at, hides }: Here, ends: readonly TilePoint[], blocks: Here['blocks']) {
  const shortest = wayTo(at, ends, blocks);
  if (shortest === null) return null;
  const clear = wayTo(at, ends, (x, y) => blocks(x, y) || hides(x, y));
  return clear !== null && clear.length <= shortest.length + DETOUR ? clear : shortest;
}

const tilesIn = ({ x, y, width, height }: TileArea): TilePoint[] =>
  Array.from({ length: width * height }, (_, i) => ({
    x: x + (i % width),
    y: y + Math.floor(i / width),
  }));

/** Where that goal is in the zone: nowhere when it has no place of its own there. */
function tilesOf({ npc, area, wild }: Goal, here: Here): readonly TilePoint[] {
  if (npc !== undefined) return here.npcs.filter((n) => n.name === npc).map(({ tile }) => tile);
  if (wild !== undefined) return here.wilds.filter((w) => w.name === wild).map(({ tile }) => tile);
  if (area === undefined) return [];
  const place = here.places.get(area);
  if (place !== undefined) return tilesIn(place);
  // Traces that Arawa shows: where they start.
  return TRACES.filter(({ zone, name }) => zone === here.zone && name === area).flatMap(
    ({ path: [first] }) =>
      first === undefined ? [] : [{ x: Math.floor(first[0]), y: Math.floor(first[1]) }],
  );
}

/** How far from what nobody can reach one may stop, in tiles: the ink runs further than that. */
const NEAR = 3;

/** The walk to the nearest of these in the zone, or as near as one gets. */
function wayIn(here: Here, goals: readonly Goal[], blocks: Here['blocks']) {
  const ends = goals.flatMap((goal) => tilesOf(goal, here));
  for (let off = 0; off <= NEAR; off++) {
    const around = ends.flatMap(({ x, y }) =>
      tilesIn({ x: x - off, y: y - off, width: 2 * off + 1, height: 2 * off + 1 }),
    );
    const free = off === 0 ? ends : around.filter((t) => !blocks(t.x, t.y));
    const way = walkTo(here, free, blocks);
    if (way !== null) return way;
  }
  return null;
}

/**
 * The walk to what the objective asks (#592), tile by tile from where the player stands: to the
 * nearest of it in this zone, else to the door that leads there. Null when there is none to show.
 */
export function wayNow(here: Here, progress: Progress): readonly TilePoint[] | null {
  const { zone, places, doors } = here;
  // No way goes through another door, nor where the player is held back.
  const shut = heldAreas(zone, places, progress);
  const blocks = (x: number, y: number): boolean =>
    here.blocks(x, y) ||
    shut.some((area) => inArea(area, { x, y })) ||
    doorAt(doors, { x, y }) !== null;
  const open = whereabouts.ways.filter(
    (way) =>
      zoneSince(way.to as ZoneKey) <= progress.year &&
      heldBack(way.zone as ZoneKey, way.to, progress) === null,
  );
  for (const goals of goalsNow(progress)) {
    const near = goals.filter((goal) => goal.zone === zone);
    if (near.length > 0) {
      const way = wayIn(here, near, blocks);
      if (way !== null) return way;
      continue;
    }
    const far = doorsTo([...new Set(goals.map((goal) => goal.zone))], open);
    const out = doors.flatMap(({ to, area }) => {
      const hops = far.get(to);
      const leads = open.some((way) => way.zone === zone && way.to === to);
      return leads && hops !== undefined ? [{ hops, tiles: tilesIn(area) }] : [];
    });
    for (const hops of [...new Set(out.map((door) => door.hops))].sort((a, b) => a - b)) {
      const ends = out.filter((door) => door.hops === hops).flatMap(({ tiles }) => tiles);
      const way = walkTo(here, ends, blocks);
      if (way !== null) return way;
    }
  }
  return null;
}
