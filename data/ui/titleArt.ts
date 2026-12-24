/** The title's picture (#243), in world px: where the sea starts, and what stands where. */
export const TITLE_ART = {
  width: 640,
  height: 360,
  sea: 196,
  moon: { x: 560, y: 132, r: 27 },
  /** The gate and the boat: the middle of their foot. */
  gate: { x: 536, y: 292 },
  ship: { x: 92, y: 326 },
  /** The island: its middle, half its width, how high it rises. */
  shore: { x: 288, half: 236, rise: 26 },
} as const;

export const TITLE_FILE = 'assets/gen/backdrops/title.png';
