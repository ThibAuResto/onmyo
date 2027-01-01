import { ART_PALETTE as P } from './palette';
import type { AttackId } from './combat/creatures';

/** One pixelfx effect played in a sheet: which, from when, and where from the target's feet, in world px. */
export interface EffectPart {
  /** Its file in scripts/vendor/pixelfx/src/fx/. */
  readonly fx: string;
  /** Where its own time starts, in s: what comes before is the wind-up nobody waits for in a fight. */
  readonly from?: number;
  /** When it starts in the sheet, in s of the sheet. */
  readonly delay?: number;
  /** How much faster than drawn it plays. */
  readonly speed?: number;
  readonly x?: number;
  readonly y?: number;
  /** When it dies down, in s of the sheet: for an effect longer than the sheet. */
  readonly until?: number;
  /** Its colours, darkest first, and its own settings. */
  readonly options: Readonly<Record<string, unknown>>;
}

export interface EffectRecipe {
  readonly parts: readonly EffectPart[];
  /** How long the sheet lasts, in s. */
  readonly seconds: number;
  /** Plays round and round. */
  readonly loop?: true;
  /** Every colour it may use: the pixels drawn go to the nearest. */
  readonly colors: readonly string[];
}

/** An attack's: it lands on its target. */
export interface AttackRecipe extends EffectRecipe {
  /** When it lands, in ms: the target shakes and the hit is heard then. */
  readonly hitMs: number;
}

export const EFFECT_FPS = 20;

/** Its result stays this long on a gesture's bar; the blow lands at the end (#326). */
export const GESTURE_PAUSE_MS = 450;

const FIRE = [
  P.lines.vermilion,
  P.vermilion[0],
  P.vermilion[1],
  P.vermilion[2],
  P.autumn[3],
  P.gold[1],
  P.gold[0],
  P.washi[0],
  P.white,
];
const WATER = [
  P.indigo[0],
  P.sea[0],
  P.sea[2],
  P.sea[3],
  P.water[1],
  P.water[2],
  P.snow[2],
  P.white,
];
const LEAF = [
  P.cedar[0],
  P.green[0],
  P.green[1],
  P.green[2],
  P.green[3],
  P.green[4],
  P.washi[0],
  P.white,
];
const BARK = [P.lines.wood, P.wood[0], P.wood[1], P.wood[2], P.wood[3], P.washi[2], P.washi[0]];
const WIND = [P.indigo[2], P.indigo[3], P.sea[3], P.water[1], P.water[2], P.snow[2], P.white];
const STONE = [P.ink, P.wood[0], P.earth[0], P.stone[2], P.earth[1], P.earth[3], P.washi[0]];
const NIGHT = [
  P.ink,
  P.hairInk[1],
  P.indigo[0],
  P.plum[0],
  P.plum[1],
  P.plum[2],
  P.plum[3],
  P.washi[0],
];
const MUD = [
  P.lines.wood,
  P.wood[0],
  P.wood[1],
  P.tea[0],
  P.earth[0],
  P.earth[1],
  P.earth[3],
  P.washi[0],
];
const SPIRIT = [P.indigo[0], P.indigo[1], P.indigo[2], P.indigo[3], P.snow[1], P.white];
/** What Shinro breathes out: the mist of data/mist.ts. */
const HAZE = [P.indigo[2], P.snow[0], P.snow[0], P.snow[1], P.snow[2], P.white];
/** What a stove gone cold still gives. */
const SMOKE = [P.stone[0], P.stone[1], P.stone[2], P.stone[3], P.snow[1], P.white];
const ICE = [P.indigo[2], P.indigo[3], P.snow[0], P.snow[1], P.snow[2], P.white];
const ECHO = [P.indigo[0], P.indigo[2], P.plum[2], P.plum[3], P.snow[1], P.white];
const PETAL = [P.blossom[0], P.blossom[1], P.blossom[2], P.blossom[3], P.blossom[4], P.white];
const MOON = [P.lines.gold, P.gold[2], P.gold[1], P.gold[0], P.washi[0], P.white];
const PAPER = [P.stone[2], P.washi[2], P.washi[1], P.washi[0], P.white];
const SEAL = [P.ink, P.lines.vermilion, P.vermilion[0], P.vermilion[1], P.vermilion[3], P.white];
const MAPLE = [
  ...[P.green[0], P.green[1], P.green[2], P.green[4]],
  ...[P.ginkgo[0], P.ginkgo[1], P.ginkgo[2], P.ginkgo[4]],
  ...[P.autumn[0], P.autumn[1], P.autumn[2], P.autumn[4]],
];

