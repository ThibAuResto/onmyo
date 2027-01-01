import type { GestureDef } from '../combat/model';

/**
 * The fight's short explanations (#50), each shown once, right before what it
 * is about: the first menu, the first wild creature that may be kept (#588), the first
 * gesture of each kind, the first parry.
 */
export const TIPS = ['menu', 'wild', 'tap', 'hold', 'parry'] as const;
export type TipId = (typeof TIPS)[number];

export function isTipId(value: unknown): value is TipId {
  return TIPS.some((tip) => tip === value);
}

/** What the fight is about to show, as far as the tips care. */
export type TipMoment =
  /** `wild`: the creature faced may be captured. */
  | { readonly kind: 'menu'; readonly wild: boolean }
  | { readonly kind: 'parry' }
  | { readonly kind: 'gesture'; readonly gesture: GestureDef['kind'] };

/** The tip to show before `moment`, or null if the player has read it. */
export function tipBefore(moment: TipMoment, seen: readonly TipId[]): TipId | null {
  const due: readonly TipId[] =
    moment.kind === 'gesture'
      ? [moment.gesture]
      : moment.kind === 'menu' && moment.wild
        ? ['menu', 'wild']
        : [moment.kind];
  return due.find((tip) => !seen.includes(tip)) ?? null;
}
