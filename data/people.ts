/**
 * How the people of the island look (#233): what the painter
 * (src/core/art/people.ts) needs to draw each one's sheet and portrait.
 * Colours are ramps, darkest first: line, shade, body, light.
 */
import { ART_PALETTE as P } from './palette';
import type { Look, Outfit } from './player';

export type Hexes = readonly [string, string, string, string];

type HairStyle =
  | 'short'
  | 'long'
  | 'curly'
  | 'spiky'
  | 'bob'
  | 'ponytail'
  | 'bun'
  | 'tuft'
  | 'swept'
  | 'crown'
  | 'braids'
  | 'bunches'
  | 'bald';

export type Extra =
  | 'glasses'
  | 'beard'
  | 'moustache'
  | 'scarf'
  | 'kerchief'
  | 'apron'
  | 'priestHat'
  | 'strawHat'
  | 'keys'
  | 'hairpin'
  | 'brush'
  | 'prayerBeads'
  | 'bundle'
  /** A Hayute hiding in the sleeve, its head out. */
  | 'sleeve'
  /** An ofuda tucked in the sleeve. */
  | 'ofuda'
  /** One on the chest: Sensei Hoshi's silence (docs/year-7.md). */
  | 'bound'
  /** Someone sweeping: the broom upright in the hand. */
  | 'broom'
  /** Sitting on the ground, the robe or the knees spread before them. */
  | 'seated';

export interface PersonLook {
  /** Adults are a head taller, in a long robe; students wear a coat over wide trousers, and so do children, a head shorter. */
  readonly build: 'student' | 'adult' | 'child';
  readonly skin: Hexes;
  readonly eyes: string;
  readonly hair: { readonly style: HairStyle; readonly colors: Hexes };
  /** The coat or the robe, its inner collar, its sash, and the trousers under it. */
  readonly coat: Hexes;
  readonly inner: Hexes;
  readonly sash: Hexes;
  readonly trousers: Hexes;
  readonly extras?: readonly Extra[];
}

const INK_HAIR: Hexes = P.hairInk;
const BROWN_HAIR: Hexes = [P.lines.wood, P.wood[0], P.wood[1], P.wood[2]];
const CHESTNUT_HAIR: Hexes = P.hairCopper;
const SAND_HAIR: Hexes = [P.wood[1], P.wood[2], P.wood[3], P.skinTan[3]];
const GREY_HAIR: Hexes = [P.stone[1], P.stone[2], P.stone[3], P.hairSilver[2]];
const WHITE_HAIR: Hexes = P.hairSilver;
const AUBURN_HAIR: Hexes = P.hairAuburn;

const INDIGO: Hexes = P.indigo;
const NIGHT: Hexes = [P.ink, P.indigo[0], P.indigo[1], P.indigo[2]];
const VERMILION: Hexes = [P.lines.vermilion, P.vermilion[0], P.vermilion[1], P.vermilion[2]];
const WATER: Hexes = [P.lines.water, P.water[0], P.water[1], P.water[2]];
const MOSS: Hexes = [P.green[0], P.green[1], P.green[2], P.green[3]];
const GOLD: Hexes = [P.lines.gold, P.gold[2], P.gold[1], P.gold[0]];
const PAPER: Hexes = [P.lines.washi, P.washi[2], P.washi[1], P.washi[0]];
const WHITE: Hexes = [P.stone[2], P.washi[2], P.washi[0], P.white];
const WOOD: Hexes = P.wood;
const STONE: Hexes = P.stone;
const PLUM: Hexes = P.plum;
const ROSE: Hexes = P.rose;
const TEA: Hexes = P.tea;
const PERSIMMON: Hexes = [P.autumn[0], P.autumn[1], P.autumn[2], P.autumn[3]];

const SENSEI = {
  build: 'adult',
  skin: P.skinTan,
  eyes: P.ink,
  hair: { style: 'crown', colors: GREY_HAIR },
  coat: NIGHT,
  inner: PAPER,
  sash: GOLD,
  trousers: STONE,
  extras: ['glasses', 'moustache', 'brush'],
} as const satisfies PersonLook;

