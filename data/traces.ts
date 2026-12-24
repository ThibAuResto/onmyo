import { ACCENTS, WASHI_COLORS } from './ui/washi';
import type { ZoneKey } from './maps/zones';
import type { StepId } from './story';

/**
 * What Arawa shows on the ground (docs/spells.md, #296): who went by, and which
 * way. Hidden until the spell is cast near them.
 */
export interface TraceDef {
  readonly zone: ZoneKey;
  /** What a scene waits for: the first time one of this name shows (data/story.ts). */
  readonly name: string;
  readonly steps: readonly StepId[];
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

const GARDEN_STEPS: readonly StepId[] = ['y2Lesson', 'y2Reveal', 'y2Catch', 'y2Advice', 'y2Soon'];

export const TRACES: readonly TraceDef[] = (
  [
    ['small', [25.6, 18.6], [23.6, 18.5], [20.6, 18.4], [18.6, 18.8]],
    ['small', [24.6, 20.7], [22, 20.6], [18.3, 20.7]],
    ['paw', [25.6, 19.4], [22.8, 19.6], [20.5, 20], [18.4, 20.1]],
  ] as const
).map(([foot, ...path]) => ({ zone: 'outdoor', name: 'garden', steps: GARDEN_STEPS, foot, path }));
