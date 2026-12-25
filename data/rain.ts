/** The rains of summer (docs/year-3.md, step 1): thin enough to read a face and a text through. */
export const RAIN = {
  /** How many drops over the view, how long each is in px, and how fast it falls, in px per second. */
  count: 110,
  lengths: [7, 9, 12],
  fall: [430, 640],
  /** How far the wind carries one aside, in px for each px it falls. */
  slant: 0.18,
  alpha: 0.42,
  /** Rounds where they land: how many at once, and how long each lasts. */
  splashes: 34,
  splashMs: 420,
  splashAlpha: 0.5,
  /** The light under the clouds: what the hour's own is multiplied by. */
  sky: 0xc6d0e2,
  /** It thins out in that long. */
  endMs: 3500,
} as const;
