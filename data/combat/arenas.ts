import type { ZoneKey } from '../maps/zones';
import type { Look } from '../seasons';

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
  'academyLate',
  'academyLateNight',
  'academyWinter',
  'academyWinterNight',
  'woodsWinter',
  'woodsWinterNight',
  'fieldsWinter',
  'fieldsWinterNight',
  'coastWinter',
  'coastWinterNight',
  'pass',
  'passNight',
  'lake',
  'valley',
  'valleyNight',
  'valleyLate',
  'valleyLateNight',
  'academyDry',
  'academyDryNight',
  'woodsDry',
  'woodsDryNight',
  'fieldsDry',
  'fieldsDryNight',
  'coastDry',
  'coastDryNight',
  'shrineDry',
  'academyHeld',
  'academyHeldNight',
  'woodsHeld',
  'woodsHeldNight',
  'fieldsHeld',
  'fieldsHeldNight',
  'coastHeld',
  'coastHeldNight',
  'shrineHeld',
  'seabed',
  'seabedNight',
  'hall',
  'threshold',
  'whiteHill',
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
  academyLate: 'assets/gen/backdrops/academy-late.png',
  academyLateNight: 'assets/gen/backdrops/academy-late-night.png',
  academyWinter: 'assets/gen/backdrops/academy-winter.png',
  academyWinterNight: 'assets/gen/backdrops/academy-winter-night.png',
  woodsWinter: 'assets/gen/backdrops/woods-winter.png',
  woodsWinterNight: 'assets/gen/backdrops/woods-winter-night.png',
  fieldsWinter: 'assets/gen/backdrops/fields-winter.png',
  fieldsWinterNight: 'assets/gen/backdrops/fields-winter-night.png',
  coastWinter: 'assets/gen/backdrops/coast-winter.png',
  coastWinterNight: 'assets/gen/backdrops/coast-winter-night.png',
  pass: 'assets/gen/backdrops/pass.png',
  passNight: 'assets/gen/backdrops/pass-night.png',
  lake: 'assets/gen/backdrops/lake.png',
  valley: 'assets/gen/backdrops/valley.png',
  valleyNight: 'assets/gen/backdrops/valley-night.png',
  valleyLate: 'assets/gen/backdrops/valley-late.png',
  valleyLateNight: 'assets/gen/backdrops/valley-late-night.png',
  academyDry: 'assets/gen/backdrops/academy-dry.png',
  academyDryNight: 'assets/gen/backdrops/academy-dry-night.png',
  woodsDry: 'assets/gen/backdrops/woods-dry.png',
  woodsDryNight: 'assets/gen/backdrops/woods-dry-night.png',
  fieldsDry: 'assets/gen/backdrops/fields-dry.png',
  fieldsDryNight: 'assets/gen/backdrops/fields-dry-night.png',
  coastDry: 'assets/gen/backdrops/coast-dry.png',
  coastDryNight: 'assets/gen/backdrops/coast-dry-night.png',
  shrineDry: 'assets/gen/backdrops/shrine-dry.png',
  academyHeld: 'assets/gen/backdrops/academy-held.png',
  academyHeldNight: 'assets/gen/backdrops/academy-held-night.png',
  woodsHeld: 'assets/gen/backdrops/woods-held.png',
  woodsHeldNight: 'assets/gen/backdrops/woods-held-night.png',
  fieldsHeld: 'assets/gen/backdrops/fields-held.png',
  fieldsHeldNight: 'assets/gen/backdrops/fields-held-night.png',
  coastHeld: 'assets/gen/backdrops/coast-held.png',
  coastHeldNight: 'assets/gen/backdrops/coast-held-night.png',
  shrineHeld: 'assets/gen/backdrops/shrine-held.png',
  seabed: 'assets/gen/backdrops/seabed.png',
  seabedNight: 'assets/gen/backdrops/seabed-night.png',
  hall: 'assets/gen/backdrops/hall.png',
  threshold: 'assets/gen/backdrops/threshold.png',
  whiteHill: 'assets/gen/backdrops/white-hill.png',
};

/** Their size in world px, and where the ground starts: the fight's layout puts that line in place. */
export const ARENA_ART = { width: 640, height: 640, horizon: 360 } as const;

/** What a zone looks like behind a fight, unless it is the school. */
const PLACE_OF: Readonly<Partial<Record<ZoneKey, 'woods' | 'fields' | 'coast'>>> = {
  woods: 'woods',
  oldPath: 'woods',
  hearth: 'woods',
  fields: 'fields',
  coast: 'coast',
  village: 'coast',
};

/** Hours the night's arenas show at: from the first, round midnight, to the second. */
const NIGHT_FROM = 19;
const NIGHT_TO = 6;

/**
 * Where a fight takes place: the shrine under the moon and for the
 * duel at its gate, else the zone it breaks out in, at that hour and in that season.
 */
export function arenaOf(
  kind: 'wild' | 'duel' | 'exam' | 'climax' | 'vigil' | 'asked',
  zone: ZoneKey,
  storyNight: boolean,
  hour: number,
  season: Look = 'spring',
): ArenaId {
  if (kind === 'asked') return 'whiteHill';
  // Inside: no weather, no hour but the last morning's (docs/year-7.md).
  if (zone === 'hall' || zone === 'threshold') return zone;
  const gate = kind === 'duel' && storyNight && zone === 'outdoor';
  const dry = season === 'drought' ? 'Dry' : season === 'heldAutumn' ? 'Held' : null;
  if (zone === 'shrine' || gate) return dry === null ? 'shrine' : `shrine${dry}`;
  const dark = storyNight || hour >= NIGHT_FROM || hour < NIGHT_TO;
  const night = dark ? 'Night' : '';
  // Bare for one night only: it has no day.
  if (zone === 'strand') return 'strand';
  if (zone === 'seabed') return `seabed${night}`;
  // The snow never leaves it.
  if (zone === 'pass') return kind === 'climax' ? 'lake' : `pass${night}`;
  // In blossom, then under the rain.
  if (zone === 'valley') return season === 'lateSpring' ? `valleyLate${night}` : `valley${night}`;
  const place = PLACE_OF[zone] ?? 'academy';
  if (dry !== null) return `${place}${dry}${night}`;
  if (season === 'winter') return `${place}Winter${night}`;
  // One season opens these.
  if (place === 'fields' || place === 'coast') return `${place}${night}`;
  // The first snow has no fights, so no arena of its own.
  if (season === 'autumn' || season === 'firstSnow') return `${place}Autumn${night}`;
  if (place === 'academy' && season === 'lateSpring') return `academyLate${night}`;
  // Under its cedars, the wood fights the same in spring and in summer.
  return place === 'academy' && season === 'summer' ? `academySummer${night}` : `${place}${night}`;
}
