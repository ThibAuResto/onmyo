/**
 * The combat domain: what the data in `data/combat/` describes.
 * Ids (types, attacks, species) are plain strings here; the data narrows them.
 */

/** Press once while a cursor sweeps a bar: success if close enough to the target. */
export interface TapGesture {
  readonly kind: 'tap';
  /** How long the cursor takes to sweep the bar. No press by then is a miss. */
  readonly durationMs: number;
  /** When the cursor is on the target. */
  readonly targetMs: number;
  /** How far from the target a press still counts, either way. */
  readonly toleranceMs: number;
}

/** Hold, then let go: success if the hold lasted between `minMs` and `maxMs`. */
export interface HoldGesture {
  readonly kind: 'hold';
  readonly minMs: number;
  readonly maxMs: number;
  /** No hold started by then is a miss. */
  readonly timeoutMs: number;
}

export type GestureDef = TapGesture | HoldGesture;

export interface AttackDef {
  /** Text key of its name. */
  readonly name: string;
  readonly type: string;
  readonly power: number;
  readonly gesture: GestureDef;
}

export interface SpeciesDef {
  /** Invented, the same in every language: not a text key. */
  readonly name: string;
  readonly type: string;
  /** Texture key of its character sheet. */
  readonly sheet: string;
  readonly hp: number;
  readonly attack: number;
  readonly defense: number;
  /** Attack ids, in menu order. */
  readonly attacks: readonly string[];
}

/** Each type, and the types it is strong against. Any pair not listed is neutral. */
export type TypeChart = Readonly<Record<string, readonly string[]>>;

/** Tuning shared by every fight. */
export interface CombatRules {
  /** Damage factor of an amplified attack. */
  readonly amplify: number;
  /** Damage factor of a parried attack. */
  readonly parry: number;
  /** Damage factor on a strong / weak type match. */
  readonly strong: number;
  readonly weak: number;
  /** Random spread: damage loses up to this share. */
  readonly spread: number;
  /** The timing the defender must hit to parry. */
  readonly parryGesture: TapGesture;
}
