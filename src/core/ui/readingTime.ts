import { INTERLUDE } from '../../../data/ui/washi';

/** How long words on black are held, in ms: long enough to be read, short or not. */
export function readingMs(text: string): number {
  const { startMs, letterMs, leastMs } = INTERLUDE.hold;
  return Math.max(leastMs, startMs + text.length * letterMs);
}
