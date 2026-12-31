import type { Direction } from '../src/core/movement/Walker';
import type { ZoneKey } from './maps/zones';
import type { SheetKey } from './characters';
import type { DayKeyframe, SunHours } from '../src/core/lighting/dayCycle';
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

/** The summer of year 6 (docs/year-6.md): no moon rises. The night is darker, and still blue: one sees the way. */
export const MOONLESS_KEYFRAMES: readonly DayKeyframe[] = DAY_KEYFRAMES.map((key) =>
  key.lanterns === 1 ? { ...key, ambient: 0x32376c } : key,
);

/** The autumn of year 7 (docs/year-7.md): no moon either, a cold light by day, and a dusk with no gold in it. */
export const HELD_KEYFRAMES: readonly DayKeyframe[] = MOONLESS_KEYFRAMES.map((key) => {
  if (key.lanterns === 1) return key;
  return { ...key, ambient: key.lanterns === 0 ? 0xc6d0e8 : 0xa88ca4 };
});

/** The short days of winter: an hour of the clock, and the hour of the light above it has. */
export const WINTER_SUN: SunHours = [
  [0, 0],
  [6.5, 4.5],
  [8, 6.5],
  [9, 8],
  [15.5, 17],
  [17, 19],
  [18.5, 21],
  [24, 24],
];

/** Under the rain of a spring that has turned (docs/year-5.md): the night falls too soon for the season. */
export const LATE_SPRING_SUN: SunHours = [
  [0, 0],
  [7, 5],
  [9, 8],
  [16, 17],
  [17.5, 19],
  [19, 21],
  [24, 24],
];

/**
 * What a lantern or a campfire gives (data/maps/props.ts).
 * Every light sits on a visible source (fire, window); none floats alone.
 */
export const LANTERN_DEFAULTS: LanternLook = { radius: 96, color: 0xff9a3c, intensity: 1.4 };

/** Snow gives back what it gets: the lights keep this share there, or it turns to a white blot (#398). */
export const SNOW_LIGHT = 0.6;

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

/**
 * Eyes that send the lanterns' light back (docs/bestiary.md): where they are in
 * a frame, by sheet and by the way it faces, in px. They shine by themselves.
 */
export const EYES = {
  color: 0xf6d77a,
  size: 2,
  sheets: {
    okuro: {
      down: [
        [25, 23],
        [37, 23],
      ],
      up: [],
      left: [[11, 23]],
      right: [[51, 23]],
    },
    okuroSit: {
      down: [
        [25, 23],
        [37, 23],
      ],
      up: [],
      left: [[16, 22]],
      right: [[46, 22]],
    },
  },
} as const satisfies {
  color: number;
  size: number;
  sheets: Partial<Record<SheetKey, Record<Direction, readonly (readonly [number, number])[]>>>;
};

/** The lanterns each house keeps at the school: a third of these. */
export const HOUSE_LANTERNS = {
  zones: ['outdoor', 'shrine'] as readonly ZoneKey[],
  prop: 'stoneLantern',
} as const;
