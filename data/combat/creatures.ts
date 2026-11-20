import type { AttackDef, CombatRules, SpeciesDef } from '../../src/core/combat/model';
import type { SheetKey } from '../characters';
import type { TypeId } from './types';

type Attack = AttackDef & { readonly type: TypeId };

/** Every attack, by id. Tuning is provisional: the point of #9 is the feel. */
export const ATTACKS = {
  waterJet: {
    name: 'attack.waterJet',
    type: 'water',
    power: 10,
    gesture: { kind: 'tap', durationMs: 1200, targetMs: 900, toleranceMs: 90 },
  },
  shellBash: {
    name: 'attack.shellBash',
    type: 'rock',
    power: 9,
    gesture: { kind: 'hold', minMs: 700, maxMs: 950, timeoutMs: 3000 },
  },
  bambooLash: {
    name: 'attack.bambooLash',
    type: 'forest',
    power: 6,
    gesture: { kind: 'tap', durationMs: 1000, targetMs: 700, toleranceMs: 90 },
  },
} as const satisfies Record<string, Attack>;

export type AttackId = keyof typeof ATTACKS;

type Species = SpeciesDef & {
  readonly type: TypeId;
  readonly sheet: SheetKey;
  readonly attacks: readonly AttackId[];
};

/** Every species, by id. A wild creature in Tiled names one with its `species` property. */
export const SPECIES = {
  kawaro: {
    name: 'Kawaro',
    type: 'water',
    sheet: 'kappa',
    hp: 40,
    attack: 10,
    defense: 10,
    attacks: ['waterJet', 'shellBash'],
  },
  takoro: {
    name: 'Takoro',
    type: 'forest',
    sheet: 'bamboo',
    hp: 34,
    attack: 10,
    defense: 10,
    attacks: ['bambooLash'],
  },
  /**
   * AI art spike (#12): stats and attacks borrowed for the test, only the sprite is new.
   * Kept in game until Jalon 1 (#72, GAME_DESIGN.md §9.2), when creatures go to the artist.
   */
  aobi: {
    name: 'Aobi',
    type: 'spirit',
    sheet: 'fox',
    hp: 34,
    attack: 10,
    defense: 10,
    attacks: ['bambooLash'],
  },
} as const satisfies Record<string, Species>;

export type SpeciesId = keyof typeof SPECIES;

export function isSpeciesId(value: string): value is SpeciesId {
  return Object.hasOwn(SPECIES, value);
}

/** The player's bound shiki, until the house species choice exists (Jalon 1). */
export const SHIKI: SpeciesId = 'kawaro';

export const COMBAT_RULES: CombatRules = {
  amplify: 1.5,
  parry: 0.5,
  /** As much as a landed gesture (amplify); weak is its inverse, so the two cancel out. */
  strong: 1.5,
  weak: 2 / 3,
  spread: 0.15,
  parryGesture: { kind: 'tap', durationMs: 1400, targetMs: 1000, toleranceMs: 110 },
};
