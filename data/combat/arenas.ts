/** The places behind a fight (GAME_DESIGN.md §9.1): the field by day, by night, the shrine under the moon. */
export const ARENA_IDS = ['day', 'night', 'shrine'] as const;
export type ArenaId = (typeof ARENA_IDS)[number];

/** Their pictures, relative to the site root, drawn by `bun run backdrops:gen` (src/core/art/backdrops.ts). */
export const ARENA_FILES: Readonly<Record<ArenaId, string>> = {
  day: 'assets/gen/backdrops/day.png',
  night: 'assets/gen/backdrops/night.png',
  shrine: 'assets/gen/backdrops/shrine.png',
};

/** Their size in world px, and where the ground starts: the fight's layout puts that line in place. */
export const ARENA_ART = { width: 640, height: 640, horizon: 360 } as const;

/** Hours the night's arena shows at: from the first, round midnight, to the second. */
const NIGHT_FROM = 19;
const NIGHT_TO = 6;

/** Where a fight takes place: the story's nights at the shrine, else the field at that hour. */
export function arenaOf(
  kind: 'wild' | 'duel' | 'exam' | 'climax',
  night: boolean,
  hour: number,
): ArenaId {
  if (kind === 'climax' || (kind === 'duel' && night)) return 'shrine';
  if (night) return 'night';
  return kind === 'wild' && (hour >= NIGHT_FROM || hour < NIGHT_TO) ? 'night' : 'day';
}
