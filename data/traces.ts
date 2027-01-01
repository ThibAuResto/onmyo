import { ACCENTS, WASHI_COLORS } from './ui/washi';
import type { ZoneKey } from './maps/zones';
import type { BeatId, StepId } from './story';

/**
 * What Arawa shows on the ground (docs/spells.md, #296): who went by, and which
 * way. Hidden until the spell is cast near them.
 */
export interface TraceDef {
  readonly zone: ZoneKey;
  /** What a scene waits for: the first time one of this name shows (data/story.ts). */
  readonly name: string;
  readonly steps: readonly StepId[];
  /** Only once this is past. */
  readonly after?: BeatId;
  readonly foot: Foot;
  /** The way they went, tile by tile corner: straight from each to the next. */
  readonly path: readonly (readonly [x: number, y: number])[];
}

/** One mark, its toes up, a character a world px: `#` is pressed into the ground. */
export const FEET = {
  /** The small ones: Hayute, and the like. Two toes and a heel. */
  small: {
    art: ['.#..#.', '##..##', '##..##', '......', '.####.', '.####.', '..##..'],
    stride: 15,
    spread: 7,
  },
  /** Four toes and a pad. */
  paw: {
    art: [
      '...##.##...',
      '...##.##...',
      '##.##.##.##',
      '##.......##',
      '##..###..##',
      '...#####...',
      '..#######..',
      '..#######..',
      '...##.##...',
    ],
    stride: 23,
    spread: 11,
  },
  /** The wolf's: as big as a hand, and claws. */
  wolf: {
    art: [
      '....#......#....',
      '...###....###...',
      '...###....###...',
      '#..###....###..#',
      '##..#......#..##',
      '###..........###',
      '###...####...###',
      '.#..########..#.',
      '...##########...',
      '..############..',
      '..############..',
      '..#####..#####..',
      '...###....###...',
    ],
    stride: 40,
    spread: 16,
  },
  /** Where it lay down: the ground pressed in a round, once. */
  lair: {
    art: [
      '..........##############..........',
      '......######..........######......',
      '...#####..................#####...',
      '..###........................###..',
      '.##....................##.....##..',
      '##....................####.....##.',
      '##.....................##......##.',
      '##.............................##.',
      '.##...........................##..',
      '..###........................###..',
      '...#####..................#####...',
      '......######..........######......',
      '..........##############..........',
    ],
    stride: 40,
    spread: 0,
  },
  /** Words, one under the other, in an old hand: too worn to be read from there. */
  words: {
    art: [
      '..#....',
      '#####..',
      '..#..#.',
      '.###...',
      '..#..#.',
      '.......',
      '.#.##..',
      '####...',
      '.#..##.',
      '..#....',
      '.......',
      '.####..',
      '...#...',
      '..#.#..',
      '.#...#.',
    ],
    stride: 11,
    spread: 0,
  },
  /** *Geta*: the two teeth of a wooden sandal. Someone followed. */
  geta: {
    art: ['######', '######', '......', '......', '######', '######'],
    stride: 21,
    spread: 9,
  },
  /** No one's: the ink itself, a stroke a tile, and its point says which way to go (#592). */
  way: {
    art: [
      '.......##.......',
      '......####......',
      '.....######.....',
      '....########....',
      '...####..####...',
      '..####....####..',
      '.####......####.',
      '####........####',
      '###..........###',
      '.#............#.',
    ],
    stride: 32,
    spread: 0,
  },
} as const satisfies Record<
  string,
  { readonly art: readonly string[]; readonly stride: number; readonly spread: number }
>;
export type Foot = keyof typeof FEET;

/** The spell on the ground: the ink runs out from the player, the prints show as it passes, then fade. */
export const REVEAL = {
  /** How far it runs, in tiles, and how long that takes, in ms. */
  reach: 7,
  runMs: 750,
  /** How long the prints stay, then how long they take to fade. */
  holdMs: 5200,
  fadeMs: 900,
  ink: WASHI_COLORS.ink,
  light: ACCENTS.light,
} as const;

const GARDEN_STEPS: readonly StepId[] = ['y2Lesson', 'y2Reveal', 'y2Catch', 'y2Advice'];

/** The night after the harvest moon: out of the garden, down to the fields, west. */
const LEFT = [
  ['outdoor', 'paw', [21.6, 17], [21.6, 14.2], [0, 14.2]],
  ['outdoor', 'small', [22.4, 17], [22.4, 13.7], [0, 13.7]],
  ['outdoor', 'geta', [6, 13.4], [4, 14.7], [0, 14.7]],
  ['fields', 'paw', [39.9, 14.2], [2, 14.2]],
  ['fields', 'small', [39.9, 13.7], [2, 13.7]],
  ['fields', 'geta', [39.9, 14.8], [10.6, 14.8], [10.6, 16]],
] as const;

