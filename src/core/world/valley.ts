import { VALLEY } from '../../../data/valley';
import type { TrackId } from '../../../data/music/tracks';

/** What is heard that many tiles south of the rope; null past it: not a sound. */
export function valleyTrack(away: number): TrackId | null {
  return VALLEY.tracks.find(({ from }) => away >= from)?.track ?? null;
}

/** How much the birds sing there at that hour, from 0, not one, to 1. */
export function birdsong(away: number, hour: number): number {
  const { from, all, day } = VALLEY.birds;
  if (hour < day.from || hour >= day.to) return 0;
  return Math.min(1, Math.max(0, (away - from) / (all - from)));
}

/** How long until the next one, in ms: `random` gives from 0 to 1. */
export function nextBird(song: number, random: () => number): number {
  const [least, most] = VALLEY.birds.everyMs;
  return (least + (most - least) * random()) / Math.max(0.05, song);
}
