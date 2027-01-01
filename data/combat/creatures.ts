import type { AttackDef, CombatRules, Origin, SpeciesDef } from '../../src/core/combat/model';
import type { LanternLook } from '../../src/core/lighting/lanterns';
import type { SheetKey } from '../characters';
import type { TypeId } from './types';

type Attack = AttackDef & { readonly type: TypeId };

/** A sweep with the target near its end: the common tap. */
const TAP = { kind: 'tap', durationMs: 1200, targetMs: 900, toleranceMs: 90 } as const;
/** The same sweep, its target earlier: room for a quick creature's faster bar. */
const QUICK_TAP = { ...TAP, targetMs: 800 } as const;
/** A hold of about 0.8 s: the common hold. */
const HOLD = { kind: 'hold', minMs: 700, maxMs: 950, timeoutMs: 3000 } as const;

/**
 * How much each gesture changes from one play to the next (#116): the zone
 * moves by up to this share of the bar, the bar runs this much faster or slower.
 */
const STEADY = { position: 0.1, speed: 0.1 } as const;
const LIVELY = { position: 0.15, speed: 0.15 } as const;
/** The lost yokai: its bar runs wilder. */
const WILD = { position: 0.15, speed: 0.2 } as const;

/**
 * Every attack, by id (#114). Each species strikes with its own type. Tuning is
 * provisional; names are checked against Pokémon moves, in French and English.
 */
