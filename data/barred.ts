import type { DialogueId } from './dialogues';
import type { DuelId, Leaning } from './duels';

/** The torii, the other way round (docs/year-5.md, step 9): the player bars it to Ren. */
export const BARRED = {
  duel: 'rivalYear5',
  /** From the player, in tiles: where he comes from, where he stops, and his young one beside him. */
  from: 7,
  stops: 2,
  speed: 2,
  /** How far below the player the camera looks. */
  watch: 2.1,
  zoom: 1.5,
  /** The lantern he carries, from the middle of him. */
  hand: { x: 13, y: 8 },
  panMs: 1300,
  comes: 'y5RenComes',
  /** What he owns up to, before the fifth goes back behind him. */
  fifth: { light: 'y5RenBound', dark: 'y5RenTamed' },
  sees: { light: 'y5BoundThere', dark: 'y5TamedThere' },
  waitMs: 1300,
  /** Seated, or lying down: how much of them no longer shows, in px, and how far down they go. */
  seated: { crop: 13, down: 6 },
  lying: { crop: 5, down: 3 },
  /** The fifth stands a little apart, the shiki lies a little closer, in px. */
  beside: 12,
  sits: ['y5RenSits', 'y5RenKnows'],
  asks: 'y5RenAfter',
  replies: ['y5RenDawn', 'y5RenQuiet'],
  last: 'y5ShikiLie',
} as const satisfies {
  duel: DuelId;
  fifth: Record<Leaning, DialogueId>;
  sees: Record<Leaning, DialogueId>;
  [key: string]: unknown;
};
