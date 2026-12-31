import type { PropKey } from './maps/props';
import type { ZoneKey } from './maps/zones';

/**
 * The look of the island, a school year each: a decor, not a season to manage
 * (GAME_DESIGN.md §3.1), declared with the year (data/story.ts). `spring` is the maps as their plans draw them.
 */
export type Season =
  'spring' | 'summer' | 'autumn' | 'winter' | 'lateSpring' | 'drought' | 'heldAutumn';
/** The rain has not come: the summer of year 6, and all of year 7. */
export const isDry = (season: Look): season is 'drought' | 'heldAutumn' =>
  season === 'drought' || season === 'heldAutumn';
/** What the story asks of the sky: a season, or the first snow, that only the courtyard and the shrine have seen (#305). */
export type Look = Season | 'firstSnow';

/** What a season draws on top of the props (src/core/art/scenery/): never on a plan. */
export type SeasonalKey =
  | 'cherryGreen'
  | 'oldCherryGreen'
  | 'freshCedar'
  | 'hydrangeaBlue'
  | 'hydrangeaPlum'
  | 'cherryRust'
  | 'oldCherryRust'
  | 'ginkgo'
  | 'larch'
  | 'youngLarch'
  | 'bushBronze'
  | 'bushRed'
  | 'susuki0'
  | 'susuki1'
  | 'fernBronze'
  | 'mum'
  | 'liliesFaded'
  | 'sealedDoorMore'
  | 'cherryDry'
  | 'oldCherryDry'
  | 'bushDry'
  | 'boatAground'
  | 'cherryHeld'
  | 'mapleHeld'
  | 'oldCherryHeld'
  | 'bushHeld'
  | 'cherryBrown'
  | 'oldCherryBrown'
  | 'bareCherry'
  | 'oldBareCherry'
  | 'bareMaple'
  | 'snowTuft'
  | `${Snowed}Snow`;

/** What the snow lies on, drawn once more with it. */
export const SNOWED = [
  'cedar0',
  'cedar1',
  'cedar2',
  'cedar3',
  'cedar4',
  'bamboo0',
  'bamboo1',
  'pine',
  'bush',
  'camellia',
  'pebble',
  'rock',
  'stoneLantern',
  'paperLantern',
  'torii',
  'foxLeft',
  'foxRight',
  'moonStone',
  'jizo',
  'noticeBoard',
  'barrel',
  'greatHall',
  'dormitory',
  'classrooms',
  'shrineHall',
  // The port's, then the woods', the fields', the coast's (#386).
  'inn',
  'noodleStall',
  'storehouse',
  'crates',
  'nets',
  'boat',
  'cliff',
  'ropedRock',
  'harvestLantern',
  'riceRack',
  'scarecrow',
  'fieldHut',
  'bentPine',
  'bentPineSmall',
  'turnedBoat',
  'driftwood',
  'seaRock',
  'fisherHouse0',
  'fisherHouse1',
  'tokiHouse',
  'fishRack',
] as const satisfies readonly PropKey[];
type Snowed = (typeof SNOWED)[number];
const SNOWY = Object.fromEntries(SNOWED.map((key) => [key, [`${key}Snow` as const]])) as Partial<
  Record<PropKey, readonly SeasonalKey[]>
>;

/** What stands in the place of a prop, or of what grows by itself; several take turns. */
export const SEASON_LOOKS: Readonly<
  Record<Season, Readonly<Partial<Record<PropKey, readonly (PropKey | SeasonalKey)[]>>>>
