import type { ZoneKey } from '../maps/zones';
import type { Season } from '../seasons';

/** The places behind a fight (GAME_DESIGN.md §9.1): where it breaks out, by day or by night. */
export const ARENA_IDS = [
  'academy',
  'academyNight',
  'academySummer',
  'academySummerNight',
  'academyAutumn',
  'academyAutumnNight',
  'woods',
  'woodsNight',
  'woodsAutumn',
  'woodsAutumnNight',
  'fields',
  'fieldsNight',
  'coast',
  'coastNight',
  'strand',
  'shrine',
] as const;
export type ArenaId = (typeof ARENA_IDS)[number];

/** Their pictures, relative to the site root, drawn by `bun run backdrops:gen` (src/core/art/backdrops.ts). */
export const ARENA_FILES: Readonly<Record<ArenaId, string>> = {
  academy: 'assets/gen/backdrops/academy.png',
  academyNight: 'assets/gen/backdrops/academy-night.png',
  academySummer: 'assets/gen/backdrops/academy-summer.png',
  academySummerNight: 'assets/gen/backdrops/academy-summer-night.png',
  academyAutumn: 'assets/gen/backdrops/academy-autumn.png',
  academyAutumnNight: 'assets/gen/backdrops/academy-autumn-night.png',
  woods: 'assets/gen/backdrops/woods.png',
  woodsNight: 'assets/gen/backdrops/woods-night.png',
  woodsAutumn: 'assets/gen/backdrops/woods-autumn.png',
  woodsAutumnNight: 'assets/gen/backdrops/woods-autumn-night.png',
  fields: 'assets/gen/backdrops/fields.png',
  fieldsNight: 'assets/gen/backdrops/fields-night.png',
  coast: 'assets/gen/backdrops/coast.png',
  coastNight: 'assets/gen/backdrops/coast-night.png',
  strand: 'assets/gen/backdrops/strand.png',
  shrine: 'assets/gen/backdrops/shrine.png',
};

/** Their size in world px, and where the ground starts: the fight's layout puts that line in place. */
export const ARENA_ART = { width: 640, height: 640, horizon: 360 } as const;

/** Hours the night's arenas show at: from the first, round midnight, to the second. */
const NIGHT_FROM = 19;
const NIGHT_TO = 6;

/**
 * Where a fight takes place: the shrine under the moon and for the
 * duel at its gate, else the zone it breaks out in, at that hour and in that season.
 */
export function arenaOf(
  kind: 'wild' | 'duel' | 'exam' | 'climax',
  zone: ZoneKey,
  storyNight: boolean,
  hour: number,
  season: Season = 'spring',
): ArenaId {
  const gate = kind === 'duel' && storyNight && zone === 'outdoor';
  if (zone === 'shrine' || gate) return 'shrine';
  const dark = storyNight || hour >= NIGHT_FROM || hour < NIGHT_TO;
  // One season opens each; the first snow has no fights, so no arena of its own.
  if (zone === 'fields') return dark ? 'fieldsNight' : 'fields';
  // Bare for one night only: it has no day.
  if (zone === 'strand') return 'strand';
  if (zone === 'coast' || zone === 'village') return dark ? 'coastNight' : 'coast';
  const place = ['woods', 'oldPath', 'hearth'].includes(zone) ? 'woods' : 'academy';
  const night = dark ? 'Night' : '';
  if (season === 'autumn' || season === 'winter') return `${place}Autumn${night}`;
  // Under its cedars, the wood fights the same in spring and in summer.
  return place === 'academy' && season === 'summer' ? `academySummer${night}` : `${place}${night}`;
}
