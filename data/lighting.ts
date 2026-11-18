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
 * A light placed in Tiled without its own properties: a campfire glow.
 * Every light sits on a visible source (fire, window); none floats alone.
 */
export const LANTERN_DEFAULTS: LanternLook = { radius: 48, color: 0xff9a3c, intensity: 1.4 };

/**
 * Colour of a lit window pane at night (Tiled `windows` layer). The pane
 * itself shines, as bright as the lanterns burn; no halo spills on the wall.
 */
export const WINDOW_GLOW = 0xffd27a;

/**
 * The faint reflection around a lit pane: opacity of each ring of pixels,
 * nearest first. Kept low: a hint of light on the frame, not a halo.
 */
export const WINDOW_HALO_ALPHAS: readonly number[] = [0.3, 0.12];

/** Debug: speeds the `debugTime` action steps through (×60: a day in 20 s). */
export const DEBUG_TIME_SPEEDS: readonly number[] = [1, 60, 600];

/**
 * Frame rate limits, the first one by default (GAME_DESIGN.md §10.3); 0 = no
 * limit, the screen's own rate. A limit is a ceiling: 120 on a 60 Hz screen
 * gives 60. The `debugFps` action steps through them.
 */
export const FPS_LIMITS: readonly number[] = [120, 60, 30, 0];
