import type { TypeChart } from '../../src/core/combat/model';

/** The 8 types (GAME_DESIGN.md §5.2). */
export interface TypeDef {
  readonly kanji: string;
  /** Badge tint, from the master palette (GAME_DESIGN.md §9.1, badges de type). */
  readonly color: number;
  /** The kanji on the tint: cream on dark tints, ink on light ones. */
  readonly kanjiColor: 'white' | 'ink';
  /** Text key of its name. */
  readonly name: string;
}

export const TYPES = {
  fire: { kanji: '火', color: 0xc23b22, kanjiColor: 'white', name: 'type.fire' },
  water: { kanji: '水', color: 0x2d6f8e, kanjiColor: 'white', name: 'type.water' },
  forest: { kanji: '森', color: 0x2f5a3a, kanjiColor: 'white', name: 'type.forest' },
  wind: { kanji: '風', color: 0x5fa8c8, kanjiColor: 'ink', name: 'type.wind' },
  rock: { kanji: '岩', color: 0x6b4226, kanjiColor: 'white', name: 'type.rock' },
  spirit: { kanji: '霊', color: 0x3d4a8a, kanjiColor: 'white', name: 'type.spirit' },
  light: { kanji: '光', color: 0xe0b04a, kanjiColor: 'ink', name: 'type.light' },
  darkness: { kanji: '闇', color: 0x1b1f3b, kanjiColor: 'white', name: 'type.darkness' },
} as const satisfies Record<string, TypeDef>;

export type TypeId = keyof typeof TYPES;

/**
 * Provisional: only the house species' triangle, every other pair neutral.
 * The full chart is still to be designed (GAME_DESIGN.md §5.2).
 */
export const TYPE_CHART: TypeChart = {
  fire: ['forest'],
  forest: ['water'],
  water: ['fire'],
} satisfies Partial<Record<TypeId, readonly TypeId[]>>;
