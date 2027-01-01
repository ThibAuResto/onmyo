import type { CaptureMethod, SpeciesDef, StoryEnding } from '../src/core/combat/model';
import type { Direction, TilePoint } from '../src/core/movement/Walker';
import type { PostId } from '../src/core/vigil/vigil';
import type { SfxId } from './audio/sfx';
import type { SheetKey } from './characters';
import type { ClimaxId } from './climax';
import { SPECIES, type SpeciesId } from './combat/creatures';
import type { CrowdKind } from './crowds';
import type { DialogueId } from './dialogues';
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
    holder: { name: 'vigil.keeper', sheet: 'keeper', species: 'iwabe', method: 'tame' },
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

/** Where one of the bound gets through at a post. */
export interface AssaultDef {
  /** The tile where it lands once the post gives. */
  readonly lands: TilePoint;
  /** Where one from the next post comes to stand, and the way in for one that wakes. */
  readonly joins: TilePoint;
  readonly home: TilePoint;
}

export const ASSAULTS: Readonly<Record<PostId, AssaultDef>> = {
  gate: { lands: { x: 22, y: 26 }, joins: { x: 20, y: 26 }, home: { x: 22, y: 21 } },
  wall: { lands: { x: 15, y: 21 }, joins: { x: 14, y: 19 }, home: { x: 16, y: 16 } },
  strand: { lands: { x: 15, y: 12 }, joins: { x: 13, y: 10 }, home: { x: 16, y: 9 } },
};

/** What comes at a post, one night. */
export interface NightDef {
  readonly kind: CrowdKind;
  readonly strength: Strength;
  /** Where it stands among the ranks, and where they are: a little closer every night. */
  readonly area: string;
  readonly ranks: readonly string[];
  /** Untied, it wakes and comes to the good side of the wall, or sits there, eyes open. */
  readonly then: 'wakes' | 'sits';
  /** The climax that answers there, whichever way it ended: nothing if it never did. */
  readonly echo?: EchoedId;
}

/** The three nights (docs/year-6.md, step 7). The gate of the last one is no fight. */
export const NIGHTS = [
  {
    gate: {
      kind: 'okuro',
      strength: { hp: 145, attack: 24, defense: 9 },
      area: 'vigil-gate-one',
      ranks: ['vigil-gate-ranks', 'ranks-26'],
      then: 'wakes',
      echo: 'year1',
    },
    wall: {
      kind: 'obiko',
      strength: { hp: 155, attack: 25, defense: 9 },
      area: 'vigil-wall-one',
      ranks: ['vigil-wall-ranks', 'ranks-26'],
      then: 'sits',
    },
    strand: {
      kind: 'taruhi',
      strength: { hp: 160, attack: 28, defense: 9 },
      area: 'vigil-strand-one',
      ranks: ['vigil-strand-ranks'],
      then: 'wakes',
    },
  },
  {
    wall: {
      kind: 'tadoro',
      strength: { hp: 165, attack: 28, defense: 9 },
      area: 'vigil-wall-one-2',
      ranks: ['vigil-wall-ranks', 'vigil-wall-ranks-2', 'ranks-25'],
      then: 'sits',
      echo: 'year4',
    },
    strand: {
      kind: 'teruga',
      strength: { hp: 176, attack: 32.5, defense: 9 },
      area: 'vigil-strand-one-2',
      ranks: ['vigil-strand-ranks-2'],
      then: 'sits',
    },
    gate: {
      kind: 'taruhi',
      strength: { hp: 165, attack: 29, defense: 9 },
      area: 'vigil-gate-one',
      ranks: ['vigil-gate-ranks', 'ranks-25'],
      then: 'wakes',
      echo: 'year2',
    },
  },
  {
    strand: {
      kind: 'okuro',
      strength: { hp: 148, attack: 24, defense: 9 },
      area: 'vigil-strand-one-3',
      ranks: ['vigil-strand-ranks-3'],
      then: 'sits',
      echo: 'year3',
    },
    wall: {
      kind: 'obiko',
      strength: { hp: 160, attack: 25.5, defense: 9 },
      area: 'vigil-wall-one-3',
      ranks: ['vigil-wall-ranks-3', 'vigil-wall-south-3', 'ranks-24'],
      then: 'sits',
      echo: 'year5',
    },
  },
] as const satisfies readonly Readonly<Partial<Record<PostId, NightDef>>>[];

/** What a post that gave adds to those of the nights after, whole: they are closer. */
export const CLOSER = 0.03;

/** What is left of its HP at a post where a year past answers: the same both ways. */
export const HELPED = 0.92;

/** Its HP against a team of one to four, of those it has against a whole one: the shiki alone can hold a post. */
export const HP_BY_TEAM = [0.42, 0.45, 0.75, 1] as const;

