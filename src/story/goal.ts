import { CLIMAXES, climaxesOf, type ClimaxId } from '../../data/climax';
import { DUELS, type DuelDef } from '../../data/duels';
import { EXAM_IDS, EXAMS, examRequired, type ExamDef } from '../../data/exams';
import type { HouseId } from '../../data/houses';
import { LESSON_IDS, LESSONS } from '../../data/lessons';
import { ZONES, type ZoneKey } from '../../data/maps/zones';
import {
  CAST,
  LINES,
  SOUGHT,
  SPOTS,
  STORY,
  STORY_DUELS,
  type BeatId,
  type SceneDef,
  type StepId,
  type StoryState,
} from '../../data/story';
import type { StoryEnding } from '../core/combat/model';
import { currentStep } from '../core/story/steps';
import type { Progress } from '../progress/installProgress';
import { endedSo, hasCaught, inTime, ofHis, scenesIn, stepOf, storyState } from './storyNow';
import { homeOf, wildsLeft } from './whereabouts';

/** Where the story waits for the player (#592): in a zone, someone, an area of its `story` layer, a wild creature, or just coming in. */
export interface Goal {
  readonly zone: ZoneKey;
  readonly npc?: string;
  readonly area?: string;
  readonly wild?: string;
}

/** Those who hide are the exam: nothing shows the way to them. */
export const SOUGHT_ALONE: ReadonlySet<StepId> = new Set(['y2Seek', 'y6Hidden']);

const placeOf = ({ zone, asked, revealed, dark, lit, area }: SceneDef): Goal => {
  const at = area ?? revealed ?? dark ?? lit;
  if (asked !== undefined) return { zone, npc: asked };
  return at === undefined ? { zone } : { zone, area: at };
};

interface Waiting {
  readonly beat: BeatId;
  readonly goal: Goal;
}

/** Every moment of the step still to live, and where: scenes, talks, things to read, duels. */
function waitingAt(step: StepId, progress: Progress): readonly Waiting[] {
  const now = (entry: {
    readonly steps?: readonly StepId[];
    readonly rivalOf?: HouseId;
    readonly until?: BeatId;
    readonly after?: BeatId;
    readonly ending?: StoryEnding;
    readonly of?: ClimaxId;
  }): boolean =>
    (entry.steps?.includes(step) ?? true) &&
    endedSo(entry, progress) &&
    ofHis(entry, progress) &&
    inTime(entry, progress);
  const scenes = (Object.keys(ZONES) as ZoneKey[])
    .flatMap((zone) => scenesIn(zone, progress))
    .map((scene) => ({ beat: scene.beat, goal: placeOf(scene) }));
  const talks = [...CAST, ...LINES].filter(now).flatMap(({ zone, npc, beat, ...told }) => {
    const chat = 'chat' in told ? (told.chat ?? []) : [];
    const answers = chat.flatMap(({ replies }) => replies.map((reply) => reply.beat));
    return [beat, ...answers].flatMap((kept) =>
      kept === undefined ? [] : [{ beat: kept, goal: { zone, npc } }],
    );
  });
  const spots = SPOTS.filter(now).flatMap(({ zone, area, beat }) =>
    beat === undefined ? [] : [{ beat, goal: { zone, area } }],
  );
  const duels = STORY_DUELS.filter((duel) => duel.step === step).map(({ beat, duel }) => {
    const { zone, npc }: DuelDef = DUELS[duel];
    return { beat, goal: { zone, npc } };
  });
  return [...scenes, ...talks, ...spots, ...duels].filter(({ beat }) => !progress.has(beat));
}

/** What the step waits for that is no moment of the story: a lesson, captures, a climax, an exam. */
function deedsAt(
  step: StepId,
  progress: Progress,
  moves: (change: Partial<StoryState>) => boolean,
): readonly Goal[] {
  const { year } = progress;
  const at = ({ zone, npc }: { readonly zone: ZoneKey; readonly npc: string }) => ({ zone, npc });
  if (moves({ taught: true, knows: () => true }))
    return LESSON_IDS.map((id) => LESSONS[id])
      .filter((lesson) => lesson.year === year)
      .map(at);
  const { species } = examRequired(year);
  if (moves({ caught: species })) {
    const missing = species.filter((id) => !hasCaught(id, progress));
    // Where the objective says to look (#599).
    return missing.flatMap((id) => {
      const zone = homeOf(id, progress);
      const wilds = zone === null ? [] : wildsLeft(id, progress).filter((w) => w.zone === zone);
      return wilds.flatMap(({ name }) => (zone === null ? [] : [{ zone, wild: name }]));
    });
  }
  if (moves({ climaxOver: true })) return climaxesOf(year).map((id) => at(CLIMAXES[id]));
  const passes = (beat: BeatId) => moves({ has: (b) => b === beat || progress.has(b) });
  return EXAM_IDS.map((id): ExamDef => EXAMS[id])
    .filter((exam) => exam.year === year && (exam.step === step || passes(exam.beat)))
    .map(at);
}

/**
 * Where to go for what the objective asks: what takes the story on first; then, for when nobody
 * can walk there yet, whatever else waits during the step. Empty when nothing is asked.
 */
export function goalsNow(progress: Progress): readonly (readonly Goal[])[] {
  const step = stepOf(progress);
  const steps = STORY[progress.year]?.steps;
  if (step === null || steps === undefined || SOUGHT_ALONE.has(step)) return [];
  const state = storyState(progress);
  const moves = (change: Partial<StoryState>): boolean =>
    currentStep(steps, { ...state, ...change }) !== step;
  const waiting = waitingAt(step, progress);
  const goals = (of: readonly Waiting[]): readonly Goal[] => of.map(({ goal }) => goal);

  const { beats = [], inOrder = false } = SOUGHT[step] ?? {};
  const left = beats.filter((beat) => !progress.has(beat));
  const sought = inOrder ? left.slice(0, 1) : left;
  const ends = SPOTS.filter(
    (spot) => spot.endsYear !== undefined && spot.steps?.includes(step) === true,
  );
  return [
    goals(waiting.filter(({ beat }) => sought.includes(beat))),
    goals(waiting.filter(({ beat }) => moves({ has: (b) => b === beat || progress.has(b) }))),
    deedsAt(step, progress, moves),
    goals(waiting),
    // What ends the year once it is read.
    ends.map(({ zone, area }) => ({ zone, area })),
  ].filter((some) => some.length > 0);
}
