import type { PropKey } from './maps/props';
import type { ZoneKey } from './maps/zones';

/**
 * The look of the island, a school year each: a decor, not a season to manage
 * (GAME_DESIGN.md §3.1). `spring` is the maps as their plans draw them.
 */
export type Season = 'spring' | 'autumn';

const YEARS: Readonly<Partial<Record<number, Season>>> = { 2: 'autumn' };

/** A year whose story is not made yet keeps the look of the maps. */
export const seasonOf = (year: number): Season => YEARS[year] ?? 'spring';

/** What a season draws on top of the props (src/core/art/scenery/): never on a plan. */
export type SeasonalKey =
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
  | 'sealedDoorMore';

/** What stands in the place of a prop, or of what grows by itself; several take turns. */
export const SEASON_LOOKS: Readonly<
  Record<Season, Readonly<Partial<Record<PropKey, readonly (PropKey | SeasonalKey)[]>>>>
> = {
  spring: {},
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
};

/** The zones that open in autumn, and that no other season has a drawing for. */
export const AUTUMN_ONLY: readonly ZoneKey[] = ['fields', 'oldPath', 'hearth'];

/** The zones under the sky: a season changes their ground. */
export const SEASON_ZONES = [
  'outdoor',
  'port',
  'shrine',
  'woods',
  'fields',
  'oldPath',
  'hearth',
] as const satisfies readonly ZoneKey[];

/** The ground's file and texture for a zone in a season: indoors, nothing changes. */
export function groundOf(zone: ZoneKey, season: Season): string {
  const now = AUTUMN_ONLY.includes(zone) ? 'autumn' : season;
  const changes = now !== 'spring' && SEASON_ZONES.some((z) => z === zone);
  return changes ? `ground-${zone}-${now}` : `ground-${zone}`;
}
