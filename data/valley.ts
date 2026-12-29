import type { SfxId } from './audio/sfx';
import type { ZoneKey } from './maps/zones';
import type { TrackId } from './music/tracks';

/**
 * The cherry valley (docs/year-5.md, step 3): the nearer to the rope, the less
 * one hears, birds and instruments alike. Nobody says so. Past it, nothing at all.
 */
export const VALLEY = {
  zone: 'valley',
  /** Where the rope hangs, in the map's `story` layer. */
  rope: 'rope',
  /** From how many tiles south of the rope each track plays, the farthest first. */
  tracks: [
    { from: 15, track: 'valley' },
    { from: 7, track: 'valleyThin' },
    { from: 0, track: 'valleyLast' },
  ],
  /** How long the music takes to die past the rope, and to come back. */
  hushMs: 1600,
  birds: {
    sound: 'bird',
    /** None nearer than that, in tiles; from the other on, as many as there are. */
    from: 5,
    all: 18,
    /** Between two songs, in ms, when they all sing; and the least there ever is. */
    everyMs: [900, 3200],
    /** They sleep at night. */
    day: { from: 5, to: 19.5 },
    volume: [0.35, 1],
    /** How many are left once it rains. */
    inRain: 0.4,
  },
} as const satisfies {
  readonly zone: ZoneKey;
  readonly tracks: readonly { readonly from: number; readonly track: TrackId }[];
  readonly birds: { readonly sound: SfxId; readonly [key: string]: unknown };
  readonly [key: string]: unknown;
};
