import type { PropKey } from './maps/props';
import type { ZoneKey } from './maps/zones';

/**
 * The look of the island, a school year each: a decor, not a season to manage
 * (GAME_DESIGN.md §3.1), declared with the year (data/story.ts). `spring` is the maps as their plans draw them.
 */
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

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
  | 'bareCherry'
  | 'oldBareCherry'
  | 'bareMaple'
  | 'snowTuft'
  | `${Snowed}Snow`;

/** What the first snow lies on, drawn once more with it: the courtyard's things and the shrine's. */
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
    lilies: ['liliesFaded'],
    sealedDoor: ['sealedDoorMore'],
  },
};

/** The zones a year opens in its season, and that no other has a drawing for. */
export const ONE_SEASON: Readonly<Partial<Record<ZoneKey, Season>>> = {
  fields: 'autumn',
  oldPath: 'autumn',
  hearth: 'autumn',
  coast: 'summer',
  village: 'summer',
  strand: 'summer',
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
] as const satisfies readonly ZoneKey[];

/** Where the story goes under the first snow (#305): nowhere else is drawn with it. */
export const WINTER_ZONES: readonly ZoneKey[] = ['outdoor', 'shrine'];

/** The zones a season has a ground of its own for. */
export const zonesIn = (season: Season): readonly ZoneKey[] =>
  SEASON_ZONES.filter((zone) =>
    season === 'winter'
      ? WINTER_ZONES.includes(zone)
      : (ONE_SEASON[zone as ZoneKey] ?? season) === season,
  );

/** What a zone wears in a season: what is not drawn for it keeps its own, or its autumn. */
export function wornIn(zone: ZoneKey, season: Season): Season {
  const winter = season === 'winter' && !WINTER_ZONES.includes(zone);
  return ONE_SEASON[zone] ?? (winter ? 'autumn' : season);
}

/** The ground's file and texture for a zone in a season: indoors, nothing changes. */
export function groundOf(zone: ZoneKey, season: Season): string {
  const now = wornIn(zone, season);
  const changes = now !== 'spring' && SEASON_ZONES.some((z) => z === zone);
  return changes ? `ground-${zone}-${now}` : `ground-${zone}`;
}
