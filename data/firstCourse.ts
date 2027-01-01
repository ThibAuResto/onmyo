import type { GestureDef } from '../src/core/combat/model';
import type { DialogueId } from './dialogues';
import type { BeatId } from './story';

/** One of the two spells, shown to the little ones on the player's own shiki. */
interface Shown {
  readonly method: 'tame' | 'bind';
  readonly gesture: GestureDef;
  readonly prompt: string;
  /** A miss costs nothing: they laugh, and it is shown again. */
  readonly missed: DialogueId;
  readonly shown: DialogueId;
}

/** What they ask, and what the player says to it: no answer is wrong, and none weighs on anything. */
interface Asked {
  readonly ask: DialogueId;
  readonly answers: readonly { readonly beat: BeatId; readonly say: DialogueId }[];
}

/** The exam of year 7 (docs/year-7.md, step 5): the first lesson of the first year, given by the player. */
export const FIRST_COURSE: {
  readonly begins: DialogueId;
  readonly shiki: DialogueId;
  /** Where it goes and sits, in tiles, before the crates. */
  readonly at: { readonly x: number; readonly y: number };
  readonly walkMs: number;
  readonly shows: readonly Shown[];
  readonly asks: readonly Asked[];
  readonly passed: DialogueId;
} = {
  begins: 'y7CourseHush',
  shiki: 'y7CourseShiki',
  at: { x: 19, y: 14 },
  walkMs: 420,
  // As in battle (data/combat/capture.ts), with all the time in the world.
  shows: [
    {
      method: 'tame',
      gesture: { kind: 'hold', minMs: 900, maxMs: 1400, timeoutMs: 20000 },
      prompt: 'prompt.holdOpen',
      missed: 'y7TameMissed',
      shown: 'y7TameShown',
    },
    {
      method: 'bind',
      gesture: { kind: 'tap', durationMs: 2000, targetMs: 1500, toleranceMs: 190 },
      prompt: 'prompt.pressClosed',
      missed: 'y7BindMissed',
      shown: 'y7BindShown',
    },
  ],
  asks: [
    {
      ask: 'y7WhyTwo',
      answers: [
        { beat: 'y7ToldSafe', say: 'y7WhySafe' },
        { beat: 'y7ToldTrust', say: 'y7WhyTrust' },
        { beat: 'y7ToldBoth', say: 'y7WhyBoth' },
      ],
    },
    {
      ask: 'y7IfNot',
      answers: [
        { beat: 'y7SaidWait', say: 'y7IfWait' },
        { beat: 'y7SaidLeave', say: 'y7IfLeave' },
        { beat: 'y7SaidAsk', say: 'y7IfAsk' },
      ],
    },
  ],
  passed: 'y7KikuPass',
};
