/** The title's picture (#243), in world px: where the sea starts, and what stands where. */
export const TITLE_ART = {
  width: 640,
  height: 360,
  sea: 196,
  moon: { x: 560, y: 132, r: 27 },
  /** Back, and larger: clear of the name of the game, for one to see who is on it. */
  moonBack: { x: 540, y: 124, r: 33 },
  /** The gate and the boat: the middle of their foot. */
  gate: { x: 536, y: 292 },
  ship: { x: 92, y: 326 },
  /** The island: its middle, half its width, how high it rises. */
  shore: { x: 288, half: 236, rise: 26 },
} as const;

/**
 * How the title looks: as it always has, without a moon once the story has lost
 * it, then as the last ending seen left it (docs/year-7.md, step 13).
 */
export const TITLE_LOOKS = ['first', 'moonless', 'freed', 'stayed'] as const;
export type TitleLook = (typeof TITLE_LOOKS)[number];

export const TITLE_FILES: Readonly<Record<TitleLook, string>> = {
  first: 'assets/gen/backdrops/title.png',
  moonless: 'assets/gen/backdrops/title-moonless.png',
  freed: 'assets/gen/backdrops/title-freed.png',
  stayed: 'assets/gen/backdrops/title-stayed.png',
};
