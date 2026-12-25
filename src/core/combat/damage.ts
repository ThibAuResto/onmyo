import type { CombatRules, TypeChart } from './model';

export type Matchup = 'strong' | 'weak' | 'neutral';

/** How an attack type fares against a defender type, by the chart. */
export function matchupOf(attackType: string, defenderType: string, chart: TypeChart): Matchup {
  if (chart[attackType]?.includes(defenderType)) return 'strong';
  if (chart[defenderType]?.includes(attackType)) return 'weak';
  return 'neutral';
}

/** Damage factor of an attack type against a defender type. */
export function effectiveness(
  attackType: string,
  defenderType: string,
  chart: TypeChart,
  rules: CombatRules,
): number {
  const matchup = matchupOf(attackType, defenderType, chart);
  return matchup === 'neutral' ? 1 : rules[matchup];
}

export interface DamageInput {
  readonly power: number;
  /** The attacker's attack stat, and the defender's defense stat. */
  readonly attack: number;
  readonly defense: number;
  readonly effectiveness: number;
  /** The attacker landed its gesture. */
  readonly amplified: boolean;
  /** The defender landed its parry. */
  readonly parried: boolean;
  /** What goes through the defender's guard: 1 without one. */
  readonly through: number;
  /** Random draw in [0, 1): 0 deals full damage, near 1 loses the whole spread. */
  readonly roll: number;
}

/** Whole HP lost by the defender; at least 1. */
export function damage(input: DamageInput, rules: CombatRules): number {
  const raw =
    input.power *
    (input.attack / input.defense) *
    input.effectiveness *
    (input.amplified ? rules.amplify : 1) *
    (input.parried ? rules.parry : 1) *
    input.through *
    (1 - rules.spread * input.roll);
  return Math.max(1, Math.round(raw));
}