/** What Ren reads, at the three places (docs/year-2.md, step 7): the file, and the wolf round it, always behind. */
const CLUES = [
  ['outdoor', 'gate', 'small', [21.2, 17.8], [21.2, 16.6]],
  ['outdoor', 'gate', 'small', [22, 18.4], [22, 16.6]],
  ['outdoor', 'gate', 'paw', [22.8, 18], [22.8, 16.6]],
  ['outdoor', 'file', 'paw', [21.6, 16.4], [21.6, 14.2], [0, 14.2]],
  ['outdoor', 'file', 'small', [22.4, 16.4], [22.4, 13.7], [0, 13.7]],
  ['fields', 'fields', 'small', [39.9, 14.3], [0, 14.3]],
  ['fields', 'fields', 'paw', [39.9, 14.8], [0, 14.8]],
  ['fields', 'fields', 'wolf', [36, 13.3], [0, 13.3]],
  ['fields', 'fields', 'wolf', [35, 15.6], [0, 15.6]],
  ['oldPath', 'file', 'small', [27.9, 29.8], [18.8, 29.8], [18.8, 22.8], [7.8, 22.8], [7.8, 19.5]],
  // They step aside there, whoever lies beneath or cries above.
  ['oldPath', 'file', 'small', [7.8, 19.5], [6.4, 19.5], [6.4, 17], [7.8, 17], [7.8, 14.8]],
  ['oldPath', 'file', 'small', [7.8, 14.8], [19.8, 14.8], [19.8, 7.8], [13.8, 7.8], [13.8, 2]],
  ['oldPath', 'file', 'wolf', [27, 30.4], [19.4, 30.4], [19.4, 23.4], [8.4, 23.4], [8.4, 15.4]],
  ['oldPath', 'file', 'wolf', [8.4, 15.4], [17, 15.4]],
  ['oldPath', 'fall', 'lair', [18.5, 15.9], [18.5, 15.1]],
  ['oldPath', 'fall', 'small', [18, 14.2], [18.8, 14.2]],
] as const;
/** Where from: the gate first, the fields once they have been seen to go there. */
const LEFT_STEPS = {
  outdoor: ['y2Vigil', 'y2Track'],
  fields: ['y2Track'],
} as const satisfies Partial<Record<ZoneKey, readonly StepId[]>>;

/** Six round the hearth, long ago: three in wooden sandals, and three who came with them. */
const SIX = [
  ['geta', [12.6, 10.9], [12.6, 10.4]],
  ['geta', [14.4, 11.4], [14.4, 10.9]],
  ['geta', [15.9, 8.4], [15.9, 7.9]],
  ['paw', [13.5, 11.4], [13.5, 10.9]],
  ['small', [15.5, 11], [15.5, 10.5]],
  ['paw', [12.4, 8.4], [12.4, 7.9]],
] as const;

/** Before the mist (docs/year-3.md, step 2): every one of them turned round, and none got through. */
const LOST = [
  ['small', [21, 25.8], [21, 23.4], [18.4, 23.4]],
  ['small', [22.4, 25.9], [24.4, 24], [24.4, 22.4]],
  ['paw', [20, 26], [22.6, 24.6], [20.4, 22.6]],
  ['paw', [23.4, 26], [21.4, 24.9], [23.6, 23.2]],
  ['small', [18.6, 25.4], [20.6, 25.6], [19.6, 24.2]],
  ['small', [25.4, 25], [22.8, 25.4], [22.2, 22.6]],
  ['paw', [21.8, 26.4], [21.8, 22.4]],
] as const;

export const TRACES: readonly TraceDef[] = [
  ...LOST.map(([foot, ...path]): TraceDef => ({
    zone: 'outdoor',
    name: 'mist',
    steps: ['y3Edge', 'y3Reveal'],
    foot,
    path,
  })),
  // The one hidden for the exam: along the road from Kiku, then behind the rock of the pond.
  {
    zone: 'outdoor',
    name: 'trail',
    steps: ['y2Seek'],
    foot: 'small',
    path: [
      [20.5, 13.6],
      [10.8, 13.6],
      [10.8, 16],
    ],
  },
  {
    zone: 'outdoor',
    name: 'hidden',
    steps: ['y2Seek'],
    foot: 'small',
    path: [
      [10.8, 16],
      [10.8, 18.4],
    ],
  },
  // What the one who said no wrote under his figure (docs/year-5.md, step 11).
  ...[12.5, 13, 13.5].map((y, i): TraceDef => ({
    zone: 'hearth',
    name: 'refusal',
    steps: ['y5Hearth'],
    after: 'y5StoneUntied',
    foot: 'words',
    path: [
      [21.4, y],
      [18.6 + i * 0.5, y],
    ],
  })),
  // What he wrote where he sat every evening, over his strokes (docs/year-6.md, step 11).
  ...[4.6, 5.1, 7.2, 7.7].map((y, i): TraceDef => ({
    zone: 'farRoom',
    name: 'evenings',
    steps: ['y6House'],
    foot: 'words',
    path: [
      [12.4, y],
      [7.6 + (i % 2) * 0.5, y],
    ],
  })),
  // What is left of the title of the oldest book (docs/year-7.md, step 4).
  {
    zone: 'library',
    name: 'register',
    steps: ['y7Register'],
    foot: 'words',
    path: [
      [11.2, 6.2],
      [8.8, 6.2],
    ],
  },
  ...SIX.map(([foot, ...path]): TraceDef => ({
    zone: 'hearth',
    name: 'stone',
    steps: ['y2Stone', 'y2Watch'],
    foot,
    path,
  })),
  ...(
    [
      ['small', [25.6, 18.6], [23.6, 18.5], [20.6, 18.4], [18.6, 18.8]],
      ['small', [24.6, 20.7], [22, 20.6], [18.3, 20.7]],
      ['paw', [25.6, 19.4], [22.8, 19.6], [20.5, 20], [18.4, 20.1]],
    ] as const
  ).map(([foot, ...path]): TraceDef => ({
    zone: 'outdoor',
    name: 'garden',
    steps: GARDEN_STEPS,
    foot,
    path,
  })),
  ...LEFT.map(([zone, foot, ...path]): TraceDef => ({
    zone,
    name: 'departure',
    steps: LEFT_STEPS[zone],
    foot,
    path,
  })),
  ...CLUES.map(([zone, name, foot, ...path]): TraceDef => ({
    zone,
    name,
    steps: ['y2Inquiry', 'y2Report', 'y2March'],
    foot,
    path,
  })),
];
