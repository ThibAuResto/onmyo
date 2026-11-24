/**
 * What holds the player in the world. One value, so two windows can never be
 * open at once: anything but `free` blocks walking and opening another.
 * `ceremony`: a step of the ceremony plays (src/scenes/ShrineCeremony.ts).
 */
export type Hold = 'free' | 'leaving' | 'talking' | 'fighting' | 'menu' | 'ceremony';

export interface OpeningInput<N, W> {
  hold: Hold;
  /** True mid-step: nothing opens until the player stands on a tile. */
  moving: boolean;
  /** Pressed this frame. */
  confirm: boolean;
  menu: boolean;
  /** Who stands right in front of the player, if anyone. */
  npc: N | null;
  wild: W | null;
}

export type Opening<N, W> =
  { kind: 'talk'; npc: N } | { kind: 'fight'; wild: W } | { kind: 'menu' } | null;

/**
 * The one window to open this frame, if any. Confirm on someone wins over the
 * menu; an NPC wins over a wild creature (the map tests keep them apart anyway).
 */
export function chooseOpening<N, W>(input: OpeningInput<N, W>): Opening<N, W> {
  if (input.hold !== 'free' || input.moving) return null;
  if (input.confirm && input.npc !== null) return { kind: 'talk', npc: input.npc };
  if (input.confirm && input.wild !== null) return { kind: 'fight', wild: input.wild };
  if (input.menu) return { kind: 'menu' };
  return null;
}
