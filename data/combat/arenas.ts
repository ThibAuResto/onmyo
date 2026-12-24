import type { ZoneKey } from '../maps/zones';

/** The places behind a fight (GAME_DESIGN.md §9.1): where it breaks out, by day or by night. */
export const ARENA_IDS = ['academy', 'academyNight', 'woods', 'woodsNight', 'shrine'] as const;
export type ArenaId = (typeof ARENA_IDS)[number];

/** Their pictures, relative to the site root, drawn by `bun run backdrops:gen` (src/core/art/backdrops.ts). */
export const ARENA_FILES: Readonly<Record<ArenaId, string>> = {
  academy: 'assets/gen/backdrops/academy.png',
  academyNight: 'assets/gen/backdrops/academy-night.png',
  woods: 'assets/gen/backdrops/woods.png',
  woodsNight: 'assets/gen/backdrops/woods-night.png',
  shrine: 'assets/gen/backdrops/shrine.png',
};

/** Their size in world px, and where the ground starts: the fight's layout puts that line in place. */
export const ARENA_ART = { width: 640, height: 640, horizon: 360 } as const;

/** Hours the night's arenas show at: from the first, round midnight, to the second. */
const NIGHT_FROM = 19;
const NIGHT_TO = 6;

/**
 * Where a fight takes place: the shrine under the moon for the climax and the
 * duel at its gate, else the zone it breaks out in, at that hour.
 */
export function arenaOf(
  kind: 'wild' | 'duel' | 'exam' | 'climax',
  zone: ZoneKey,
  storyNight: boolean,
  hour: number,
): ArenaId {
  if (zone === 'shrine' || kind === 'climax' || (kind === 'duel' && storyNight)) return 'shrine';
  const dark = storyNight || hour >= NIGHT_FROM || hour < NIGHT_TO;
  if (zone === 'woods') return dark ? 'woodsNight' : 'woods';
  return dark ? 'academyNight' : 'academy';
}
