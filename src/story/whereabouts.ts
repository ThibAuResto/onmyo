import type { SpeciesId } from '../../data/combat/creatures';
import { isBeatId } from '../../data/story';
import whereabouts from '../../data/maps/whereabouts.json';
import { PLACE_NAMES } from '../../data/places';
import type { ZoneKey } from '../../data/maps/zones';
import type { Progress } from '../progress/installProgress';

/** A wild creature, read from the maps by `bun run scenery:gen`: the game loads one map at a time. */
export interface WildHome {
  readonly zone: string;
  readonly name: string;
  readonly species: string;
  /** The beat that brought it there, or null if it always lived there. */
  readonly since: string | null;
}

const WILDS: readonly WildHome[] = whereabouts.wilds;

/** The wild creatures of that kind that can be met now. All of them once every one is caught. */
export function wildsLeft(species: SpeciesId, progress: Progress): readonly WildHome[] {
  const come = WILDS.filter(
    (wild) =>
      wild.species === species &&
      (wild.since === null || (isBeatId(wild.since) && progress.has(wild.since))),
  );
  const left = come.filter(({ zone, name }) => !progress.wilds.isCaptured(zone, name));
  return left.length > 0 ? left : come;
}

/** Where to look for one of that kind (#599): the zone with the most of them, or null. */
export function homeOf(species: SpeciesId, progress: Progress): ZoneKey | null {
  const count = new Map<string, number>();
  for (const { zone } of wildsLeft(species, progress)) count.set(zone, (count.get(zone) ?? 0) + 1);
  const [home] = [...count].sort(([, a], [, b]) => b - a);
  return (home?.[0] ?? null) as ZoneKey | null;
}

/** The name of where to look for it, as a text key, or null. */
export function homeName(species: SpeciesId, progress: Progress): string | null {
  const zone = homeOf(species, progress);
  return zone === null ? null : PLACE_NAMES[zone];
}
