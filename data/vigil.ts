import type { CaptureMethod, SpeciesDef } from '../src/core/combat/model';
import type { Direction, TilePoint } from '../src/core/movement/Walker';
import type { PostId } from '../src/core/vigil/vigil';
import type { SheetKey } from './characters';
import { SPECIES, type SpeciesId } from './combat/creatures';
import type { CrowdKind } from './crowds';
import type { Strength } from './duels';
import type { ZoneKey } from './maps/zones';
import type { Kept } from './story';

/** A post to hold (docs/year-6.md). Its places are points of the zone's `story` layer. */
export interface PostDef {
  /** Text key of its name. */
  readonly name: string;
  readonly zone: ZoneKey;
  /** Text key of where its scene is told from. */
  readonly place: string;
  /** Whoever watches there, as the story names them, and where they look. */
  readonly npc: string;
  readonly point: string;
  readonly facing: Direction;
  /** Someone of the school stands there when none of the player's does, a creature beside the team. */
  readonly holder: {
    readonly name: string;
    readonly sheet: Kept<SheetKey>;
    readonly species: SpeciesId;
    readonly method: Kept<CaptureMethod>;
  };
}

export const POSTS: Readonly<Record<PostId, PostDef>> = {
  gate: {
    name: 'vigil.post.gate',
    zone: 'outdoor',
    place: 'story.place.school',
    npc: 'watchGate',
    point: 'vigil-gate',
    facing: 'down',
    holder: {
      name: 'npc.mio.name',
      sheet: { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' },
      species: 'hayute',
      method: { beat: 'y2MioBind', yes: 'bind', no: 'tame' },
    },
  },
  wall: {
    name: 'vigil.post.wall',
    zone: 'outdoor',
    place: 'story.place.garden',
    npc: 'watchWall',
    point: 'vigil-wall',
    facing: 'left',
    holder: { name: 'npc.keeper.name', sheet: 'keeper', species: 'iwabe', method: 'tame' },
  },
  strand: {
    name: 'vigil.post.strand',
    zone: 'port',
    place: 'story.place.port',
    npc: 'watchStrand',
    point: 'vigil-strand',
    facing: 'down',
    holder: { name: 'npc.kiku.name', sheet: 'kiku', species: 'teruga', method: 'tame' },
  },
};

/** One of the bound that gets through at a post, one night. */
export interface AssaultDef {
  readonly kind: CrowdKind;
  readonly strength: Strength;
  /** Where it stands among the ranks, and the tile where it lands once the post gives. */
  readonly area: string;
  readonly lands: TilePoint;
  /** Where one from the next post comes to stand, and the way in for one that wakes. */
  readonly joins: TilePoint;
  readonly home: TilePoint;
  /** Untied, it wakes and comes to the good side of the wall, or sits there, eyes open. */
  readonly then: 'wakes' | 'sits';
}

/** What a post that gave adds to those of the nights after, whole: they are closer. */
export const CLOSER = 0.03;

export const ASSAULTS: Readonly<Record<PostId, AssaultDef>> = {
  gate: {
    kind: 'okuro',
    strength: { hp: 145, attack: 24, defense: 9 },
    area: 'vigil-gate-one',
    lands: { x: 22, y: 26 },
    joins: { x: 20, y: 26 },
    home: { x: 22, y: 21 },
    then: 'wakes',
  },
  wall: {
    kind: 'obiko',
    strength: { hp: 155, attack: 25, defense: 9 },
    area: 'vigil-wall-one',
    lands: { x: 15, y: 21 },
    joins: { x: 14, y: 19 },
    home: { x: 16, y: 16 },
    then: 'sits',
  },
  strand: {
    kind: 'taruhi',
    strength: { hp: 160, attack: 28, defense: 9 },
    area: 'vigil-strand-one',
    lands: { x: 15, y: 12 },
    joins: { x: 13, y: 10 },
    home: { x: 16, y: 9 },
    then: 'wakes',
  },
};

/** Its HP against a team of one to four, of those it has against a whole one: the shiki alone can hold a post. */
export const HP_BY_TEAM = [0.42, 0.45, 0.75, 1] as const;

/** The one fought at a post by a team of so many, once so many posts have given. */
export function assailant(post: PostId, team: number, lost: number): SpeciesDef {
  const { kind, strength } = ASSAULTS[post];
  const more = 1 + CLOSER * lost;
  const share = HP_BY_TEAM[Math.min(team, HP_BY_TEAM.length) - 1] ?? 1;
  return {
    ...SPECIES[kind],
    ...strength,
    hp: Math.round(strength.hp * share * more),
    attack: strength.attack * more,
  };
}

/** What the act of a post plays (src/scenes/acts/vigil.ts). */
export const VIGIL_ACT = {
  waitMs: 900,
  /** The gate, or the ground, shakes that many times before it gives. */
  pushes: { times: 3, px: 3, everyMs: 600, shake: { shake: 0.0015, ms: 300 } },
  /** How far under the tile where it lands the camera looks, in tiles. */
  look: { down: 2, ms: 600 },
  /** The one that gets through, over the wall: how high, how long. */
  leap: { px: 26, ms: 520 },
  knot: { y: 6 },
  /** It shakes, then goes in. */
  tremble: { px: 1, everyMs: 60, times: 14 },
  speed: 3.5,
  joinsMs: 500,
} as const;