export const ATTACKS = {
  // Aobi, fire.
  wispDance: { name: 'attack.wispDance', type: 'fire', power: 10, gesture: TAP, variance: LIVELY },
  cinderLeap: {
    name: 'attack.cinderLeap',
    type: 'fire',
    power: 9,
    gesture: HOLD,
    variance: STEADY,
  },
  // Kawaro, water.
  waterJet: { name: 'attack.waterJet', type: 'water', power: 10, gesture: TAP, variance: LIVELY },
  flashFlood: {
    name: 'attack.flashFlood',
    type: 'water',
    power: 9,
    gesture: HOLD,
    variance: STEADY,
  },
  // Takoro, forest.
  bambooLash: {
    name: 'attack.bambooLash',
    type: 'forest',
    power: 10,
    gesture: { kind: 'tap', durationMs: 1000, targetMs: 700, toleranceMs: 90 },
    variance: LIVELY,
  },
  rootGrip: { name: 'attack.rootGrip', type: 'forest', power: 9, gesture: HOLD, variance: STEADY },
  // Hayute, wind: quick, so a tap.
  galeDash: {
    name: 'attack.galeDash',
    type: 'wind',
    power: 8,
    gesture: QUICK_TAP,
    variance: LIVELY,
  },
  // Iwabe, rock: slow and stubborn, so a hold.
  rockShove: { name: 'attack.rockShove', type: 'rock', power: 8, gesture: HOLD, variance: STEADY },
  // The lost yokai, darkness.
  nightCry: { name: 'attack.nightCry', type: 'darkness', power: 12, gesture: TAP, variance: WILD },
  blackCloud: {
    name: 'attack.blackCloud',
    type: 'darkness',
    power: 14,
    gesture: HOLD,
    variance: WILD,
  },
  // Tadoro, spirit: a plea, then the weight of a plough.
  muddyPlea: {
    name: 'attack.muddyPlea',
    type: 'spirit',
    power: 9,
    gesture: TAP,
    variance: LIVELY,
  },
  oldPlough: {
    name: 'attack.oldPlough',
    type: 'spirit',
    power: 11,
    gesture: HOLD,
    variance: STEADY,
  },
  // Teruga, light: bright bursts.
  throatGleam: {
    name: 'attack.throatGleam',
    type: 'light',
    power: 9,
    gesture: QUICK_TAP,
    variance: LIVELY,
  },
  sleepingMoon: {
    name: 'attack.sleepingMoon',
    type: 'light',
    power: 10,
    gesture: HOLD,
    variance: STEADY,
  },
  // Tsuzumo, wind: always on the beat.
  farDrum: { name: 'attack.farDrum', type: 'wind', power: 9, gesture: TAP, variance: STEADY },
  gustInTime: {
    name: 'attack.gustInTime',
    type: 'wind',
    power: 10,
    gesture: QUICK_TAP,
    variance: LIVELY,
  },
  // Isabi, fire: a light far off, then the lantern itself.
  fireAtSea: { name: 'attack.fireAtSea', type: 'fire', power: 10, gesture: TAP, variance: LIVELY },
  lanternKnock: {
    name: 'attack.lanternKnock',
    type: 'fire',
    power: 11,
    gesture: HOLD,
    variance: STEADY,
  },
  // Tsuyuma, water: in no hurry.
  roundDrop: {
    name: 'attack.roundDrop',
    type: 'water',
    power: 10,
    gesture: TAP,
    variance: LIVELY,
  },
  slowShower: {
    name: 'attack.slowShower',
    type: 'water',
    power: 11,
    gesture: HOLD,
    variance: STEADY,
  },
  // Hamatsu, forest: nobody sees it move.
  inABlink: {
    name: 'attack.inABlink',
    type: 'forest',
    power: 10,
    gesture: QUICK_TAP,
    variance: LIVELY,
  },
  strayCone: {
    name: 'attack.strayCone',
    type: 'forest',
    power: 11,
    gesture: HOLD,
    variance: STEADY,
  },
  // Okuro, darkness: he only ever closes the distance.
  stepBehind: {
    name: 'attack.stepBehind',
    type: 'darkness',
    power: 11,
    gesture: TAP,
    variance: STEADY,
  },
  hillShadow: {
    name: 'attack.hillShadow',
    type: 'darkness',
    power: 13,
    gesture: HOLD,
    variance: LIVELY,
  },
  // Taruhi, light: the day, kept until the evening.
  dayGivenBack: {
    name: 'attack.dayGivenBack',
    type: 'light',
    power: 11,
    gesture: HOLD,
    variance: STEADY,
  },
  iceChime: { name: 'attack.iceChime', type: 'light', power: 12, gesture: TAP, variance: LIVELY },
  // Obiko, spirit: everything twice, the second time too late.
  saidAgain: {
    name: 'attack.saidAgain',
    type: 'spirit',
    power: 11,
    gesture: QUICK_TAP,
    variance: LIVELY,
  },
  lateShout: {
    name: 'attack.lateShout',
    type: 'spirit',
    power: 12,
    gesture: HOLD,
    variance: WILD,
  },
  // Yudaki, rock: heavy, and hot.
  scaldingPebble: {
    name: 'attack.scaldingPebble',
    type: 'rock',
    power: 11,
    gesture: TAP,
    variance: STEADY,
  },
  slowTurn: { name: 'attack.slowTurn', type: 'rock', power: 12, gesture: HOLD, variance: STEADY },
  // Shinro, spirit: she sleeps, and what she dreams comes out.
  longBreath: {
    name: 'attack.longBreath',
    type: 'spirit',
    power: 11,
    gesture: HOLD,
    variance: STEADY,
  },
  hillOfMist: {
    name: 'attack.hillOfMist',
    type: 'spirit',
    power: 13,
    gesture: TAP,
    variance: LIVELY,
  },
  // Yurazu, rock: he only turns over, and the island shakes.
  risingBack: {
    name: 'attack.risingBack',
    type: 'rock',
    power: 11,
    gesture: HOLD,
    variance: STEADY,
  },
  deepSilt: { name: 'attack.deepSilt', type: 'rock', power: 12, gesture: TAP, variance: STEADY },
  // Hanobu, wind: a petal like the others, then the whole sheet of it.
  petalTooMany: {
    name: 'attack.petalTooMany',
    type: 'wind',
    power: 12,
    gesture: QUICK_TAP,
    variance: LIVELY,
  },
  fallingSheet: {
    name: 'attack.fallingSheet',
    type: 'wind',
    power: 13,
    gesture: HOLD,
    variance: STEADY,
  },
  // Oboroga, light: soft, and wide.
  veiledMoon: {
    name: 'attack.veiledMoon',
    type: 'light',
    power: 12,
    gesture: TAP,
    variance: STEADY,
  },
  openingHalo: {
    name: 'attack.openingHalo',
    type: 'light',
    power: 13,
    gesture: HOLD,
    variance: LIVELY,
  },
  // Madeka, darkness: it goes round, and asks.
  slowCircles: {
    name: 'attack.slowCircles',
    type: 'darkness',
    power: 12,
    gesture: HOLD,
    variance: STEADY,
  },
  untilWhen: {
    name: 'attack.untilWhen',
    type: 'darkness',
    power: 13,
    gesture: TAP,
    variance: WILD,
  },
  // Sagibi, light: a lamp in the pools that are left.
  poolLight: {
    name: 'attack.poolLight',
    type: 'light',
    power: 13,
    gesture: HOLD,
    variance: LIVELY,
  },
  emberFeather: {
    name: 'attack.emberFeather',
    type: 'light',
    power: 13,
    gesture: QUICK_TAP,
    variance: STEADY,
  },
  // Ikunagi, water: it goes by, and goes by again; then, at last, the tail.
  stillPassing: {
    name: 'attack.stillPassing',
    type: 'water',
    power: 13,
    gesture: HOLD,
    variance: STEADY,
  },
  tailAtLast: {
    name: 'attack.tailAtLast',
    type: 'water',
    power: 13,
    gesture: TAP,
    variance: WILD,
  },
  // Kiriami, darkness: whatever is tied, it cuts.
  cutKnot: {
    name: 'attack.cutKnot',
    type: 'darkness',
    power: 13,
    gesture: QUICK_TAP,
    variance: LIVELY,
  },
  heavyNet: {
    name: 'attack.heavyNet',
    type: 'darkness',
    power: 13,
    gesture: HOLD,
    variance: STEADY,
  },
  // Shojime, spirit: eyes in the paper, and the door they are in.
  paperGaze: {
    name: 'attack.paperGaze',
    type: 'spirit',
    power: 11,
    gesture: HOLD,
    variance: STEADY,
  },
  doorThatSlides: {
    name: 'attack.doorThatSlides',
    type: 'spirit',
    power: 13,
    gesture: QUICK_TAP,
    variance: LIVELY,
  },
  // Usukemu, fire: what is left of one.
  smokeThread: {
    name: 'attack.smokeThread',
    type: 'fire',
    power: 11,
    gesture: HOLD,
    variance: LIVELY,
  },
  ashStillWarm: {
    name: 'attack.ashStillWarm',
    type: 'fire',
    power: 13,
    gesture: TAP,
    variance: STEADY,
  },
  // Miagero, darkness: a neck that goes on, then all of everyone's fear at once.
  higherStill: {
    name: 'attack.higherStill',
    type: 'darkness',
    power: 11,
    gesture: HOLD,
    variance: STEADY,
  },
  sizeOfFear: {
    name: 'attack.sizeOfFear',
    type: 'darkness',
    power: 12,
    gesture: TAP,
    variance: STEADY,
  },
  // Machiyoi, light: she counts, she leaps, and her ears come after. She is only playing.
  oneTwoThree: {
    name: 'attack.oneTwoThree',
    type: 'light',
    power: 12,
    gesture: TAP,
    variance: STEADY,
  },
  leapTooHigh: {
    name: 'attack.leapTooHigh',
    type: 'light',
    power: 13,
    gesture: HOLD,
    variance: LIVELY,
  },
  trailingSleeve: {
    name: 'attack.trailingSleeve',
    type: 'light',
    power: 13,
    gesture: HOLD,
    variance: LIVELY,
  },
} as const satisfies Record<string, Attack>;

