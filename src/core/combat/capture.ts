import type { Bond, CaptureMethod, CaptureRules, Rank } from './model';

/**
 * The school rule (GAME_DESIGN.md §3.2): in year N, a student may approach,
 * and so capture, a creature of rank N or less.
 */
export function mayCapture(rank: Rank, year: number): boolean {
  return rank <= year;
}

/** Trust one taming cast earns: more while the creature is still in good health. */
export function tameGain(hp: number, maxHp: number, rules: CaptureRules): number {
  const { gain, healthyGain, healthyShare } = rules.tame;
  return hp > maxHp * healthyShare ? healthyGain : gain;
}

/** A binding holds only on a creature weakened enough. */
export function bindHolds(hp: number, maxHp: number, rules: CaptureRules): boolean {
  return hp <= maxHp * rules.bind.maxHpShare;
}

/** The bond a capture makes, by method. */
export function bondOf(species: string, method: CaptureMethod, rules: CaptureRules): Bond {
  return { species, method, ...rules.outcome[method] };
}