> = {
  spring: {},
  summer: {
    sakura: ['cherryGreen'],
    oldSakura: ['oldCherryGreen'],
    bush: ['bush', 'bush', 'hydrangeaBlue'],
    azalea: ['hydrangeaBlue', 'hydrangeaPlum'],
    camellia: ['hydrangeaPlum'],
    spiderlily: ['bellflower'],
    fern: ['fern', 'fern', 'bellflower'],
    // The young ones have new shoots.
    cedar4: ['cedar4', 'freshCedar'],
    // It was never put back as it was.
    sealedDoor: ['sealedDoorMore'],
  },
  autumn: {
    sakura: ['cherryRust', 'ginkgo'],
    oldSakura: ['oldCherryRust'],
    // The woods stay cedar: a golden larch stands here and there.
    cedar1: ['cedar1', 'cedar1', 'larch'],
    cedar4: ['cedar4', 'youngLarch'],
    bush: ['bush', 'bushBronze'],
    azalea: ['bushRed'],
    reeds0: ['susuki0'],
    reeds1: ['susuki1'],
    fern: ['fernBronze'],
    daisy: ['mum', 'spiderlily'],
    lilies: ['liliesFaded'],
    // More ofuda than last year (docs/year-2.md).
    sealedDoor: ['sealedDoorMore'],
  },
  // The spring of year 5 once its guardian has died: every flower fell in one night (docs/year-5.md).
  lateSpring: {
    sakura: ['cherryBrown'],
    oldSakura: ['oldCherryBrown'],
    azalea: ['bush'],
    daisy: ['fern'],
    spiderlily: ['fern'],
    // Here and there in the woods, a young tree dies.
    cedar4: ['cedar4', 'cedar4', 'youngLarch'],
    lilies: ['liliesFaded'],
    sealedDoor: ['sealedDoorMore'],
  },
  // The summer of year 6, without rain and without a moon (docs/year-6.md): the leaves hang, the flowers are gone.
  drought: {
    sakura: ['cherryDry'],
    oldSakura: ['oldCherryDry'],
    bush: ['bushDry', 'bush'],
    azalea: ['bushDry'],
    camellia: ['bushDry'],
    reeds0: ['susuki0'],
    reeds1: ['susuki1'],
    fern: ['fernBronze'],
    daisy: ['fernBronze'],
    spiderlily: ['fernBronze'],
    bellflower: ['fernBronze'],
    cedar4: ['cedar4', 'cedar4', 'youngLarch'],
    lilies: ['liliesFaded'],
    sealedDoor: ['sealedDoorMore'],
    boat: ['boatAground'],
  },
  // The autumn of year 7 (docs/year-7.md): the leaves have turned, dark, and not one of them falls.
  heldAutumn: {
    sakura: ['cherryHeld'],
    maple: ['mapleHeld'],
    oldSakura: ['oldCherryHeld'],
    bush: ['bushHeld', 'bushDry'],
    azalea: ['bushHeld'],
    camellia: ['bushHeld'],
    reeds0: ['susuki0'],
    reeds1: ['susuki1'],
    fern: ['fernBronze'],
    daisy: ['fernBronze'],
    spiderlily: ['fernBronze'],
    bellflower: ['fernBronze'],
    lilies: ['liliesFaded'],
    sealedDoor: ['sealedDoorMore'],
    boat: ['boatAground'],
  },
  winter: {
    ...SNOWY,
    sakura: ['bareCherry'],
    oldSakura: ['oldBareCherry'],
    maple: ['bareMaple'],
    azalea: ['bushSnow'],
    reeds0: ['snowTuft'],
    reeds1: ['snowTuft'],
    fern: ['snowTuft'],
    daisy: ['snowTuft'],
    bellflower: ['snowTuft'],
    spiderlily: ['snowTuft'],
    rice0: ['snowTuft'],
    rice1: ['snowTuft'],
    lilies: ['liliesFaded'],
    sealedDoor: ['sealedDoorMore'],
  },
};

/** The zones a year opens in its season: no other has a drawing for them, but winter for some. */
export const ONE_SEASON: Readonly<Partial<Record<ZoneKey, Season>>> = {
  fields: 'autumn',
  oldPath: 'autumn',
  hearth: 'autumn',
  coast: 'summer',
  village: 'summer',
  strand: 'summer',
  seabed: 'drought',
  dream: 'winter',
  pass: 'winter',
  valley: 'spring',
};

/** The zones under the sky: a season changes their ground. */
export const SEASON_ZONES = [
  'outdoor',
  'port',
  'shrine',
  'woods',
  'fields',
  'oldPath',
  'hearth',
  'coast',
  'village',
  'strand',
  'seabed',
  'dream',
  'pass',
  'valley',
] as const satisfies readonly ZoneKey[];

/** Where the winter goes (#386): the rest is not drawn with it, and keeps its autumn. */
export const WINTER_ZONES: readonly ZoneKey[] = [
  'outdoor',
  'port',
  'shrine',
  'woods',
  'fields',
  'coast',
  'village',
];
/** Opened by one season, and drawn in both springs of year 5: the village is lived in again, the valley opens. */
const SPRING_AGAIN: readonly ZoneKey[] = ['coast', 'village', 'valley'];
/** Where the rain has not come in years 6 and 7. The pass keeps its snow, the old hearth its autumn. */
export const DRY_ZONES: readonly ZoneKey[] = [
  'outdoor',
  'port',
  'shrine',
  'woods',
  'fields',
  'coast',
  'village',
];
/** Where the story goes under the first snow (#305): nowhere else has it yet. */
export const FIRST_SNOW_ZONES: readonly ZoneKey[] = ['outdoor', 'shrine'];

/** The zones a season has a ground of its own for. */
export const zonesIn = (season: Season): readonly ZoneKey[] =>
  SEASON_ZONES.filter((zone) => wornIn(zone, season) === season);

/** What a zone wears: what is not drawn for a look keeps its own season, or its autumn. */
export function wornIn(zone: ZoneKey, look: Look): Season {
  const snowy = look === 'firstSnow' || look === 'winter';
  if ((look === 'spring' || look === 'lateSpring') && SPRING_AGAIN.includes(zone)) return look;
  if (isDry(look) && DRY_ZONES.includes(zone)) return look;
  if (!snowy) return ONE_SEASON[zone] ?? look;
  const zones = look === 'winter' ? WINTER_ZONES : FIRST_SNOW_ZONES;
  return zones.includes(zone) ? 'winter' : (ONE_SEASON[zone] ?? 'autumn');
}

/** The ground's file and texture for a zone in a season: indoors, nothing changes. */
export function groundOf(zone: ZoneKey, look: Look): string {
  const now = wornIn(zone, look);
  const changes = now !== 'spring' && SEASON_ZONES.some((z) => z === zone);
  return changes ? `ground-${zone}-${now}` : `ground-${zone}`;
}