export type AttackId = keyof typeof ATTACKS;

type Species = SpeciesDef & {
  readonly type: TypeId;
  readonly sheet: SheetKey;
  readonly attacks: readonly AttackId[];
  readonly origin: Origin;
  /** It shines on the map once it is dark, by slow bursts. */
  readonly light?: LanternLook;
};

/**
 * The species of years 1 to 4 (docs/bestiary.md, #114, #294), by id. A wild creature in
 * Tiled names one with its `species` property. Sheets are provisional (§9.2).
 * The three house species stay fair to each other: same HP, attack and
 * defense, same total power (the data test checks it).
 */
export const SPECIES = {
  /** Fire, Ardemont. Sheet from the AI art spike (#12), until the artist's. */
  aobi: {
    name: 'Aobi',
    type: 'fire',
    origin: { kind: 'house' },
    sheet: 'aobi',
    hp: 40,
    attack: 10,
    defense: 10,
    attacks: ['wispDance', 'cinderLeap'],
  },
  /** Water, Sagemer. */
  kawaro: {
    name: 'Kawaro',
    type: 'water',
    origin: { kind: 'house' },
    sheet: 'kawaro',
    hp: 40,
    attack: 10,
    defense: 10,
    attacks: ['waterJet', 'flashFlood'],
  },
  /** Forest, Sylvegarde. */
  takoro: {
    name: 'Takoro',
    type: 'forest',
    origin: { kind: 'house' },
    sheet: 'takoro',
    hp: 40,
    attack: 10,
    defense: 10,
    attacks: ['bambooLash', 'rootGrip'],
  },
  /** Wind, rank 1: the gust weasel, after the kamaitachi. Quick, frail. */
  hayute: {
    name: 'Hayute',
    type: 'wind',
    origin: { kind: 'wild', rank: 1 },
    sheet: 'hayute',
    hp: 26,
    attack: 7,
    defense: 7,
    attacks: ['galeDash'],
    tempo: 1.2,
  },
  /** Rock, rank 1: the wall on the road, after the nurikabe. Slow, sturdy. */
  iwabe: {
    name: 'Iwabe',
    type: 'rock',
    origin: { kind: 'wild', rank: 1 },
    sheet: 'iwabe',
    hp: 30,
    attack: 6,
    defense: 10,
    attacks: ['rockShove'],
    tempo: 0.85,
  },
  /**
   * The lost yokai, the climax of year 1: a nue. Rank 5, far above year 1, so it
   * cannot be captured then (§3.2). Its name is provisional, picked with the dialogues (not « Nue »: a Yo-kai Watch name).
   */
  kuromoya: {
    name: 'Kuromoya',
    type: 'darkness',
    origin: { kind: 'wild', rank: 5 },
    sheet: 'kuromoya',
    // Tuned for the climax: about four landed attacks before it gives in, six if none lands.
    hp: 60,
    attack: 16,
    defense: 9,
    attacks: ['nightCry', 'blackCloud'],
    tempo: 1.1,
  },
  /** Spirit, rank 2: the mud of a field left to itself, after the dorotabō. Slow, hard to wear down. */
  tadoro: {
    name: 'Tadoro',
    type: 'spirit',
    origin: { kind: 'wild', rank: 2 },
    sheet: 'tadoro',
    hp: 36,
    attack: 7,
    defense: 9,
    attacks: ['muddyPlea', 'oldPlough'],
    tempo: 0.9,
  },
  /** Light, rank 2: the frog that keeps the moon's reflection, after the *tagoto no tsuki*. Frail, bright. */
  teruga: {
    name: 'Teruga',
    type: 'light',
    origin: { kind: 'wild', rank: 2 },
    sheet: 'teruga',
    hp: 30,
    attack: 8,
    defense: 8,
    attacks: ['throatGleam', 'sleepingMoon'],
    tempo: 1.15,
    light: { radius: 110, color: 0xffe9a8, intensity: 1.5 },
  },
  /** Wind, rank 2: the drum heard at night, after the tanuki-bayashi. In time, jolly. */
  tsuzumo: {
    name: 'Tsuzumo',
    type: 'wind',
    origin: { kind: 'wild', rank: 2 },
    sheet: 'tsuzumo',
    // Wind beats fire: a taut skin and soft blows, so that Aobi alone still takes it.
    hp: 32,
    attack: 6,
    defense: 9,
    attacks: ['farDrum', 'gustInTime'],
  },
  /**
   * The three of the coast, rank 3, one a type of the triangle: as strong as each
   * other, so that every shiki meets one it beats, one it fears and its like.
   * They strike hard and take blows badly: a shiki alone can still wear down the one it fears.
   * Fire: the hermit crab in a fishing lantern, after the shiranui.
   */
  isabi: {
    name: 'Isabi',
    type: 'fire',
    origin: { kind: 'wild', rank: 3 },
    sheet: 'isabi',
    hp: 38,
    attack: 8,
    defense: 5,
    attacks: ['fireAtSea', 'lanternKnock'],
    light: { radius: 130, color: 0xffc46b, intensity: 1.7 },
  },
  /** Water, rank 3: the snail of the rainy season. */
  tsuyuma: {
    name: 'Tsuyuma',
    type: 'water',
    origin: { kind: 'wild', rank: 3 },
    sheet: 'tsuyuma',
    hp: 38,
    attack: 8,
    defense: 5,
    attacks: ['roundDrop', 'slowShower'],
    tempo: 0.85,
  },
  /** Forest, rank 3: an old pine with a soul, that moves when nobody looks. */
  hamatsu: {
    name: 'Hamatsu',
    type: 'forest',
    origin: { kind: 'wild', rank: 3 },
    sheet: 'hamatsu',
    hp: 38,
    attack: 8,
    defense: 5,
    attacks: ['inABlink', 'strayCone'],
    tempo: 1.1,
  },
  /**
   * Darkness, rank 4: the wolf who sees travellers home, after the okuri-ōkami.
   * The climax of year 2, too high to be captured then: his strength that night is the climax's (data/climax.ts).
   * Alone on the pass in year 4, he is no longer defending anyone.
   */
  okuro: {
    name: 'Okuro',
    type: 'darkness',
    origin: { kind: 'wild', rank: 4 },
    sheet: 'okuro',
    hp: 46,
    attack: 10,
    defense: 7,
    attacks: ['stepBehind', 'hillShadow'],
  },
  /**
   * Rank 4, on the pass: as strong as each other, a little under Okuro. Light: the crane of
   * the frozen lake, who gives back at night the light of the day.
   */
  taruhi: {
    name: 'Taruhi',
    type: 'light',
    origin: { kind: 'wild', rank: 4 },
    sheet: 'taruhi',
    hp: 42,
    attack: 9,
    defense: 6,
    attacks: ['dayGivenBack', 'iceChime'],
    light: { radius: 150, color: 0xffe6b0, intensity: 1.5 },
  },
  /** Spirit, rank 4: the echo of the mountain, after the yamabiko. Always a beat late. */
  obiko: {
    name: 'Obiko',
    type: 'spirit',
    origin: { kind: 'wild', rank: 4 },
    sheet: 'obiko',
    hp: 42,
    attack: 9,
    defense: 6,
    attacks: ['saidAgain', 'lateShout'],
    tempo: 1.1,
  },
  /**
   * Rock, rank 4: the giant salamander of the hot springs, after the hanzaki. In no hurry: it
   * lasts longer and strikes softer, since rock beats two shiki of the three.
   */
  yudaki: {
    name: 'Yudaki',
    type: 'rock',
    origin: { kind: 'wild', rank: 4 },
    sheet: 'yudaki',
    hp: 56,
    attack: 5,
    defense: 5,
    attacks: ['scaldingPebble', 'slowTurn'],
    tempo: 0.85,
  },
  /**
   * Spirit, rank 5: the clam as large as a hill, after the shin, whose breath draws towns on the sea.
   * The climax of year 3, too high to be captured then: her strength that night is the climax's
   * (data/climax.ts). Met again in year 5, she only sleeps.
   */
  shinro: {
    name: 'Shinro',
    type: 'spirit',
    origin: { kind: 'wild', rank: 5 },
    sheet: 'shinro',
    hp: 50,
    attack: 10,
    defense: 7,
    attacks: ['longBreath', 'hillOfMist'],
  },
  /**
   * Rock, rank 6: the catfish that shakes the ground, after the namazu a stone holds down.
   * The climax of year 4, too high to be captured then: his strength that night is the climax's
   * (data/climax.ts). His lake gone dry in year 6, he waits in a hollow of the sea. Rock beats two
   * shiki of the three: he strikes softer, and lasts longer.
   */
  yurazu: {
    name: 'Yurazu',
    type: 'rock',
    origin: { kind: 'wild', rank: 6 },
    sheet: 'yurazu',
    hp: 78,
    attack: 6,
    defense: 5,
    attacks: ['risingBack', 'deepSilt'],
    tempo: 0.85,
  },
  /**
   * Rank 5, in the cherry valley. Wind: the flat beast that glides, after the nobusuma. Wind
   * beats fire, and two shiki of the three beat it: it strikes softer, and lasts longer.
   */
  hanobu: {
    name: 'Hanobu',
    type: 'wind',
    origin: { kind: 'wild', rank: 5 },
    sheet: 'hanobu',
    hp: 66,
    attack: 5,
    defense: 4,
    attacks: ['petalTooMany', 'fallingSheet'],
    tempo: 1.15,
  },
  /** Light, rank 5: the moth that carries the ring of a veiled moon, after the oborozuki of spring. */
  oboroga: {
    name: 'Oboroga',
    type: 'light',
    origin: { kind: 'wild', rank: 5 },
    sheet: 'oboroga',
    hp: 46,
    attack: 10,
    defense: 6,
    attacks: ['veiledMoon', 'openingHalo'],
    tempo: 0.9,
    light: { radius: 160, color: 0xf6e3b0, intensity: 1.4 },
  },
  /** Darkness, rank 5: the bird that asks « until when? », after the itsumade. */
  madeka: {
    name: 'Madeka',
    type: 'darkness',
    origin: { kind: 'wild', rank: 5 },
    sheet: 'madeka',
    hp: 46,
    attack: 10,
    defense: 6,
    attacks: ['slowCircles', 'untilWhen'],
  },
  /**
   * Rank 6, at the bottom of the sea (docs/year-6.md). Light: the night heron whose breast
   * glows, after the aosaginohi, the only light left in the sky that year.
   */
  sagibi: {
    name: 'Sagibi',
    type: 'light',
    origin: { kind: 'wild', rank: 6 },
    sheet: 'sagibi',
    hp: 52,
    attack: 10,
    defense: 7,
    attacks: ['poolLight', 'emberFeather'],
    light: { radius: 170, color: 0xffdf9a, intensity: 1.5 },
  },
  /**
   * Water, rank 6: the eel that takes days to go by, after the ikuchi. Water beats fire and
   * fears the forest: it strikes softer, and lasts longer.
   */
  ikunagi: {
    name: 'Ikunagi',
    type: 'water',
    origin: { kind: 'wild', rank: 6 },
    sheet: 'ikunagi',
    hp: 66,
    attack: 5,
    defense: 3,
    attacks: ['stillPassing', 'tailAtLast'],
    tempo: 0.85,
  },
  /** Darkness, rank 6: the net-cutter, after the amikiri. It cuts all that is tied, and means no harm. */
  kiriami: {
    name: 'Kiriami',
    type: 'darkness',
    origin: { kind: 'wild', rank: 6 },
    sheet: 'kiriami',
    hp: 52,
    attack: 10,
    defense: 7,
    attacks: ['cutKnot', 'heavyNet'],
    tempo: 1.15,
  },
  /**
   * Rank 7, in the empty school (docs/year-7.md, step 3). Spirit: the paper door full of eyes,
   * after the mokumokuren. It frightens nobody on purpose: it looks whether someone is home.
   */
  shojime: {
    name: 'Shojime',
    type: 'spirit',
    origin: { kind: 'wild', rank: 7 },
    sheet: 'shojime',
    hp: 54,
    attack: 10,
    defense: 7,
    attacks: ['paperGaze', 'doorThatSlides'],
  },
  /**
   * Fire, rank 7: the last smoke of a cold stove, after the enenra, that forgot to leave. Fire
   * beats the forest and fears water: it strikes softer, and lasts longer.
   */
  usukemu: {
    name: 'Usukemu',
    type: 'fire',
    origin: { kind: 'wild', rank: 7 },
    sheet: 'usukemu',
    hp: 67,
    attack: 5,
    defense: 3,
    attacks: ['smokeThread', 'ashStillWarm'],
    tempo: 0.85,
    light: { radius: 90, color: 0xff9a5c, intensity: 0.9 },
  },
  /**
   * Darkness, rank 7: the shadow that grows as one looks up, after the mikoshi-nyudo.
   * The climax of year 5, at the head of the parade: its strength that night is the climax's
   * (data/climax.ts). Met again in year 7 by whoever does not look up, it is very small.
   */
  miagero: {
    name: 'Miagero',
    type: 'darkness',
    origin: { kind: 'wild', rank: 7 },
    sheet: 'miagero',
    hp: 54,
    attack: 10,
    defense: 7,
    attacks: ['higherStill', 'sizeOfFear'],
  },
} as const satisfies Record<string, Species>;

