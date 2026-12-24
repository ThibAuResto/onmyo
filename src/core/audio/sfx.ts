/**
 * Which of `count` variants plays next: at random, but never the one that
 * played last, so a repeated sound never sounds stamped. `random` gives [0, 1).
 */
export function pickVariant(count: number, last: number | null, random: () => number): number {
  const pick = Math.min(count - 1, Math.floor(random() * count));
  return count > 1 && pick === last ? (pick + 1) % count : pick;
}

/** A playback speed up to `spread` either side of 1: the pitch moves with it. */
export function playbackRate(spread: number, random: () => number): number {
  return 1 + (random() * 2 - 1) * spread;
}
