import type {
  CaptureMethod,
  CaptureRules,
  GestureDef,
  GestureVariance,
} from '../../src/core/combat/model';

/** A capture spell of the battle menu (GAME_DESIGN.md §7, §8). */
export interface SpellDef {
  /** Text key of its descriptive name. */
  readonly name: string;
  /** Spoken when cast, the same in every language: not a text key. */
  readonly incantation: string;
  /** Played before the spell takes effect: landed, it strengthens it (#58). */
  readonly gesture: GestureDef;
  /** How much the gesture changes each time; its speed follows the creature aimed at. */
  readonly variance: GestureVariance;
}

/**
 * Light first, darkness second: the menu order. Taming holds then lets go,
 * the calm of trust; binding is one sharp press, the seal snapping shut (#58).
 */
export const SPELLS: Readonly<Record<CaptureMethod, SpellDef>> = {
  tame: {
    name: 'spell.tame',
    incantation: 'Nagomi',
    gesture: { kind: 'hold', minMs: 800, maxMs: 1050, timeoutMs: 3000 },
    variance: { position: 0.1, speed: 0.1 },
  },
  bind: {
    name: 'spell.bind',
    incantation: 'Fuin',
    gesture: { kind: 'tap', durationMs: 1100, targetMs: 850, toleranceMs: 90 },
    variance: { position: 0.15, speed: 0.15 },
  },
};

/**
 * Provisional tuning (#10, #58). Taming: 2 casts on a healthy creature, 4 on
 * a hurt one, 3 with landed gestures. Binding: one cast, once it is down to a
 * third of its HP, or 40 % with a landed gesture.
 */
export const CAPTURE_RULES: CaptureRules = {
  tame: { goal: 100, gain: 30, healthyGain: 50, healthyShare: 0.5, gestureFactor: 1.5 },
  bind: { maxHpShare: 1 / 3, gestureHpShare: 0.4 },
  outcome: {
    tame: { morale: 10, loyalty: 1, mayTurnDark: false },
    bind: { morale: -10, loyalty: 0.5, mayTurnDark: true },
  },
};

/** The hidden morale gauge runs from -MORALE_LIMIT (darkness) to +MORALE_LIMIT (light). */
export const MORALE_LIMIT = 100;