export type SpeciesId = keyof typeof SPECIES;

export function isSpeciesId(value: string): value is SpeciesId {
  return Object.hasOwn(SPECIES, value);
}

/** What the species shines with, or null for most of them. */
export function lightOf(id: SpeciesId): LanternLook | null {
  const species: Species = SPECIES[id];
  return species.light ?? null;
}

/** Creatures in the player's team, the shiki included (GAME_DESIGN.md §5.4). */
export const TEAM_SIZE = 4;

export const COMBAT_RULES: CombatRules = {
  amplify: 1.5,
  parry: 0.5,
  /** As much as a landed gesture (amplify); weak is its inverse, so the two cancel out. */
  strong: 1.5,
  weak: 2 / 3,
  spread: 0.15,
  parryGesture: { kind: 'tap', durationMs: 1400, targetMs: 900, toleranceMs: 110 },
  holdBarSpan: 1.3,
  /** A bound creature, loyal by half, refuses about one attack in seven. */
  disobey: 0.3,
  heal: { share: 0.35, gestureFactor: 1.5, casts: 1 },
  /** It costs the turn: landed, two blows at a quarter are worth more than the one struck. */
  shield: {
    missed: { through: 0.5, blows: 1 },
    landed: { through: 0.25, blows: 2 },
    casts: 1,
  },
  slow: { missed: 1.35, landed: 1.7, turns: 2, casts: 1 },
  watcher: { lastShare: 0.25, orderFactor: 1.6 },
};