const SORA = {
  build: 'student',
  skin: P.skinDeep,
  eyes: P.ink,
  hair: { style: 'ponytail', colors: BROWN_HAIR },
  coat: WATER,
  inner: WHITE,
  sash: GOLD,
  trousers: STONE,
} as const satisfies PersonLook;

const MIO: PersonLook = {
  build: 'student',
  skin: P.skinPale,
  eyes: P.green[1],
  hair: { style: 'braids', colors: BROWN_HAIR },
  coat: PERSIMMON,
  inner: WHITE,
  sash: MOSS,
  trousers: TEA,
  extras: ['bundle'],
};

const CARETAKER: PersonLook = {
  build: 'adult',
  skin: P.skinPale,
  eyes: P.ink,
  hair: { style: 'bun', colors: GREY_HAIR },
  coat: STONE,
  inner: WHITE,
  sash: WOOD,
  trousers: STONE,
  extras: ['apron', 'keys'],
};

const UME: PersonLook = {
  build: 'adult',
  skin: P.skinPale,
  eyes: P.wood[0],
  hair: { style: 'bun', colors: CHESTNUT_HAIR },
  coat: ROSE,
  inner: WHITE,
  sash: VERMILION,
  trousers: ROSE,
  extras: ['kerchief', 'apron'],
};

const FISHER: PersonLook = {
  build: 'adult',
  skin: P.skinDeep,
  eyes: P.ink,
  hair: { style: 'ponytail', colors: INK_HAIR },
  coat: WATER,
  inner: PAPER,
  sash: WOOD,
  trousers: TEA,
  extras: ['kerchief'],
};

