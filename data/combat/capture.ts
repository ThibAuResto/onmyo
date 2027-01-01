import type {
  BattleSpell,
  CaptureRules,
  GestureDef,
  GestureVariance,
  StoryEnding,
  StoryRules,
} from '../../src/core/combat/model';
import type { SpeciesId } from './creatures';

/** A spell of the battle menu (GAME_DESIGN.md §7, §8). */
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
export const SPELLS: Readonly<Record<BattleSpell, SpellDef>> = {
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
  /** The care of year 2 (docs/spells.md): held then let go, as taming is. */
  heal: {
    name: 'spell.heal',
    incantation: 'Itawari',
    gesture: { kind: 'hold', minMs: 900, maxMs: 1150, timeoutMs: 3000 },
    variance: { position: 0.1, speed: 0.1 },
  },
  /** The guard of year 4: one press, at the moment one steps in front. */
  shield: {
    name: 'spell.shield',
    incantation: 'Kabai',
    gesture: { kind: 'tap', durationMs: 1300, targetMs: 950, toleranceMs: 95 },
    variance: { position: 0.15, speed: 0.1 },
  },
  /** The still water of year 6: held, let go late. */
  slow: {
    name: 'spell.slow',
    incantation: 'Yodomi',
    gesture: { kind: 'hold', minMs: 1050, maxMs: 1320, timeoutMs: 3000 },
    variance: { position: 0.1, speed: 0.1 },
  },
};

/**
 * Tuning of both spells (#183), measured by playing thousands of fights
 * (`captureBalance.test.ts`). Taming a healthy creature: 3 casts, 2 with landed
 * gestures; a hurt one: 5, or 3. Binding: one cast, once it is down to 40 %
 * of its HP, or half with a landed gesture.
 */
export const CAPTURE_RULES: CaptureRules = {
  tame: { goal: 130, gain: 30, healthyGain: 50, healthyShare: 0.5, gestureFactor: 1.5 },
  bind: { maxHpShare: 0.4, gestureHpShare: 0.5 },
  outcome: {
    tame: { morale: 10, loyalty: 1, mayTurnDark: false },
    bind: { morale: -10, loyalty: 0.5, mayTurnDark: true },
  },
};

/**
 * A creature met before, once the climax of a year: what it kept of it changes
 * both spells, its capture otherwise as any other's (docs/bestiary.md). Soothed, it knows the
 * hand held out, and bears a seal badly; repelled, it has to be asked for longer, and the
 * mark of the first seal helps the second.
 */
export const MET_BEFORE: Readonly<
  Partial<
    Record<
      SpeciesId,
      { readonly year: number; readonly rules: Readonly<Record<StoryEnding, StoryRules>> }
    >
  >
> = {
  okuro: {
    year: 2,
    rules: {
      soothed: {
        tame: { ...CAPTURE_RULES.tame, goal: 90 },
        bind: { maxHpShare: 0.3, gestureHpShare: 0.4 },
      },
      repelled: {
        tame: { ...CAPTURE_RULES.tame, goal: 200 },
        bind: { maxHpShare: 0.5, gestureHpShare: 0.6 },
      },
    },
  },
  // Let go, she trusts; shut in her shell, she has to be asked for a long time.
  shinro: {
    year: 3,
    rules: {
      soothed: {
        tame: { ...CAPTURE_RULES.tame, goal: 90 },
        bind: { maxHpShare: 0.3, gestureHpShare: 0.4 },
      },
      repelled: {
        tame: { ...CAPTURE_RULES.tame, goal: 200 },
        bind: { maxHpShare: 0.5, gestureHpShare: 0.6 },
      },
    },
  },
  // Unnailed, he knows who pulled the stone out; nailed again, he does not turn over for nothing.
  yurazu: {
    year: 4,
    rules: {
      soothed: {
        tame: { ...CAPTURE_RULES.tame, goal: 90 },
        bind: { maxHpShare: 0.3, gestureHpShare: 0.4 },
      },
      repelled: {
        tame: { ...CAPTURE_RULES.tame, goal: 200 },
        bind: { maxHpShare: 0.5, gestureHpShare: 0.6 },
      },
    },
  },
  // Sent home from the parade with a kind word, or tied to its stone: it looks down, and knows those feet.
  miagero: {
    year: 5,
    rules: {
      soothed: {
        tame: { ...CAPTURE_RULES.tame, goal: 90 },
        bind: { maxHpShare: 0.3, gestureHpShare: 0.4 },
      },
      repelled: {
        tame: { ...CAPTURE_RULES.tame, goal: 200 },
        bind: { maxHpShare: 0.5, gestureHpShare: 0.6 },
      },
    },
  },
};

/** The hidden morale gauge runs from -MORALE_LIMIT (darkness) to +MORALE_LIMIT (light). */
export const MORALE_LIMIT = 100;
