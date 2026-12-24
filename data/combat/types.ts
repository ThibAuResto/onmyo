import type { TypeChart } from '../../src/core/combat/model';

/** The 8 types (GAME_DESIGN.md §5.2). */
export interface TypeDef {
  readonly kanji: string;
  /** Its circle in the chart (docs/types.md): every pair across circles is neutral. */
  readonly circle: 'nature' | 'soul';
  /** Badge tint, from the master palette (GAME_DESIGN.md §9.1, badges de type). */
  readonly color: number;
  /** The kanji on the tint: cream on dark tints, ink on light ones. */
  readonly kanjiColor: 'white' | 'ink';
  /** Text key of its name. */
  readonly name: string;
}

export const TYPES = {
  fire: { kanji: '火', circle: 'nature', color: 0xc23b22, kanjiColor: 'white', name: 'type.fire' },
  water: {
    kanji: '水',
    circle: 'nature',
    color: 0x2d6f8e,
    kanjiColor: 'white',
    name: 'type.water',
  },
  forest: {
    kanji: '森',
    circle: 'nature',
    color: 0x2f5a3a,
    kanjiColor: 'white',
    name: 'type.forest',
  },
  wind: { kanji: '風', circle: 'nature', color: 0x5fa8c8, kanjiColor: 'ink', name: 'type.wind' },
  rock: { kanji: '岩', circle: 'nature', color: 0x6b4226, kanjiColor: 'white', name: 'type.rock' },
  spirit: {
    kanji: '霊',
    circle: 'soul',
    color: 0x3d4a8a,
    kanjiColor: 'white',
    name: 'type.spirit',
  },
  light: { kanji: '光', circle: 'soul', color: 0xe0b04a, kanjiColor: 'ink', name: 'type.light' },
  darkness: {
    kanji: '闇',
    circle: 'soul',
    color: 0x1b1f3b,
    kanjiColor: 'white',
    name: 'type.darkness',
  },
} as const satisfies Record<string, TypeDef>;

export type TypeId = keyof typeof TYPES;

/**
 * The types round each circle, clockwise from the top: each one beats the
 * next (docs/types.md). In the nature circle, the others draw the star.
 */
export const TYPE_CIRCLES = {
  nature: ['fire', 'forest', 'wind', 'rock', 'water'],
  soul: ['light', 'spirit', 'darkness'],
} as const satisfies Record<TypeDef['circle'], readonly TypeId[]>;

/**
 * Each type and the types it beats (docs/types.md, #21). Any pair not listed is neutral.
 * Nature circle: a pentagram, every pair decided. Soul circle: the Iwato cycle.
 */
export const TYPE_CHART: TypeChart = {
  fire: ['forest', 'rock'],
  forest: ['water', 'wind'],
  water: ['fire', 'wind'],
  wind: ['fire', 'rock'],
  rock: ['water', 'forest'],
  darkness: ['light'],
  spirit: ['darkness'],
  light: ['spirit'],
} satisfies Record<TypeId, readonly TypeId[]>;
