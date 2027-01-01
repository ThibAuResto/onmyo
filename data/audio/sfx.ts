import type { Foley, Struck } from '../../src/core/audio/foley';
import type { Terrain } from '../../src/core/world/scenery';

/** Groups of sounds, each with its own volume. */
export type SfxFamily = 'interface' | 'combat' | 'steps';

export interface SfxDef {
  readonly family: SfxFamily;
  /** What it is made of (src/core/audio/foley.ts). */
  readonly sound: Foley;
  /** Versions rendered, each a little different; never the same twice running. */
  readonly variants: number;
  /** Random speed change on each play (0.04: up to 4 % either way). 0 keeps a tuned sound in tune. */
  readonly pitchSpread: number;
  /** The least time between two plays of this sound, in ms. */
  readonly minGapMs: number;
}

/**
 * Volume of each family, 0 to 1. The music has its own (data/music/tracks.ts).
 * From the most to the least heard (#95, a test measures it): the fight, the
 * menus, then the footsteps, which come back all the time.
 */
export const SFX_MIX: Readonly<Record<SfxFamily, number>> = {
  interface: 0.8,
  combat: 1,
  steps: 0.35,
};

export const SFX_RULES = {
  /** Sounds playing at once; past this, new ones are dropped. */
  maxVoices: 12,
  /**
   * A safety net on the way out, music included: only peaks over the threshold
   * are squeezed. A hard knee (0 dB), so quieter sound passes untouched.
   */
  limiter: { thresholdDb: -6, kneeDb: 0, ratio: 12, attackS: 0.002, releaseS: 0.15 },
  /** A gesture that missed still acts: its sound, softer. */
  missedVolume: 0.5,
} as const;

/** The notes the tuned sounds use, in Hz: a bright scale for the bond, a dark one for the seal. */
const NOTE = {
  D3: 146.83,
  A3: 220,
  D4: 293.66,
  Eb4: 311.13,
  G4: 392,
  A4: 440,
  B4: 493.88,
  D5: 587.33,
  E5: 659.26,
  G5: 783.99,
  A5: 880,
  B5: 987.77,
  D6: 1174.66,
} as const;

/** A small temple bell: partials that are not multiples of one another. */
const BELL: Struck['modes'] = [
  [1, 1, 1100],
  [2.76, 0.45, 600],
  [5.4, 0.2, 320],
  [8.93, 0.08, 160],
];
/** The same, damped: for the menus, where nothing lasts. */
const SMALL_BELL: Struck['modes'] = [
  [1, 1, 300],
  [2.76, 0.4, 180],
  [5.4, 0.15, 130],
];
/** A temple's great bell: low, its upper partials gone at once, the lowest that stays. */
const GREAT_BELL: Struck['modes'] = [
  [1, 1, 1700],
  [1.68, 0.5, 1200],
  [2.41, 0.45, 800],
  [3.9, 0.2, 360],
  [5.6, 0.1, 160],
];
/** A block of hard wood: short, a little hollow. */
const WOOD: Struck['modes'] = [
  [1, 1, 70],
  [2.42, 0.5, 40],
  [4.1, 0.25, 22],
];
/** A small bird: a clear note, gone at once. */
const CHIRP: Struck['modes'] = [
  [1, 1, 70],
  [2, 0.12, 40],
];
/** A drum's skin. */
const SKIN: Struck['modes'] = [
  [1, 1, 300],
  [1.59, 0.45, 220],
  [2.3, 0.25, 130],
];

const step = (sound: Omit<Foley, 'stray'>) =>
  ({
    family: 'steps',
    sound: { ...sound, stray: 1.2 },
    variants: 5,
    pitchSpread: 0.05,
    minGapMs: 120,
  }) as const satisfies SfxDef;

const button = (sound: Omit<Foley, 'stray'>, minGapMs = 60) =>
  ({
    family: 'interface',
    sound: { ...sound, stray: 0.15 },
    variants: 3,
    pitchSpread: 0.015,
    minGapMs,
  }) as const satisfies SfxDef;

const blow = (sound: Omit<Foley, 'stray'>) =>
  ({
    family: 'combat',
    sound: { ...sound, stray: 0.6 },
    variants: 3,
    pitchSpread: 0.03,
    minGapMs: 100,
  }) as const satisfies SfxDef;

