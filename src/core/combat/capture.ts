import type { GestureResult } from './GestureRun';
import type { Bond, CaptureMethod, CaptureRules, Rank } from './model';

/**
 * The school rule (GAME_DESIGN.md §3.2): in year N, a student may approach,
 * and so capture, a creature of rank N or less.
 */
export function mayCapture(rank: Rank, year: number): boolean {
  return rank <= year;
}

/**
 * Trust one taming cast earns: more while the creature is still in good
 * health, and more again when the spell's gesture landed (#58).
 */
export function tameGain(
  hp: number,
  maxHp: number,
  rules: Pick<CaptureRules, 'tame'>,
  gesture: GestureResult,
): number {
  const { gain, healthyGain, healthyShare, gestureFactor } = rules.tame;
  const base = hp > maxHp * healthyShare ? healthyGain : gain;
  return gesture === 'success' ? Math.round(base * gestureFactor) : base;
}

/**
 * A binding holds only on a creature weakened enough: a little less weakened
 * when the spell's gesture landed (#58).
 */
export function bindHolds(
  hp: number,
  maxHp: number,
  rules: Pick<CaptureRules, 'bind'>,
  gesture: GestureResult,
): boolean {
  const { maxHpShare, gestureHpShare } = rules.bind;
  return hp <= maxHp * (gesture === 'success' ? gestureHpShare : maxHpShare);
}

/** The bond a capture makes, by method. */
export function bondOf(species: string, method: CaptureMethod, rules: CaptureRules): Bond {
  return { species, method, ...rules.outcome[method] };
}