/** Everyone but the player. Keys are the sheets' names (data/characters.ts). */
export const PEOPLE = {
  /** The rival (docs/rival.md): ink-black hair, an indigo coat, a red scarf. */
  ren: {
    build: 'student',
    skin: P.skinPale,
    eyes: P.vermilion[0],
    hair: { style: 'spiky', colors: INK_HAIR },
    coat: INDIGO,
    inner: WHITE,
    sash: VERMILION,
    trousers: NIGHT,
    extras: ['scarf'],
  },
  /** With a bag, on the quay (docs/year-7.md, step 13). */
  renBag: {
    build: 'student',
    skin: P.skinPale,
    eyes: P.vermilion[0],
    hair: { style: 'spiky', colors: INK_HAIR },
    coat: INDIGO,
    inner: WHITE,
    sash: VERMILION,
    trousers: NIGHT,
    extras: ['scarf', 'bundle'],
  },
  yuki: {
    build: 'student',
    skin: P.skinPale,
    eyes: P.indigo[2],
    hair: { style: 'bob', colors: INK_HAIR },
    coat: ROSE,
    inner: WHITE,
    sash: PLUM,
    trousers: PLUM,
    extras: ['hairpin'],
  },
  nao: {
    build: 'student',
    skin: P.skinTan,
    eyes: P.wood[0],
    hair: { style: 'tuft', colors: SAND_HAIR },
    coat: TEA,
    inner: PAPER,
    sash: WOOD,
    trousers: WOOD,
  },
  sora: SORA,
  /** The same, the third night of the siege (docs/year-6.md): she wrote it herself. */
  soraOfuda: { ...SORA, extras: ['ofuda'] },
  /** At the table of the great hall, very straight (docs/year-7.md, step 9). */
  /** On the beach at last, and in no hurry (docs/year-7.md, step 13). */
  soraSits: { ...SORA, extras: ['seated'] },
  soraBound: { ...SORA, extras: ['bound', 'seated'] },
  /** Mio, new in year 2 (docs/year-2.md): braids, and a bundle too big for her. */
  mio: MIO,
  /** The same once her Hayute is tamed: it lives in her sleeve (#297). */
  mioSleeve: { ...MIO, extras: ['bundle', 'sleeve'] },
  /** The student of the ceremony's third act. */
  student: {
    build: 'student',
    skin: P.skinPale,
    eyes: P.green[1],
    hair: { style: 'swept', colors: CHESTNUT_HAIR },
    coat: PAPER,
    inner: WHITE,
    sash: MOSS,
    trousers: MOSS,
  },
  /** Sensei Hoshi teaches capture: brush in the sash, never a wand (docs/spells.md). */
  sensei: SENSEI,
  /** The same on his last morning (docs/year-7.md, step 9): he sweeps, then he sits down by his oldest. */
  senseiBroom: { ...SENSEI, extras: ['glasses', 'moustache', 'broom'] },
  senseiSeated: { ...SENSEI, extras: ['glasses', 'moustache', 'seated'] },
  /** Who runs the academy and speaks to the new students (#336): a vermilion robe, white hair in a knot. */
  director: {
    build: 'adult',
    skin: P.skinTan,
    eyes: P.wood[0],
    hair: { style: 'bun', colors: WHITE_HAIR },
    coat: VERMILION,
    inner: WHITE,
    sash: GOLD,
    trousers: NIGHT,
    extras: ['beard'],
  },
  /** The same, an ofuda on their chest (docs/year-7.md, step 8). */
  directorBound: {
    build: 'adult',
    skin: P.skinTan,
    eyes: P.wood[0],
    hair: { style: 'bun', colors: WHITE_HAIR },
    coat: VERMILION,
    inner: WHITE,
    sash: GOLD,
    trousers: NIGHT,
    extras: ['beard', 'bound'],
  },
  /** He breathes, and looks at the sea (docs/year-7.md, step 13). */
  directorSits: {
    build: 'adult',
    skin: P.skinTan,
    eyes: P.wood[0],
    hair: { style: 'bun', colors: WHITE_HAIR },
    coat: VERMILION,
    inner: WHITE,
    sash: GOLD,
    trousers: NIGHT,
    extras: ['beard', 'seated'],
  },
  priest: {
    build: 'adult',
    skin: P.skinPale,
    eyes: P.ink,
    hair: { style: 'bald', colors: WHITE_HAIR },
    coat: WHITE,
    inner: VERMILION,
    sash: PLUM,
    trousers: PLUM,
    extras: ['priestHat', 'beard'],
  },
  caretaker: CARETAKER,
  /** The same, at the foot of the beds (docs/year-7.md, step 3): he left his apron and his keys in year 5. */
  caretakerBound: { ...CARETAKER, extras: ['bound'] },
  /** Ume, in the kitchens. */
  ume: UME,
  /** The same, across the water (docs/year-7.md, step 3). */
  umeBound: { ...UME, extras: ['kerchief', 'apron', 'bound'] },
  /** Teacher Kiku and her circle of types. */
  kiku: {
    build: 'adult',
    skin: P.skinDeep,
    eyes: P.ink,
    hair: { style: 'long', colors: INK_HAIR },
    coat: PLUM,
    inner: GOLD,
    sash: GOLD,
    trousers: PLUM,
    extras: ['glasses', 'hairpin'],
  },
  /** Tomo, who keeps the walled garden. */
  keeper: {
    build: 'adult',
    skin: P.skinTan,
    eyes: P.wood[0],
    hair: { style: 'short', colors: BROWN_HAIR },
    coat: MOSS,
    inner: PAPER,
    sash: WOOD,
    trousers: WOOD,
    extras: ['strawHat', 'prayerBeads'],
  },
  /** Toki, Ren's grandmother, who keeps the coast's fire: small eyes, sleeves tied, soot on her apron. */
  toki: {
    build: 'adult',
    skin: P.skinTan,
    eyes: P.vermilion[0],
    hair: { style: 'bun', colors: WHITE_HAIR },
    coat: INDIGO,
    inner: PAPER,
    sash: VERMILION,
    trousers: NIGHT,
    extras: ['apron', 'hairpin'],
  },
  /** A fisherwoman of Asanagi, whose boat has not left the beach since the winter. */
  fisher: FISHER,
  fisherBound: { ...FISHER, extras: ['kerchief', 'bound'] },
  /** The oldest man of the village. */
  elder: {
    build: 'adult',
    skin: P.skinTan,
    eyes: P.ink,
    hair: { style: 'bald', colors: WHITE_HAIR },
    coat: TEA,
    inner: PAPER,
    sash: STONE,
    trousers: WOOD,
    extras: ['beard', 'strawHat'],
  },
  /** The same, an ofuda on their chest (docs/year-7.md, step 8). */
  elderBound: {
    build: 'adult',
    skin: P.skinTan,
    eyes: P.ink,
    hair: { style: 'bald', colors: WHITE_HAIR },
    coat: TEA,
    inner: PAPER,
    sash: STONE,
    trousers: WOOD,
    extras: ['beard', 'strawHat', 'bound'],
  },
  /** Two children of Asanagi, at the school since the village emptied (docs/year-4.md). */
  kidBlue: {
    build: 'child',
    skin: P.skinDeep,
    eyes: P.ink,
    hair: { style: 'tuft', colors: INK_HAIR },
    coat: WATER,
    inner: PAPER,
    sash: WOOD,
    trousers: TEA,
    extras: ['scarf'],
  },
  kidRose: {
    build: 'child',
    skin: P.skinTan,
    eyes: P.wood[0],
    hair: { style: 'bunches', colors: CHESTNUT_HAIR },
    coat: ROSE,
    inner: PAPER,
    sash: GOLD,
    trousers: NIGHT,
  },
  /** The mother of one of the little ones: the same red hair (docs/year-7.md, step 8). */
  motherBound: {
    build: 'adult',
    skin: P.skinTan,
    eyes: P.wood[0],
    hair: { style: 'braids', colors: CHESTNUT_HAIR },
    coat: ROSE,
    inner: PAPER,
    sash: GOLD,
    trousers: NIGHT,
    extras: ['bound'],
  },
  /** A student who went home in the spring, and never got there. */
  studentBound: {
    build: 'student',
    skin: P.skinPale,
    eyes: P.ink,
    hair: { style: 'curly', colors: AUBURN_HAIR },
    coat: INDIGO,
    inner: PAPER,
    sash: VERMILION,
    trousers: NIGHT,
    extras: ['bound'],
  },
} as const satisfies Record<string, PersonLook>;