const spell = (sound: Omit<Foley, 'stray'>) =>
  ({
    family: 'combat',
    sound: { ...sound, stray: 0 },
    variants: 1,
    pitchSpread: 0,
    minGapMs: 300,
  }) as const satisfies SfxDef;

/** The game's sound effects (GAME_DESIGN.md §9.3), made in code. */
export const SFX = {
  // The menus: small wood, a koto's string, paper.
  /** The cursor moves: a fingernail on wood. */
  menuMove: button({
    layers: [
      { kind: 'struck', hz: 1150, modes: WOOD, level: 1 },
      { kind: 'rub', ms: 14, swell: 0, from: 4200, to: 2600, focus: 1, level: 0.5 },
    ],
    loudness: -20,
  }),
  /** Something is chosen: two strings of the koto, the second higher. */
  confirm: button({
    layers: [
      { kind: 'plucked', hz: NOTE.A4, ms: 380, bright: 0.45, level: 0.8 },
      { kind: 'plucked', at: 55, hz: NOTE.D5, ms: 480, bright: 0.45, level: 1 },
    ],
    room: 0.15,
    loudness: -19,
  }),
  /** The mission changes (#414): three strings of the koto that rise, a small bell on top. */
  mission: button(
    {
      layers: [
        { kind: 'plucked', hz: NOTE.D5, ms: 320, bright: 0.5, level: 0.8 },
        { kind: 'plucked', at: 90, hz: NOTE.G5, ms: 340, bright: 0.5, level: 0.9 },
        { kind: 'plucked', at: 180, hz: NOTE.A5, ms: 340, bright: 0.5, level: 1 },
        { kind: 'struck', at: 200, hz: NOTE.D6, modes: SMALL_BELL, level: 0.35 },
      ],
      room: 0.15,
      loudness: -18,
    },
    600,
  ),
  /** Something is left: one low string, damped by the hand. */
  cancel: button({
    layers: [
      { kind: 'plucked', hz: NOTE.D4, ms: 200, bright: 0.25, level: 1 },
      { kind: 'struck', hz: 420, modes: WOOD, level: 0.35 },
    ],
    room: 0.1,
    loudness: -20,
  }),
  /** The next page of what someone says: a sheet of paper slides. */
  page: button(
    {
      layers: [
        { kind: 'rub', ms: 110, swell: 0.35, from: 2400, to: 4800, focus: 0.8, level: 0.8 },
        { kind: 'grains', ms: 80, count: 9, low: 2500, high: 6000, grainMs: 4, level: 1 },
      ],
      loudness: -25,
    },
    90,
  ),
  /** Through a door: the panel slides in its rail, then meets the post. */
  door: button(
    {
      layers: [
        { kind: 'rub', ms: 270, swell: 0.4, from: 500, to: 950, focus: 1.6, level: 1 },
        { kind: 'grains', ms: 240, count: 16, low: 700, high: 1800, grainMs: 7, level: 0.6 },
        { kind: 'struck', at: 265, hz: 240, modes: WOOD, level: 1.1 },
      ],
      room: 0.2,
      loudness: -18,
    },
    300,
  ),

  // The player's foot lands: the heel, then the toe, on what is there.
  /** A bird of the valley, somewhere in the trees: two or three notes, never quite the same. */
  bird: {
    family: 'steps',
    sound: {
      layers: [
        { kind: 'struck', hz: 2350, modes: CHIRP, bend: { from: -5, ms: 60 }, level: 0.8 },
        { kind: 'struck', at: 130, hz: 2790, modes: CHIRP, bend: { from: 4, ms: 70 }, level: 1 },
        { kind: 'struck', at: 290, hz: 2350, modes: CHIRP, bend: { from: 3, ms: 90 }, level: 0.6 },
      ],
      room: 0.35,
      stray: 2.5,
      loudness: -24,
    },
    variants: 5,
    pitchSpread: 0.08,
    minGapMs: 300,
  },
  stepGrass: step({
    layers: [
      { kind: 'rub', ms: 90, swell: 0.3, from: 1500, to: 2600, focus: 0.7, level: 0.7 },
      { kind: 'grains', ms: 110, count: 16, low: 1800, high: 5200, grainMs: 6, level: 1 },
      { kind: 'struck', hz: 95, modes: [[1, 1, 60]], level: 0.5 },
    ],
    loudness: -21,
  }),
  stepEarth: step({
    layers: [
      { kind: 'struck', hz: 120, modes: [[1, 1, 70]], bend: { from: 7, ms: 40 }, level: 1 },
      { kind: 'rub', ms: 55, swell: 0.1, from: 900, to: 420, focus: 0.7, level: 0.9 },
      { kind: 'grains', at: 45, ms: 50, count: 7, low: 900, high: 2600, grainMs: 5, level: 0.5 },
    ],
    loudness: -20,
  }),
  stepStone: step({
    layers: [
      {
        kind: 'struck',
        hz: 610,
        modes: [
          [1, 1, 34],
          [2.3, 0.5, 20],
        ],
        level: 0.8,
      },
      { kind: 'struck', hz: 150, modes: [[1, 1, 45]], level: 0.7 },
      { kind: 'rub', at: 48, ms: 40, swell: 0.1, from: 2600, to: 1500, focus: 0.8, level: 0.55 },
    ],
    room: 0.1,
    loudness: -20,
  }),
  stepGravel: step({
    layers: [
      { kind: 'grains', ms: 130, count: 34, low: 1300, high: 4600, grainMs: 8, level: 1 },
      { kind: 'rub', ms: 90, swell: 0.2, from: 1100, to: 700, focus: 0.7, level: 0.5 },
    ],
    loudness: -20,
  }),
  stepWood: step({
    layers: [
      {
        kind: 'struck',
        hz: 185,
        modes: [
          [1, 1, 110],
          [2.1, 0.5, 60],
          [3.7, 0.25, 30],
        ],
        level: 1,
      },
      {
        kind: 'struck',
        at: 52,
        hz: 240,
        modes: [
          [1, 1, 70],
          [2.3, 0.4, 35],
        ],
        level: 0.45,
      },
      { kind: 'rub', ms: 16, swell: 0, from: 2200, to: 1200, focus: 0.8, level: 0.4 },
    ],
    room: 0.08,
    loudness: -20,
  }),
  stepTatami: step({
    layers: [
      { kind: 'struck', hz: 105, modes: [[1, 1, 60]], level: 0.7 },
      { kind: 'rub', ms: 110, swell: 0.3, from: 1300, to: 850, focus: 0.6, level: 0.8 },
    ],
    loudness: -23,
  }),

  // The fight: skins, hard wood, steel.
  /** The player's attack lands: a taiko struck near its rim. */
  hit: blow({
    layers: [
      { kind: 'struck', hz: 118, modes: SKIN, bend: { from: 9, ms: 55 }, level: 1 },
      { kind: 'rub', ms: 60, swell: 0, from: 2600, to: 600, focus: 0.7, level: 1 },
    ],
    room: 0.1,
    loudness: -11,
  }),
  /** The same, its gesture landed: deeper, wood cracks over it. */
  hitStrong: blow({
    layers: [
      { kind: 'rub', ms: 70, swell: 0.85, from: 900, to: 3200, focus: 0.9, level: 0.5 },
      { kind: 'struck', at: 62, hz: 82, modes: SKIN, bend: { from: 14, ms: 75 }, level: 1.3 },
      { kind: 'struck', at: 62, hz: 880, modes: WOOD, level: 0.8 },
      { kind: 'rub', at: 62, ms: 130, swell: 0, from: 3600, to: 500, focus: 0.6, level: 1.1 },
    ],
    room: 0.18,
    loudness: -9,
  }),
  /** The foe's blow lands on the player's creature: dull, close. */
  hurt: blow({
    layers: [
      {
        kind: 'struck',
        hz: 92,
        modes: [
          [1, 1, 190],
          [1.6, 0.4, 100],
        ],
        bend: { from: 7, ms: 60 },
        level: 1,
      },
      { kind: 'rub', ms: 80, swell: 0, from: 1100, to: 300, focus: 0.8, level: 0.9 },
    ],
    loudness: -12,
  }),
  /** A parry: two clappers of hard wood, and a small bell that answers. */
  parry: blow({
    layers: [
      { kind: 'struck', hz: 1320, modes: WOOD, level: 1 },
      { kind: 'struck', at: 9, hz: 1510, modes: WOOD, level: 0.8 },
      {
        kind: 'struck',
        at: 14,
        hz: 2093,
        modes: [
          [1, 1, 300],
          [2.76, 0.4, 220],
        ],
        level: 0.3,
      },
    ],
    room: 0.2,
    loudness: -13,
  }),
  /** A creature is down: the drum rolls away, lower and lower. */
  faint: spell({
    layers: [
      { kind: 'struck', hz: 110, modes: SKIN, level: 1 },
      { kind: 'struck', at: 150, hz: 92, modes: SKIN, level: 0.7 },
      { kind: 'struck', at: 320, hz: 74, modes: SKIN, bend: { from: -4, ms: 500 }, level: 0.55 },
      { kind: 'rub', ms: 520, swell: 0.1, from: 900, to: 180, focus: 0.9, level: 0.35 },
    ],
    room: 0.25,
    loudness: -14,
  }),

  /** A firework opens, far over the roofs: a deep drum, then sparks that crackle down. */
  hanabi: {
    family: 'interface',
    sound: {
      layers: [
        { kind: 'struck', hz: 62, modes: SKIN, bend: { from: 7, ms: 90 }, level: 1 },
        { kind: 'rub', ms: 420, swell: 0.05, from: 700, to: 160, focus: 0.7, level: 0.5 },
        {
          kind: 'grains',
          at: 120,
          ms: 420,
          count: 26,
          low: 1800,
          high: 5200,
          grainMs: 5,
          level: 0.5,
        },
      ],
      room: 0.4,
      stray: 1.5,
      loudness: -22,
    },
    variants: 3,
    pitchSpread: 0.05,
    minGapMs: 200,
  },

  /** A rope stretched to breaking, far away: it hums, low, and does not give. */
  taut: {
    family: 'interface',
    sound: {
      layers: [
        { kind: 'plucked', hz: 73, ms: 900, bright: 0.25, level: 1 },
        { kind: 'plucked', at: 70, hz: 77, ms: 800, bright: 0.2, level: 0.6 },
        { kind: 'rub', ms: 700, swell: 0.4, from: 220, to: 260, focus: 0.9, level: 0.35 },
      ],
      stray: 0.4,
      loudness: -21,
    },
    variants: 2,
    pitchSpread: 0.02,
    minGapMs: 400,
  },

  /** The ground shakes: something turns over, very far down; the shelves answer. */
  rumble: {
    family: 'interface',
    sound: {
      layers: [
        { kind: 'rub', ms: 950, swell: 0.35, from: 150, to: 80, focus: 0.8, level: 1 },
        { kind: 'struck', at: 120, hz: 58, modes: SKIN, bend: { from: 3, ms: 300 }, level: 0.7 },
        { kind: 'struck', at: 420, hz: 49, modes: SKIN, level: 0.6 },
        {
          kind: 'grains',
          at: 160,
          ms: 640,
          count: 34,
          low: 260,
          high: 900,
          grainMs: 9,
          level: 0.45,
        },
      ],
      stray: 0.8,
      loudness: -20,
    },
    variants: 3,
    pitchSpread: 0.05,
    minGapMs: 300,
  },

  // The two ways to capture (GAME_DESIGN.md §6): a bond that opens, a seal that closes.
  /** Taming reaches the creature: a bell, and three strings that rise. */
  tame: spell({
    layers: [
      { kind: 'plucked', hz: NOTE.G4, ms: 700, bright: 0.4, level: 0.8 },
      { kind: 'plucked', at: 90, hz: NOTE.B4, ms: 700, bright: 0.4, level: 0.8 },
      { kind: 'plucked', at: 180, hz: NOTE.D5, ms: 900, bright: 0.4, level: 0.9 },
      { kind: 'struck', at: 180, hz: NOTE.G5, modes: BELL, level: 0.25 },
    ],
    room: 0.3,
    loudness: -14,
  }),
  /** Care: two low strings, slowly, and a bowl that hums on. */
  heal: spell({
    layers: [
      { kind: 'plucked', hz: NOTE.D4, ms: 1000, bright: 0.25, level: 0.8 },
      { kind: 'plucked', at: 180, hz: NOTE.A4, ms: 1000, bright: 0.25, level: 0.8 },
      { kind: 'plucked', at: 360, hz: NOTE.D5, ms: 1200, bright: 0.3, level: 0.8 },
      { kind: 'struck', at: 360, hz: NOTE.D5, modes: BELL, level: 0.4 },
    ],
    room: 0.4,
    loudness: -14,
  }),
  /** Kabai: papers snap upright, one low string, and a drum that holds. */
  shield: spell({
    layers: [
      { kind: 'struck', hz: 1150, modes: WOOD, level: 0.6 },
      { kind: 'struck', at: 70, hz: 1280, modes: WOOD, level: 0.6 },
      { kind: 'struck', at: 140, hz: 1420, modes: WOOD, level: 0.7 },
      { kind: 'struck', at: 210, hz: 98, modes: SKIN, level: 0.9 },
      { kind: 'plucked', at: 210, hz: NOTE.D4, ms: 1000, bright: 0.3, level: 0.8 },
      { kind: 'plucked', at: 210, hz: NOTE.A3, ms: 1100, bright: 0.25, level: 0.7 },
    ],
    room: 0.35,
    loudness: -14,
  }),
  /** Yodomi: water that settles; three low strings, each later than one expects, and a bowl. */
  slow: spell({
    layers: [
      { kind: 'rub', ms: 1100, swell: 0.3, from: 900, to: 260, focus: 0.9, level: 0.5 },
      { kind: 'plucked', hz: NOTE.D4, ms: 1200, bright: 0.2, level: 0.8 },
      { kind: 'plucked', at: 260, hz: NOTE.A3, ms: 1100, bright: 0.2, level: 0.8 },
      { kind: 'plucked', at: 600, hz: NOTE.D3, ms: 1200, bright: 0.2, level: 0.9 },
      { kind: 'struck', at: 600, hz: NOTE.D4, modes: BELL, level: 0.3 },
    ],
    room: 0.45,
    loudness: -15,
  }),
  /** A hundred heads turn at once: straw and dry leaves, no more. */
  heads: {
    family: 'interface',
    sound: {
      layers: [
        { kind: 'rub', ms: 420, swell: 0.6, from: 700, to: 1500, focus: 0.7, level: 0.7 },
        {
          kind: 'grains',
          at: 40,
          ms: 380,
          count: 40,
          low: 700,
          high: 2600,
          grainMs: 7,
          level: 0.5,
        },
      ],
      stray: 0.5,
      loudness: -22,
    },
    variants: 3,
    pitchSpread: 0.05,
    minGapMs: 300,
  },
  /** Ink runs over the ground: a wet brush drawn long, one clear note behind it. */
  reveal: spell({
    layers: [
      { kind: 'rub', ms: 620, swell: 0.25, from: 2600, to: 700, focus: 0.9, level: 0.7 },
      { kind: 'plucked', at: 120, hz: NOTE.E5, ms: 1100, bright: 0.35, level: 0.7 },
      { kind: 'plucked', at: 240, hz: NOTE.B4, ms: 1100, bright: 0.3, level: 0.6 },
    ],
    room: 0.4,
    loudness: -16,
  }),
  /** Akari is drawn: a short stroke of the brush, and a small bell that stays. */
  light: spell({
    layers: [
      { kind: 'rub', ms: 260, swell: 0.3, from: 1800, to: 3200, focus: 0.9, level: 0.5 },
      { kind: 'plucked', at: 150, hz: NOTE.A4, ms: 800, bright: 0.35, level: 0.6 },
      { kind: 'struck', at: 230, hz: NOTE.E5, modes: BELL, level: 0.4 },
    ],
    room: 0.4,
    loudness: -17,
  }),
  /** Akari goes out: one breath, one low string. */
  lightOut: spell({
    layers: [
      { kind: 'rub', ms: 340, swell: 0.15, from: 2000, to: 500, focus: 0.8, level: 0.6 },
      { kind: 'plucked', at: 60, hz: NOTE.D4, ms: 700, bright: 0.2, level: 0.5 },
    ],
    room: 0.35,
    loudness: -18,
  }),
  /** The bond holds: the whole koto swept up, bells on top. */
  tamed: spell({
    layers: [
      { kind: 'plucked', hz: NOTE.D4, ms: 1200, bright: 0.45, level: 0.8 },
      { kind: 'plucked', at: 70, hz: NOTE.G4, ms: 1100, bright: 0.45, level: 0.75 },
      { kind: 'plucked', at: 135, hz: NOTE.A4, ms: 1100, bright: 0.45, level: 0.75 },
      { kind: 'plucked', at: 195, hz: NOTE.B4, ms: 1000, bright: 0.45, level: 0.75 },
      { kind: 'plucked', at: 250, hz: NOTE.D5, ms: 1000, bright: 0.45, level: 0.8 },
      { kind: 'plucked', at: 305, hz: NOTE.E5, ms: 1000, bright: 0.45, level: 0.8 },
      { kind: 'plucked', at: 360, hz: NOTE.G5, ms: 1100, bright: 0.5, level: 0.9 },
      { kind: 'struck', at: 420, hz: NOTE.B5, modes: BELL, level: 0.35 },
      { kind: 'struck', at: 560, hz: NOTE.D6, modes: BELL, level: 0.4 },
    ],
    room: 0.35,
    loudness: -12,
  }),
  /** The great bell of the new year (#397): the log, then bronze that beats slowly as it dies. */
  bell: spell({
    layers: [
      { kind: 'struck', hz: 190, modes: WOOD, level: 0.5 },
      { kind: 'struck', at: 4, hz: 132, modes: GREAT_BELL, level: 1 },
      { kind: 'struck', at: 4, hz: 133.6, modes: GREAT_BELL, level: 0.7 },
    ],
    room: 0.3,
    loudness: -13,
  }),
  /** The hundred and ninth: no log, no bronze struck, far too low, and it swells before it fades. */
  bellBelow: spell({
    layers: [
      { kind: 'rub', ms: 1500, swell: 0.3, from: 120, to: 70, focus: 0.9, level: 0.7 },
      { kind: 'struck', at: 90, hz: 61, modes: GREAT_BELL, level: 1 },
      { kind: 'struck', at: 90, hz: 62.1, modes: GREAT_BELL, level: 0.9 },
      { kind: 'struck', at: 110, hz: 44, modes: SKIN, level: 0.7 },
    ],
    room: 0.45,
    loudness: -13,
  }),
  /** Binding is thrown and slips off: the paper flies, and tears. */
  bindFails: spell({
    layers: [
      { kind: 'rub', ms: 190, swell: 0.6, from: 900, to: 3000, focus: 1.1, level: 0.8 },
      { kind: 'grains', at: 200, ms: 230, count: 42, low: 1500, high: 5000, grainMs: 9, level: 1 },
      { kind: 'plucked', at: 230, hz: NOTE.Eb4, ms: 350, bright: 0.2, level: 0.9 },
      { kind: 'plucked', at: 330, hz: NOTE.D4, ms: 450, bright: 0.2, level: 0.9 },
    ],
    room: 0.2,
    loudness: -15,
  }),
  /** The seal holds: the paper flies, the stamp comes down, a low bell closes it. */
  bound: spell({
    layers: [
      { kind: 'rub', ms: 230, swell: 0.75, from: 700, to: 3400, focus: 1.1, level: 0.7 },
      { kind: 'struck', at: 235, hz: 78, modes: SKIN, bend: { from: 12, ms: 70 }, level: 1.3 },
      { kind: 'struck', at: 235, hz: 520, modes: WOOD, level: 0.7 },
      { kind: 'plucked', at: 330, hz: NOTE.D3, ms: 1300, bright: 0.35, level: 1 },
      { kind: 'plucked', at: 345, hz: NOTE.A3, ms: 1200, bright: 0.35, level: 0.8 },
      { kind: 'struck', at: 420, hz: NOTE.Eb4, modes: BELL, level: 0.3 },
      { kind: 'struck', at: 620, hz: NOTE.D4, modes: BELL, level: 0.45 },
    ],
    room: 0.35,
    loudness: -12,
  }),
} as const satisfies Record<string, SfxDef>;

export type SfxId = keyof typeof SFX;

/** What the player's foot sounds like on each ground they can walk on. */
export const STEP_SOUNDS: Readonly<Partial<Record<Terrain, SfxId>>> = {
  grass: 'stepGrass',
  tallGrass: 'stepGrass',
  moss: 'stepGrass',
  whiteGrass: 'stepGrass',
  rice: 'stepGrass',
  mud: 'stepEarth',
  earth: 'stepEarth',
  paving: 'stepStone',
  gravel: 'stepGravel',
  sand: 'stepEarth',
  seabed: 'stepEarth',
  seaFloor: 'stepEarth',
  span: 'stepWood',
  // Only where the drought has left it bare.
  sea: 'stepEarth',
  ice: 'stepStone',
  pier: 'stepWood',
  boards: 'stepWood',
  tatami: 'stepTatami',
  carpet: 'stepTatami',
};
