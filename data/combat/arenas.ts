/** One row of hills: how high it rises, in pixels, and how many swells it has. */
interface HillDef {
  readonly color: number;
  readonly rise: number;
  readonly wave: number;
}

/** The place behind a fight (GAME_DESIGN.md §9.1): colours of the master palette, no picture. */
export interface ArenaDef {
  /** Bands of sky, from the top down. */
  readonly sky: readonly number[];
  /** Its place as a share of the sky, its radius in pixels. */
  readonly moon: {
    readonly x: number;
    readonly y: number;
    readonly size: number;
    readonly color: number;
    readonly halo: number;
  } | null;
  readonly hills: readonly HillDef[];
  readonly torii: { readonly color: number; readonly dark: number; readonly light: number } | null;
  readonly ground: number;
  readonly groundLight: number;
  readonly groundDark: number;
  readonly shadow: number;
}

const NIGHT = {
  sky: [0x1b1f3b, 0x1b1f3b, 0x2a3160, 0x2a3160, 0x2a3160],
  moon: { x: 0.5, y: 0.3, size: 34, color: 0xf6d77a, halo: 0x3d4a8a },
  hills: [
    { color: 0x2a3160, rise: 46, wave: 9 },
    { color: 0x1b1f3b, rise: 26, wave: 14 },
  ],
  torii: null,
  ground: 0x1f3a2b,
  groundLight: 0x2f5a3a,
  groundDark: 0x121018,
  shadow: 0x121018,
} as const satisfies ArenaDef;

export const ARENAS = {
  day: {
    sky: [0x5fa8c8, 0x5fa8c8, 0xa9dcec, 0xa9dcec, 0xf4ead5],
    moon: null,
    hills: [
      { color: 0x8cbf5f, rise: 46, wave: 9 },
      { color: 0x4f8a4b, rise: 24, wave: 14 },
    ],
    torii: null,
    ground: 0x8cbf5f,
    groundLight: 0xc4e08a,
    groundDark: 0x4f8a4b,
    shadow: 0x4f8a4b,
  },
  night: NIGHT,
  /** The shrine's court under the full moon: the duel, and the climax. */
  shrine: {
    ...NIGHT,
    torii: { color: 0xc23b22, dark: 0x8c1c13, light: 0xf6d77a },
    ground: 0x4a4a52,
    groundLight: 0x75757f,
    groundDark: 0x2b2b30,
    shadow: 0x2b2b30,
  },
} as const satisfies Record<string, ArenaDef>;

/** The title screen: the shrine again, its moon rising through the gate, under the game's name. */
export const TITLE_ARENA: ArenaDef = {
  ...ARENAS.shrine,
  moon: { ...NIGHT.moon, y: 0.72 },
};

export type ArenaId = keyof typeof ARENAS;

/** Hours the night's arena shows at: from the first, round midnight, to the second. */
const NIGHT_FROM = 19;
const NIGHT_TO = 6;

/** Where a fight takes place: the story's nights at the shrine, else the field at that hour. */
export function arenaOf(
  kind: 'wild' | 'duel' | 'exam' | 'climax',
  night: boolean,
  hour: number,
): ArenaId {
  if (kind === 'climax' || (kind === 'duel' && night)) return 'shrine';
  if (night) return 'night';
  return kind === 'wild' && (hour >= NIGHT_FROM || hour < NIGHT_TO) ? 'night' : 'day';
}
