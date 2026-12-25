import type { DialogueId } from './dialogues';
import type { ZoneKey } from './maps/zones';
import { ART_PALETTE as P } from './palette';

/**
 * The shiki's dreams (docs/year-4.md): the player leads the shiki, alone, on the
 * hill of the academy before there was a school. Neither fight nor failure: the
 * way in is the bed, the way out the foot of the hill.
 */
export const DREAM: ZoneKey = 'dream';

/** So big a moon, and snow: one sees as by day, in blue. */
export const DREAM_LIGHT = 0xa6b6e8;

/** The moon lies in the pond, far too big. Redrawn a few times a second, in whole pixels. */
export const DREAM_MOON = {
  /** Its middle, in tiles, and half its width, in px: flattened, it lies on the water. */
  at: { x: 17, y: 7.4 },
  radius: 104,
  flat: 0.62,
  tone: P.gold[0],
  shade: P.gold[1],
  /** Its seas: where from the middle, and half their width, as shares of its radius. */
  seas: [
    { x: -0.32, y: -0.25, half: 0.24 },
    { x: 0.28, y: 0.18, half: 0.3 },
    { x: 0.1, y: -0.5, half: 0.14 },
  ],
  alpha: 0.92,
  drawMs: 110,
  /** How far its rows slide when the water is still, then when it is touched, in px. */
  still: 1,
  broken: 13,
} as const;

/** The first dream: someone too big to be seen plays with the moon in the pond. */
export const DREAM_HILL = {
  /** The eye goes up to the pond, in tiles. */
  eye: { x: 17, y: 8.4, ms: 1800 },
  sleeve: {
    cloth: P.white,
    fold: P.washi[1],
    band: P.gold[0],
    /** Half its width, how far it hangs, then how its arm goes: leaning, and wider and wider, by the px. */
    half: 62,
    hangs: 176,
    arm: { leans: 0.75, widens: 0.55 },
    alpha: 0.86,
    /** It comes from this far above, in px, and back. */
    from: 420,
    downMs: 2600,
    upMs: 2200,
  },
  /** It pushes the moon, and the moon comes back: how many times, and how long each. */
  plays: 3,
  playMs: 1500,
  /** Its shadow goes over the hill, and does not end. */
  shadow: { alpha: 0.42, ms: 5200 },
  /** The moon in the water shuts, then opens. */
  blink: { shutMs: 260, heldMs: 220, openMs: 420 },
  afterMs: 900,
  says: {
    sleeve: 'y4DreamSleeve',
    game: 'y4DreamGame',
    shadow: 'y4DreamShadow',
    blink: 'y4DreamBlink',
  },
} as const satisfies { says: Readonly<Record<string, DialogueId>>; [key: string]: unknown };
