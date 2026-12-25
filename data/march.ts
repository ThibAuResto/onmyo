import type { StoryEnding } from '../src/core/combat/model';
import type { SheetKey } from './characters';
import type { DialogueId } from './dialogues';

/**
 * The night one follows the creatures (docs/year-2.md, step 8): the file seen
 * from the gate, and the wolf behind on the old path, who does as he is told
 * in the tale. In tiles.
 */
export const MARCH = {
  /** Those still seen going out of the garden, and their way west. */
  file: {
    sheets: ['iwabe', 'hayute', 'tsuzumo', 'hayute', 'teruga'],
    way: [
      { x: 22, y: 19 },
      { x: 22, y: 12 },
      { x: -2, y: 12 },
    ],
    /** Home again in the morning, between those who wait for them. */
    back: [
      { x: -2, y: 13 },
      { x: 22, y: 13 },
      { x: 22, y: 19 },
    ],
    speed: 3.2,
    everyMs: 520,
  },
  /** The wolf comes up behind, and stops: his steps are heavy. */
  wolf: {
    from: { x: 8, y: 15 },
    stops: { x: 12, y: 15 },
    speed: 1.7,
    stepMs: 430,
    /** One bound over them, and where he waits. */
    leap: { to: { x: 19.5, y: 11 }, height: 70, ms: 620 },
    /** Then higher up, out of sight. */
    off: [
      { x: 19.5, y: 7.5 },
      { x: 13.5, y: 7.5 },
    ],
    offSpeed: 6,
    says: { sits: 'y2WolfSits', leaps: 'y2WolfLeaps' },
  },
  /** Two years later, on the pass (docs/year-4.md, step 7): the eye goes to him first. */
  again: {
    den: { x: 38, y: 20 },
    ms: 900,
    says: { soothed: 'y4WolfWaits', repelled: 'y4WolfBristles' },
  },
} as const satisfies {
  file: { readonly sheets: readonly SheetKey[]; [key: string]: unknown };
  wolf: { readonly says: Readonly<Record<string, DialogueId>>; [key: string]: unknown };
  again: { readonly says: Readonly<Record<StoryEnding, DialogueId>>; [key: string]: unknown };
};
