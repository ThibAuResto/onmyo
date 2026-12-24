import type { GestureDef } from '../combat/model';

/**
 * The fight's short explanations (#50), each shown once, right before what it
 * is about: the first menu, the first gesture of each kind, the first parry.
 */
export const TIPS = ['menu', 'tap', 'hold', 'parry'] as const;
export type TipId = (typeof TIPS)[number];

export function isTipId(value: unknown): value is TipId {
  return TIPS.some((tip) => tip === value);
}

/** What the fight is about to show, as far as the tips care. */
export type TipMoment =
  | { readonly kind: 'menu' | 'parry' }
  | { readonly kind: 'gesture'; readonly gesture: GestureDef['kind'] };

/** The tip to show before `moment`, or null if the player has read it. */
export function tipBefore(moment: TipMoment, seen: readonly TipId[]): TipId | null {
  const tip = moment.kind === 'gesture' ? moment.gesture : moment.kind;
  return seen.includes(tip) ? null : tip;
}