/** The one fought at a post by a team of so many, once so many posts have given. */
export function assailant(
  { kind, strength }: Pick<NightDef, 'kind' | 'strength'>,
  team: number,
  lost: number,
  helped = false,
): SpeciesDef {
  const more = 1 + CLOSER * lost;
  const share = (HP_BY_TEAM[Math.min(team, HP_BY_TEAM.length) - 1] ?? 1) * (helped ? HELPED : 1);
  return {
    ...SPECIES[kind],
    ...strength,
    hp: Math.round(strength.hp * share * more),
    attack: strength.attack * more,
  };
}

/** What a year past does at a post, before it gives. */
export interface EchoDef {
  readonly says: DialogueId;
  /** The one of its kind who answers, and what is said instead once it is the player's. */
  readonly one?: SpeciesId;
  readonly yours?: DialogueId;
  readonly sound: SfxId;
  /** Who shows up, for as long as it is told, and where they walk to. */
  readonly who?: readonly {
    readonly species: SpeciesId;
    readonly at: TilePoint;
    readonly walks?: readonly TilePoint[];
  }[];
  /** The ground moves, and the first rank falls seated. */
  readonly seats?: true;
  /** A little mist goes by over the ranks. */
  readonly breath?: true;
  /** What was tied then still holds: it lights up around whoever watches. */
  readonly seal?: true;
}

/** The climaxes of the years behind. */
type EchoedId = Exclude<ClimaxId, 'year6'>;

const FILE = [21, 20, 19, 18, 17, 16].map((y) => ({ x: 14, y }));

export const ECHOES: Readonly<Record<EchoedId, Readonly<Record<StoryEnding, EchoDef>>>> = {
  year1: {
    soothed: {
      says: 'y6EchoLost',
      sound: 'bird',
      who: [{ species: 'kuromoya', at: { x: 18, y: 24 } }],
    },
    repelled: { says: 'y6EchoLostSeal', sound: 'taut', seal: true },
  },
  year2: {
    soothed: {
      says: 'y6EchoWolf',
      one: 'okuro',
      yours: 'y6EchoWolfYours',
      sound: 'stepEarth',
      who: [
        { species: 'okuro', at: { x: 25, y: 23 } },
        { species: 'hayute', at: { x: 24, y: 24 } },
        { species: 'tadoro', at: { x: 26, y: 24 } },
      ],
    },
    repelled: { says: 'y6EchoWolfSeal', sound: 'taut', seal: true },
  },
  year3: {
    soothed: {
      says: 'y6EchoClam',
      one: 'shinro',
      yours: 'y6EchoClamYours',
      sound: 'taut',
      breath: true,
    },
    repelled: { says: 'y6EchoClamSeal', sound: 'taut', seal: true },
  },
  year4: {
    soothed: {
      says: 'y6EchoFish',
      one: 'yurazu',
      yours: 'y6EchoFishYours',
      sound: 'rumble',
      seats: true,
    },
    repelled: { says: 'y6EchoFishSeal', sound: 'taut', seal: true },
  },
  year5: {
    soothed: {
      says: 'y6EchoParade',
      sound: 'stepEarth',
      who: [
        { species: 'tsuzumo', at: { x: 14, y: 21 }, walks: FILE },
        { species: 'hamatsu', at: { x: 14, y: 22 }, walks: FILE },
        { species: 'isabi', at: { x: 14, y: 23 }, walks: FILE },
      ],
    },
    repelled: { says: 'y6EchoParadeSeal', sound: 'taut', seal: true },
  },
};

/** The bell of the second night (docs/year-6.md): the first the player bound changes, or a student's. */
export const BELL = {
  strokes: 3,
  everyMs: 1500,
  /** Beside the player as they come down to the quay, then towards the ranks and back. */
  from: { x: 15, y: 8 },
  steps: [
    { x: 15, y: 9 },
    { x: 15, y: 10 },
    { x: 15, y: 11 },
  ],
  /** From the post itself, if that is where it stands. */
  atPost: [
    { x: 14, y: 12 },
    { x: 14, y: 13 },
  ],
  speed: 1.2,
  waitMs: 1400,
  theirs: 'hayute',
  says: {
    all: 'y6BellAll',
    walks: 'y6BellWalks',
    own: 'y6BellOwn',
    theirs: 'y6BellTheirs',
  },
} as const satisfies {
  readonly theirs: SpeciesId;
  readonly says: Readonly<Record<string, DialogueId>>;
  readonly [key: string]: unknown;
};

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
  /** A year past answers (ECHOES). */
  echo: {
    inMs: 700,
    stepMs: 450,
    sits: { px: 5, ms: 260 },
    puffs: { count: 34, across: 22, down: 6, alpha: 0.26, px: 60, ms: 6000 },
  },
} as const;