/** The same effect several times over, each at its own place and moment. */
const every = (parts: readonly Partial<EffectPart>[], shared: EffectPart): EffectPart[] =>
  parts.map((part) => ({ ...shared, ...part, options: { ...shared.options, ...part.options } }));

/**
 * What each attack looks like on its target (#326). Seen from the attacker's
 * side, going right: the scene mirrors it when the foe strikes.
 */
export const ATTACK_EFFECTS: Record<AttackId, AttackRecipe> = {
  wispDance: {
    parts: [
      { fx: 'fire/fire-ring', until: 1.05, speed: 1.8, options: { palette: FIRE, reach: 62 } },
    ],
    seconds: 1.3,
    hitMs: 100,
    colors: FIRE,
  },
  cinderLeap: {
    parts: [
      {
        fx: 'fire/flame-pillar',
        from: 0.35,
        until: 1.1,
        speed: 2,
        options: { palette: FIRE, height: 66 },
      },
    ],
    seconds: 1.3,
    hitMs: 150,
    colors: [...FIRE, P.stone[1]],
  },
  waterJet: {
    parts: [
      {
        fx: 'water/splash',
        from: 0.3,
        speed: 1.4,
        x: -20,
        options: { palette: WATER, stone: false },
      },
      {
        fx: 'water/splash',
        from: 0.3,
        delay: 0.15,
        speed: 1.4,
        x: 18,
        y: 6,
        options: { palette: WATER, stone: false, seed: 8 },
      },
    ],
    seconds: 1.1,
    hitMs: 100,
    colors: WATER,
  },
  flashFlood: {
    parts: [
      { fx: 'water/wave-crash', from: 0.5, speed: 2, x: -4, y: -6, options: { palette: WATER } },
      {
        fx: 'water/wave-crash',
        from: 0.5,
        delay: 0.12,
        speed: 2,
        x: -22,
        y: 4,
        options: { palette: WATER, seed: 2 },
      },
    ],
    seconds: 1.4,
    hitMs: 350,
    colors: WATER,
  },
  bambooLash: {
    parts: [
      {
        fx: 'nature/vine-whip',
        from: 0.2,
        speed: 1.3,
        x: -58,
        options: { palette: LEAF, thorn: LEAF.slice(2, 6), soil: STONE },
      },
    ],
    seconds: 0.95,
    hitMs: 250,
    colors: [...LEAF, ...STONE],
  },
  rootGrip: {
    // Roots rather than shadows: the same arms, in bark and moss.
    parts: [
      {
        fx: 'shadow/shadow-tendrils',
        from: 0.2,
        until: 1.15,
        speed: 2,
        options: { palette: [...BARK.slice(0, 5), P.green[3], P.green[4]], seed: 11 },
      },
    ],
    seconds: 1.35,
    hitMs: 200,
    colors: [...BARK, ...LEAF],
  },
  galeDash: {
    parts: every(
      [
        { x: -34, y: -14 },
        { x: -14, y: 0, delay: 0.14 },
      ],
      {
        fx: 'melee/double-slash',
        options: { palette: WIND, sparks: [P.white, P.water[2], P.water[1], P.water[1]] },
      },
    ),
    seconds: 0.85,
    hitMs: 100,
    colors: WIND,
  },
  rockShove: {
    parts: [
      {
        fx: 'nature/earth-spike',
        from: 0.2,
        until: 1.2,
        speed: 1.9,
        options: { palette: STONE, glow: MOON, height: 62 },
      },
    ],
    seconds: 1.4,
    hitMs: 150,
    colors: [...STONE, ...MOON],
  },
  nightCry: {
    parts: [
      {
        fx: 'melee/scythe-reap',
        from: 0.2,
        speed: 1.6,
        x: -12,
        y: -8,
        options: { palette: NIGHT },
      },
    ],
    seconds: 1.1,
    hitMs: 200,
    colors: NIGHT,
  },
  blackCloud: {
    parts: [
      {
        fx: 'shadow/dark-explosion',
        from: 0.4,
        until: 1.2,
        speed: 2.2,
        options: { palette: NIGHT },
      },
    ],
    seconds: 1.4,
    hitMs: 200,
    colors: NIGHT,
  },
  muddyPlea: {
    parts: [{ fx: 'shadow/grasping-hands', from: 0.15, speed: 2, options: { palette: MUD } }],
    seconds: 1.35,
    hitMs: 200,
    colors: MUD,
  },
  oldPlough: {
    parts: [
      {
        fx: 'nature/quake',
        from: 0.1,
        speed: 2,
        options: { palette: MUD, glow: SPIRIT, reach: 70 },
      },
    ],
    seconds: 1.4,
    hitMs: 100,
    colors: [...MUD, ...SPIRIT],
  },
  throatGleam: {
    parts: [{ fx: 'holy/sunburst', y: -46, speed: 1.5, until: 0.5, options: { palette: MOON } }],
    seconds: 0.8,
    hitMs: 100,
    colors: MOON,
  },
  sleepingMoon: {
    parts: [{ fx: 'arcane/star-fall', from: 0.2, speed: 1.7, options: { palette: MOON } }],
    seconds: 1.3,
    hitMs: 200,
    colors: MOON,
  },
  farDrum: {
    parts: every([{}, { delay: 0.3, options: { seed: 3 } }, { delay: 0.6, options: { seed: 9 } }], {
      fx: 'impacts/heavy-landing',
      speed: 1.6,
      options: { palette: WIND, stone: P.sea[3] },
    }),
    seconds: 1.4,
    hitMs: 50,
    colors: WIND,
  },
  gustInTime: {
    parts: every(
      [
        { x: -26, y: -2 },
        { x: 24, y: 4, delay: 0.1, options: { seed: 8 } },
      ],
      {
        fx: 'nature/leaf-storm',
        speed: 1.6,
        until: 0.95,
        options: { palette: WIND, leaves: MAPLE },
      },
    ),
    seconds: 1.2,
    hitMs: 150,
    colors: [...WIND, ...MAPLE],
  },
  fireAtSea: {
    parts: every(
      [
        { x: -34, y: 0 },
        { x: 0, y: 6, delay: 0.12, options: { seed: 5 } },
        { x: 34, y: -2, delay: 0.24, options: { seed: 9 } },
      ],
      {
        fx: 'fire/flame-pillar',
        from: 0.35,
        until: 1,
        speed: 2,
        options: { palette: FIRE, height: 34 },
      },
    ),
    seconds: 1.3,
    hitMs: 150,
    colors: [...FIRE, P.stone[1]],
  },
  lanternKnock: {
    parts: [
      { fx: 'impacts/heavy-landing', speed: 1.6, options: { palette: MOON, stone: P.stone[2] } },
      { fx: 'fire/fire-ring', until: 0.9, speed: 2, options: { palette: FIRE, reach: 44 } },
    ],
    seconds: 1.1,
    hitMs: 100,
    colors: [...FIRE, ...MOON, P.stone[2]],
  },
  roundDrop: {
    parts: [
      { fx: 'water/splash', from: 0.2, speed: 1.3, options: { palette: WATER, stone: false } },
    ],
    seconds: 1.1,
    hitMs: 150,
    colors: WATER,
  },
  slowShower: {
    parts: every(
      [
        { x: -34, y: -4 },
        { x: 26, y: 2, delay: 0.16, options: { seed: 4 } },
        { x: -6, y: 8, delay: 0.32, options: { seed: 7 } },
        { x: 40, y: -6, delay: 0.46, options: { seed: 11 } },
      ],
      {
        fx: 'water/splash',
        from: 0.3,
        speed: 1.7,
        options: { palette: WATER, stone: false },
      },
    ),
    seconds: 1.4,
    hitMs: 200,
    colors: WATER,
  },
  inABlink: {
    parts: every(
      [
        { x: -20, y: -10 },
        { x: 10, y: 4, delay: 0.1 },
      ],
      {
        fx: 'melee/double-slash',
        options: { palette: LEAF, sparks: [P.white, P.green[4], P.green[3], P.green[2]] },
      },
    ),
    seconds: 0.85,
    hitMs: 100,
    colors: LEAF,
  },
  strayCone: {
    parts: [
      { fx: 'impacts/heavy-landing', speed: 1.6, options: { palette: BARK, stone: P.wood[2] } },
      {
        fx: 'nature/leaf-storm',
        speed: 1.6,
        until: 0.95,
        options: { palette: LEAF, leaves: LEAF.slice(1, 6) },
      },
    ],
    seconds: 1.2,
    hitMs: 100,
    colors: [...BARK, ...LEAF],
  },
  stepBehind: {
    parts: [
      {
        fx: 'shadow/shadow-tendrils',
        from: 0.2,
        until: 1.15,
        speed: 2,
        options: { palette: NIGHT },
      },
    ],
    seconds: 1.35,
    hitMs: 200,
    colors: NIGHT,
  },
  hillShadow: {
    parts: every(
      [
        { x: 0, y: -3 },
        { x: -36, y: 3, delay: 0.1 },
        { x: 36, y: 4, delay: 0.15 },
      ],
      { fx: 'shadow/shadow-flames', speed: 1.4, until: 0.95, options: { palette: NIGHT } },
    ),
    seconds: 1.2,
    hitMs: 150,
    colors: NIGHT,
  },
  petalTooMany: {
    parts: every(
      [
        { x: -22, y: -4 },
        { x: 20, y: 2, delay: 0.12, options: { seed: 5 } },
      ],
      {
        fx: 'nature/leaf-storm',
        speed: 1.7,
        until: 0.95,
        options: { palette: PETAL, leaves: PETAL },
      },
    ),
    seconds: 1.2,
    hitMs: 150,
    colors: PETAL,
  },
  fallingSheet: {
    parts: [
      {
        fx: 'impacts/heavy-landing',
        speed: 1.4,
        options: { palette: PETAL, stone: P.blossom[1] },
      },
      { fx: 'fire/fire-ring', until: 0.9, speed: 2, options: { palette: WIND, reach: 60 } },
    ],
    seconds: 1.2,
    hitMs: 100,
    colors: [...PETAL, ...WIND],
  },
  veiledMoon: {
    parts: [
      { fx: 'holy/sunburst', y: -40, speed: 1.1, until: 0.85, options: { palette: MOON } },
      {
        fx: 'fire/fire-ring',
        delay: 0.15,
        until: 0.9,
        speed: 1.6,
        options: { palette: HAZE, reach: 56 },
      },
    ],
    seconds: 1.3,
    hitMs: 150,
    colors: [...MOON, ...HAZE],
  },
  openingHalo: {
    parts: every([{}, { delay: 0.18, options: { palette: MOON, reach: 76 } }], {
      fx: 'fire/fire-ring',
      until: 1.05,
      speed: 1.6,
      options: { palette: MOON, reach: 46 },
    }),
    seconds: 1.4,
    hitMs: 100,
    colors: MOON,
  },
  slowCircles: {
    parts: every(
      [
        { x: -20, y: -12 },
        { x: 20, y: 0, delay: 0.24 },
      ],
      { fx: 'melee/scythe-reap', from: 0.2, speed: 1.5, options: { palette: NIGHT } },
    ),
    seconds: 1.3,
    hitMs: 200,
    colors: NIGHT,
  },
  untilWhen: {
    parts: every(
      [
        {},
        { delay: 0.2, options: { palette: ECHO, reach: 56 } },
        { delay: 0.4, options: { palette: NIGHT, reach: 76 } },
      ],
      { fx: 'fire/fire-ring', until: 1, speed: 1.9, options: { palette: NIGHT, reach: 36 } },
    ),
    seconds: 1.5,
    hitMs: 100,
    colors: [...NIGHT, ...ECHO],
  },
  dayGivenBack: {
    parts: [
      { fx: 'holy/sunburst', y: -40, speed: 1.3, until: 0.75, options: { palette: MOON } },
      {
        fx: 'holy/feather-burst',
        y: -40,
        speed: 1.8,
        until: 1,
        options: { palette: ICE, glow: P.gold[0] },
      },
    ],
    seconds: 1.2,
    hitMs: 150,
    colors: [...MOON, ...ICE],
  },
  iceChime: {
    parts: every(
      [
        { x: -30, y: 2 },
        { x: 4, y: -4, delay: 0.14, options: { seed: 4 } },
        { x: 34, y: 4, delay: 0.28, options: { seed: 8 } },
      ],
      {
        fx: 'nature/earth-spike',
        from: 0.2,
        until: 1,
        speed: 2,
        options: { palette: ICE, glow: MOON, height: 40 },
      },
    ),
    seconds: 1.3,
    hitMs: 150,
    colors: [...ICE, ...MOON],
  },
  // The same blow twice: the echo comes a beat late, and paler.
  saidAgain: {
    parts: [
      { fx: 'impacts/crit-hit', y: -34, speed: 1.6, options: { palette: ECHO } },
      {
        fx: 'impacts/crit-hit',
        x: 12,
        y: -44,
        delay: 0.42,
        speed: 1.6,
        options: { palette: HAZE },
      },
    ],
    seconds: 1.2,
    hitMs: 80,
    colors: [...ECHO, ...HAZE],
  },
  lateShout: {
    parts: every([{}, { delay: 0.3, options: { palette: HAZE, reach: 70 } }], {
      fx: 'fire/fire-ring',
      until: 1.05,
      speed: 1.8,
      options: { palette: ECHO, reach: 50 },
    }),
    seconds: 1.5,
    hitMs: 100,
    colors: [...ECHO, ...HAZE],
  },
  scaldingPebble: {
    parts: [
      { fx: 'impacts/heavy-landing', speed: 1.5, options: { palette: STONE, stone: P.stone[1] } },
      { fx: 'fire/fire-ring', until: 0.8, speed: 2.2, options: { palette: FIRE, reach: 30 } },
    ],
    seconds: 1.2,
    hitMs: 100,
    colors: [...STONE, ...FIRE, P.stone[1]],
  },
  slowTurn: {
    parts: [
      {
        fx: 'nature/quake',
        from: 0.1,
        speed: 2,
        options: { palette: STONE, glow: FIRE, reach: 84 },
      },
    ],
    seconds: 1.5,
    hitMs: 150,
    colors: [...STONE, ...FIRE],
  },
  longBreath: {
    parts: every(
      [
        { x: -30, y: 2 },
        { x: 4, y: -4, delay: 0.14, options: { seed: 5 } },
        { x: 34, y: 4, delay: 0.28, options: { seed: 9 } },
      ],
      { fx: 'shadow/shadow-flames', speed: 1.1, until: 1.1, options: { palette: HAZE } },
    ),
    seconds: 1.4,
    hitMs: 200,
    colors: HAZE,
  },
  hillOfMist: {
    parts: [{ fx: 'water/wave-crash', speed: 2.3, options: { palette: HAZE } }],
    seconds: 1.4,
    hitMs: 120,
    colors: HAZE,
  },
  poolLight: {
    parts: [
      { fx: 'fire/fire-ring', until: 1.05, speed: 1.6, options: { palette: MOON, reach: 58 } },
      { fx: 'holy/sunburst', delay: 0.2, y: -20, speed: 1.3, until: 1, options: { palette: MOON } },
    ],
    seconds: 1.3,
    hitMs: 200,
    colors: MOON,
  },
  emberFeather: {
    parts: every(
      [
        { x: -18, y: -6 },
        { x: 16, y: 0, delay: 0.12, options: { seed: 9 } },
      ],
      {
        fx: 'nature/leaf-storm',
        speed: 1.8,
        until: 0.95,
        options: { palette: MOON, leaves: MOON.slice(2) },
      },
    ),
    seconds: 1.2,
    hitMs: 120,
    colors: MOON,
  },
  stillPassing: {
    parts: every([{ x: -14 }, { x: 14, delay: 0.3 }], {
      fx: 'water/wave-crash',
      speed: 2.3,
      options: { palette: WATER },
    }),
    seconds: 1.6,
    hitMs: 200,
    colors: WATER,
  },
  tailAtLast: {
    parts: [
      { fx: 'impacts/heavy-landing', speed: 1.5, options: { palette: WATER, stone: P.sea[2] } },
      { fx: 'fire/fire-ring', until: 0.9, speed: 2, options: { palette: WATER, reach: 64 } },
    ],
    seconds: 1.2,
    hitMs: 100,
    colors: WATER,
  },
  cutKnot: {
    parts: every(
      [
        { x: -8, y: -4 },
        { x: 10, y: 2, delay: 0.14, options: { seed: 4 } },
      ],
      {
        fx: 'melee/double-slash',
        speed: 1.4,
        options: { palette: NIGHT },
      },
    ),
    seconds: 1.1,
    hitMs: 150,
    colors: NIGHT,
  },
  heavyNet: {
    parts: [
      {
        fx: 'shadow/shadow-tendrils',
        from: 0.2,
        until: 1.1,
        speed: 2,
        options: { palette: NIGHT },
      },
      { fx: 'impacts/heavy-landing', speed: 1.6, options: { palette: PAPER, stone: P.washi[2] } },
    ],
    seconds: 1.3,
    hitMs: 150,
    colors: [...NIGHT, ...PAPER],
  },
  paperGaze: {
    parts: [
      { fx: 'holy/sunburst', y: -14, speed: 1.3, until: 1, options: { palette: PAPER } },
      {
        fx: 'shadow/shadow-tendrils',
        delay: 0.15,
        until: 1,
        speed: 2,
        options: { palette: SPIRIT },
      },
    ],
    seconds: 1.3,
    hitMs: 200,
    colors: [...SPIRIT, ...PAPER],
  },
  doorThatSlides: {
    parts: [
      { fx: 'melee/double-slash', speed: 1.5, options: { palette: PAPER } },
      {
        fx: 'impacts/heavy-landing',
        delay: 0.2,
        speed: 1.6,
        options: { palette: PAPER, stone: P.wood[1] },
      },
    ],
    seconds: 1.2,
    hitMs: 130,
    colors: [...PAPER, P.wood[1]],
  },
  smokeThread: {
    parts: every(
      [
        { x: -18, y: 4 },
        { x: 8, y: -4, delay: 0.16, options: { seed: 6 } },
        { x: 26, y: 2, delay: 0.3, options: { seed: 11 } },
      ],
      { fx: 'shadow/shadow-flames', speed: 1.2, until: 1.1, options: { palette: SMOKE } },
    ),
    seconds: 1.4,
    hitMs: 200,
    colors: SMOKE,
  },
  ashStillWarm: {
    parts: [
      { fx: 'impacts/heavy-landing', speed: 1.5, options: { palette: SMOKE, stone: P.stone[1] } },
      {
        fx: 'fire/fire-ring',
        delay: 0.1,
        until: 0.8,
        speed: 2,
        options: { palette: FIRE, reach: 34 },
      },
    ],
    seconds: 1.2,
    hitMs: 120,
    colors: [...SMOKE, ...FIRE, P.stone[1]],
  },
  higherStill: {
    parts: every([{ x: -16 }, { x: 16, delay: 0.14 }, { delay: 0.3 }], {
      fx: 'fire/flame-pillar',
      from: 0.35,
      until: 0.9,
      speed: 2,
      options: { palette: ECHO, height: 96 },
    }),
    seconds: 1.5,
    hitMs: 200,
    colors: ECHO,
  },
  sizeOfFear: {
    parts: every([{}, { delay: 0.18, options: { palette: ECHO } }], {
      fx: 'shadow/dark-explosion',
      from: 0.4,
      until: 1.1,
      speed: 2.2,
      options: { palette: NIGHT },
    }),
    seconds: 1.55,
    hitMs: 250,
    colors: [...NIGHT, ...ECHO],
  },
  oneTwoThree: {
    parts: every(
      [
        { x: -26, y: 4 },
        { x: 24, y: -2, delay: 0.24 },
        { y: -18, delay: 0.48 },
      ],
      {
        fx: 'holy/sunburst',
        speed: 1.9,
        until: 0.85,
        options: { palette: MOON },
      },
    ),
    seconds: 1.4,
    hitMs: 150,
    colors: MOON,
  },
  leapTooHigh: {
    parts: [
      {
        fx: 'impacts/heavy-landing',
        speed: 1.3,
        options: { palette: HAZE, stone: P.snow[1] },
      },
      { fx: 'fire/fire-ring', until: 0.95, speed: 1.8, options: { palette: MOON, reach: 76 } },
    ],
    seconds: 1.3,
    hitMs: 100,
    colors: [...HAZE, ...MOON],
  },
  trailingSleeve: {
    parts: every(
      [
        { x: -14, y: -8 },
        { x: 16, y: 4, delay: 0.2 },
      ],
      {
        fx: 'melee/scythe-reap',
        from: 0.2,
        speed: 1.5,
        options: { palette: HAZE },
      },
    ),
    seconds: 1.3,
    hitMs: 200,
    colors: HAZE,
  },
  risingBack: {
    parts: [
      { fx: 'nature/quake', from: 0.1, speed: 2, options: { palette: ICE, glow: ICE, reach: 92 } },
    ],
    seconds: 1.5,
    hitMs: 150,
    colors: ICE,
  },
  deepSilt: {
    parts: [{ fx: 'water/wave-crash', speed: 2.3, options: { palette: MUD } }],
    seconds: 1.4,
    hitMs: 120,
    colors: MUD,
  },
};

