import type { CrowdKind } from './crowds';
import type { DialogueId } from './dialogues';
import type { BeatId } from './story';

/** The silent valley (docs/year-5.md, step 8). */
export const SILENT = {
  /** Over the back of the one being untied, in px from its feet. */
  knot: { y: 6 },
  waitMs: 1700,
  /** The ofuda comes off, and rocks down to the ground before it. */
  ofuda: { from: { x: 6, y: -30 }, to: { x: 4, y: 20 }, ms: 1100, swing: 7 },
  small: {
    area: 'silent-small',
    kind: 'hayute',
    lets: 'y5SmallLets',
    says: ['y5SmallBreathes', 'y5RenCallsIt'],
  },
  second: {
    area: 'silent-second',
    kind: 'tsuzumo',
    /** It shakes, then runs for the rope. */
    tremble: { px: 1, everyMs: 60, times: 22 },
    wakes: 'y5SecondWakes',
    run: { to: { x: 24, y: 17 }, speed: 5.5 },
    gone: 'y5SecondGone',
  },
  hoshi: {
    /** Up the way, to one side of the small one or the other: where the player is not. */
    from: 16,
    to: 8,
    sides: [26, 24],
    speed: 1.5,
    /** The camera, between the small one and the player, in tiles. */
    look: { x: 25.5, y: 10.4, ms: 1600 },
    rake: { x: 13, y: 15 },
    comes: ['y5HoshiPassed', 'y5HoshiOfuda'],
    back: 'y5HoshiPutsBack',
    plan: ['y5HoshiThree', 'y5HoshiThousand', 'y5HoshiNobody'],
    asks: 'y5HoshiAsks',
    replies: ['y5HoshiNo', 'y5HoshiSilence'],
    ren: ['y5RenSince', 'y5HoshiWinters'],
    last: 'y5NobodyShouts',
  },
  /** What he remembers of the player, if it was lived. */
  remembers: [
    { needs: ['y3HoshiAsked', 'y3ToldHoshi'], without: null, says: 'y5HoshiTruth' },
    { needs: ['y3HoshiAsked'], without: 'y3ToldHoshi', says: 'y5HoshiLie' },
    { needs: ['y4HelpedHoshi'], without: null, says: 'y5HoshiHands' },
  ],
} as const satisfies {
  small: { kind: CrowdKind; [key: string]: unknown };
  second: { kind: CrowdKind; [key: string]: unknown };
  remembers: readonly { needs: readonly BeatId[]; without: BeatId | null; says: DialogueId }[];
  [key: string]: unknown;
};
