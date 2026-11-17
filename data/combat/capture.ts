import type { CaptureMethod, CaptureRules } from '../../src/core/combat/model';

/** A capture spell of the battle menu (GAME_DESIGN.md §7, §8). */
export interface SpellDef {
  /** Text key of its descriptive name. */
  readonly name: string;
  /** Spoken when cast, the same in every language: not a text key. */
  readonly incantation: string;
}

/** Light first, darkness second: the menu order. */
export const SPELLS: Readonly<Record<CaptureMethod, SpellDef>> = {
  tame: { name: 'spell.tame', incantation: 'Nagomi' },
  bind: { name: 'spell.bind', incantation: 'Fuin' },
};

/**
 * Provisional tuning (#10). Taming: 2 casts on a healthy creature, 4 on a
 * hurt one. Binding: one cast, once it is down to a third of its HP.
 */
export const CAPTURE_RULES: CaptureRules = {
  tame: { goal: 100, gain: 30, healthyGain: 50, healthyShare: 0.5 },
  bind: { maxHpShare: 1 / 3 },
  outcome: {
    tame: { morale: 10, loyalty: 1, mayTurnDark: false },
    bind: { morale: -10, loyalty: 0.5, mayTurnDark: true },
  },
};

/** The hidden morale gauge runs from -MORALE_LIMIT (darkness) to +MORALE_LIMIT (light). */
export const MORALE_LIMIT = 100;