/** Over the attack's own effect: a gesture that lands, or a parry. */
export const HIT_EFFECTS = {
  strong: {
    parts: [{ fx: 'impacts/crit-hit', options: { palette: FIRE, height: 46 } }],
    seconds: 0.7,
    colors: FIRE,
  },
  parried: {
    parts: [{ fx: 'impacts/parry', options: { palette: MOON, height: 46 } }],
    seconds: 0.8,
    colors: MOON,
  },
} as const satisfies Record<string, EffectRecipe>;

/** How a fight ends without a blow, and what burns on the maps. */
export const OTHER_EFFECTS = {
  /** It trusts the player, or it is at peace: light, and paper let go. */
  freed: {
    parts: [
      {
        fx: 'holy/feather-burst',
        speed: 1.7,
        y: -44,
        until: 1.4,
        options: { palette: PAPER, glow: P.gold[0] },
      },
    ],
    seconds: 1.6,
    colors: [...PAPER, P.gold[0]],
  },
  /** The seal draws it in. */
  sealed: {
    parts: [{ fx: 'explosions/implosion', speed: 1.3, y: -44, options: { palette: SEAL } }],
    seconds: 1.2,
    colors: SEAL,
  },
  /** A fire on the maps: its three seconds, round and round. */
  fire: {
    parts: [
      {
        fx: 'fire/campfire',
        speed: 1.25,
        options: {
          palette: FIRE,
          wood: [P.ink, P.lines.wood, P.wood[0], P.wood[1], P.wood[2], P.wood[3]],
        },
      },
    ],
    seconds: 2.4,
    loop: true,
    colors: [...FIRE, P.ink, P.lines.wood, P.wood[0], P.wood[1], P.wood[2], P.stone[1], P.stone[2]],
  },
  /** The fire of Asanagi, that boats look for: three in one, high enough to be seen from the sea. */
  coastFire: {
    parts: every(
      [
        { x: -15, y: -3, options: { height: 26, seed: 5 } },
        { x: 15, y: -3, options: { height: 28, seed: 9 } },
        { x: 0, y: 0, options: { height: 46, seed: 3 } },
      ],
      {
        fx: 'fire/campfire',
        speed: 1.25,
        options: {
          palette: FIRE,
          wood: [P.ink, P.lines.wood, P.wood[0], P.wood[1], P.wood[2], P.wood[3]],
        },
      },
    ),
    seconds: 2.4,
    loop: true,
    colors: [...FIRE, P.ink, P.lines.wood, P.wood[0], P.wood[1], P.wood[2], P.stone[1], P.stone[2]],
  },
} as const satisfies Record<string, EffectRecipe>;

export type EffectId = AttackId | keyof typeof HIT_EFFECTS | keyof typeof OTHER_EFFECTS;
export const EFFECTS: Record<EffectId, EffectRecipe> = {
  ...ATTACK_EFFECTS,
  ...HIT_EFFECTS,
  ...OTHER_EFFECTS,
};

export const effectFile = (id: EffectId): string => `assets/gen/effects/${id}.png`;