/**
 * Those who went back to the school for the silence, among the creatures of a
 * crowd (data/crowds.ts): a row each, in this order. Nobody one has a name for.
 */
export const FOLK: readonly PersonLook[] = (
  [
    ['adult', P.skinTan, 'short', INK_HAIR, TEA, WOOD, ['strawHat']],
    ['adult', P.skinPale, 'long', BROWN_HAIR, PLUM, GOLD, []],
    ['adult', P.skinDeep, 'bun', GREY_HAIR, STONE, WOOD, ['kerchief']],
    ['student', P.skinPale, 'ponytail', INK_HAIR, INDIGO, VERMILION, []],
    ['student', P.skinTan, 'curly', AUBURN_HAIR, MOSS, GOLD, []],
    ['adult', P.skinPale, 'bald', WHITE_HAIR, WOOD, STONE, ['beard']],
    ['student', P.skinDeep, 'bob', BROWN_HAIR, ROSE, PLUM, ['glasses']],
    ['adult', P.skinTan, 'swept', INK_HAIR, WATER, TEA, ['apron']],
  ] as const
).map(([build, skin, style, colors, coat, sash, extras]) => ({
  build,
  skin,
  eyes: P.ink,
  hair: { style, colors },
  coat,
  inner: PAPER,
  sash,
  trousers: STONE,
  extras: [...extras, 'bound'],
}));

export type PersonId = keyof typeof PEOPLE;
export const PERSON_IDS = Object.keys(PEOPLE) as PersonId[];

const PLAYER_HAIR = {
  short: AUBURN_HAIR,
  long: BROWN_HAIR,
  curly: CHESTNUT_HAIR,
} as const satisfies Record<Look, Hexes>;

const PLAYER_COAT = { sea: WATER, moss: MOSS, gold: GOLD } as const satisfies Record<Outfit, Hexes>;

/** The player's character in one silhouette and one outfit (data/player.ts). */
export function playerLook(look: Look, outfit: Outfit): PersonLook {
  return {
    build: 'student',
    skin: look === 'curly' ? P.skinTan : P.skinPale,
    eyes: P.wood[0],
    hair: { style: look, colors: PLAYER_HAIR[look] },
    coat: PLAYER_COAT[outfit],
    inner: WHITE,
    sash: outfit === 'gold' ? VERMILION : GOLD,
    trousers: STONE,
  };
}
