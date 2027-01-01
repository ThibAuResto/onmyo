/** The notebooks of the title screen (#582): one per game. Sizes are in interface pixels. */

/** The brotherhoods', the one before the ceremony, a new one, and one that cannot be read. */
export const COVERS = ['ardemont', 'sagemer', 'sylvegarde', 'plain', 'blank', 'damaged'] as const;
export type Cover = (typeof COVERS)[number];

export const NOTEBOOK = {
  width: 164,
  height: 214,
  /** The front cover in the image, the pages' edge under it, and the strip the thread goes through. */
  cover: { x: 3, y: 3, width: 148, height: 180 },
  edge: 6,
  spine: 26,
  /** Where the thread goes round the back, as shares of the height. */
  holes: [0.09, 0.36, 0.64, 0.91],
  /** The painted card the player stands on, and the slip with their name. */
  card: { x: 44, y: 15, width: 92, height: 96 },
  /** Inside its frame, and what of the player's first frame shows there, drawn twice its size. */
  inside: { x: 48, y: 19, width: 84, height: 88 },
  bust: { x: 11, y: 8, width: 42, height: 44, zoom: 2 },
  label: { x: 40, y: 122, width: 100, height: 48 },
} as const;

export const NOTEBOOK_FILES = Object.fromEntries(
  COVERS.map((cover) => [cover, `assets/gen/notebooks/${cover}.png`]),
) as Readonly<Record<Cover, string>>;

/** The table they lie on: as large as the screen, in planks. */
export const DESK = {
  width: 640,
  height: 360,
  plank: 45,
  petals: [
    [38, 318, false],
    [60, 334, true],
    [596, 300, true],
    [22, 64, true],
    [570, 338, false],
  ],
} as const;
export const DESK_FILE = 'assets/gen/notebooks/desk.png';
