import type { DayKeyframe } from '../src/core/lighting/dayCycle';
import type { LanternLook } from '../src/core/lighting/lanterns';

/** Real minutes for one game day at normal speed. */
export const DAY_LENGTH_SECONDS = 20 * 60;

/** Hour a new game starts at. */
export const START_HOUR = 10;

/**
 * Light through the day, outdoors. Between two keyframes the colour blends.
 * Night is a dim blue, never black: the map must stay readable.
 */
export const DAY_KEYFRAMES: readonly DayKeyframe[] = [
  { hour: 0, ambient: 0x3a3f78, lanterns: 1 },
  { hour: 4.5, ambient: 0x3a3f78, lanterns: 1 },
  { hour: 6.5, ambient: 0xd8a8a0, lanterns: 0.4 },
  { hour: 8, ambient: 0xffffff, lanterns: 0 },
  { hour: 17, ambient: 0xffffff, lanterns: 0 },
  { hour: 19, ambient: 0xf0a070, lanterns: 0.4 },
  { hour: 21, ambient: 0x3a3f78, lanterns: 1 },
];

/**
 * What a lantern or a campfire gives (data/maps/props.ts).
 * Every light sits on a visible source (fire, window); none floats alone.
 */
export const LANTERN_DEFAULTS: LanternLook = { radius: 96, color: 0xff9a3c, intensity: 1.4 };

/** Colour of a lit window pane at night: it shines by itself, as bright as the lanterns burn. */
export const WINDOW_GLOW = 0xffd27a;

/** What a lit pane throws on the wood around it: how opaque, one ring of pixels. */
export const WINDOW_HALO = 0.35;

/** Debug: speeds the `debugTime` action steps through (×60: a day in 20 s). */
export const DEBUG_TIME_SPEEDS: readonly number[] = [1, 60, 600];

/** How a creature shines: from its brightest to a share of it and back, over that long. */
export const SHINE = { everyMs: 4200, least: 0.45 } as const;

/** The moon in the flooded fields: how strong it lies at night, and how often the water moves it. */
export const FIELD_MOON = {
  frames: ['fieldMoon0', 'fieldMoon1'],
  alpha: 0.85,
  rippleMs: 700,
} as const;
