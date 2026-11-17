import type { TypeChart } from '../../src/core/combat/model';

/** The 8 types (GAME_DESIGN.md §5.2). */
export interface TypeDef {
  readonly kanji: string;
  /** Badge colour. Provisional until the UI work fixes the look. */
  readonly color: number;
  /** Text key of its name. */
  readonly name: string;
}

export const TYPES = {
  fire: { kanji: '火', color: 0xd9502b, name: 'type.fire' },
  water: { kanji: '水', color: 0x3b7dd8, name: 'type.water' },
  forest: { kanji: '森', color: 0x3f9a4a, name: 'type.forest' },
  wind: { kanji: '風', color: 0x7cc7b2, name: 'type.wind' },
  rock: { kanji: '岩', color: 0x8c7356, name: 'type.rock' },
  spirit: { kanji: '霊', color: 0x8a6ccf, name: 'type.spirit' },
  light: { kanji: '光', color: 0xe8c547, name: 'type.light' },
  darkness: { kanji: '闇', color: 0x3d2f52, name: 'type.darkness' },
} as const satisfies Record<string, TypeDef>;

export type TypeId = keyof typeof TYPES;

/**
 * Provisional: only the starters' triangle, every other pair neutral.
 * The full chart is still to be designed (GAME_DESIGN.md §5.2).
 */
export const TYPE_CHART: TypeChart = {
  fire: ['forest'],
  forest: ['water'],
  water: ['fire'],
} satisfies Partial<Record<TypeId, readonly TypeId[]>>;
