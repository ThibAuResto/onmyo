import type { SpellId } from '../src/core/combat/model';
import type { DialogueDef, DialogueId } from './dialogues';
import type { ZoneKey } from './maps/zones';
import type { StepId } from './story';

/**
 * A lesson (GAME_DESIGN.md §3.3, §6): a short scene with a teacher on the map,
 * which teaches spells. Taught once, after the ceremony: the save keeps the
 * spells, and the teacher only talks afterwards.
 */
export interface LessonDef {
  /** The school year it is part of: the year's exam asks for it (docs/story.md). */
  readonly year: number;
  /** The step it is given at; at any of the year when left out. */
  readonly step?: StepId;
  /** Where the teacher stands: a zone, and their name in its `npcs` layer. */
  readonly zone: ZoneKey;
  readonly npc: string;
  /** The lesson itself: it ends on answers, all of them followed by `after`. */
  readonly lesson: DialogueId;
  readonly after: DialogueId;
  /** What the teacher says once the lesson is taught. */
  readonly done: DialogueId;
  /** The spells it teaches, in the battle menu's order. */
  readonly teaches: readonly SpellId[];
  /** The creature the first of them is tried on, by its name in the zone, after the lesson. */
  readonly triedOn?: string;
}

/**
 * Every lesson, by id. The first of year 1 (#60, docs/story.md):
 * His welcome opens the lesson: once the player has a shiki, he only speaks through it.
 * Texts are provisional.
 */
export const LESSONS = {
  captureYear1: {
    year: 1,
    zone: 'outdoor',
    npc: 'sensei',
    lesson: 'firstLesson',
    after: 'firstLessonAfter',
    done: 'firstLessonDone',
    teaches: ['tame', 'bind'],
  },
  /** Listen before acting: Kiku, in the walled garden (docs/year-2.md, step 3). */
  careYear2: {
    year: 2,
    zone: 'outdoor',
    npc: 'kiku',
    lesson: 'y2Lesson',
    after: 'y2LessonAfter',
    done: 'y2LessonDone',
    teaches: ['heal', 'reveal'],
    triedOn: 'patient',
  },
  /** The lantern: the priest of the shrine (docs/year-3.md, step 3). */
  lightYear3: {
    year: 3,
    step: 'y3Lesson',
    zone: 'shrine',
    npc: 'priest',
    lesson: 'y3Lantern',
    after: 'y3LanternAfter',
    done: 'y3PriestAfter',
    teaches: ['light'],
  },
  /** To step in front: Kiku, in the snow of the courtyard (docs/year-4.md, step 4). */
  guardYear4: {
    year: 4,
    step: 'y4Lesson',
    zone: 'outdoor',
    npc: 'kiku',
    lesson: 'y4Guard',
    after: 'y4GuardAfter',
    done: 'y4KikuAfter',
    teaches: ['shield'],
  },
  /** To loosen, after four years of tightening: Kiku, a rope behind her (docs/year-5.md, step 2). */
  untieYear5: {
    year: 5,
    step: 'y5Lesson',
    zone: 'outdoor',
    npc: 'kiku',
    lesson: 'y5Untie',
    after: 'y5UntieAfter',
    done: 'y5KikuKnot',
    teaches: ['untie'],
  },
  /** To make it last: the headmaster himself, for want of teachers (docs/year-6.md, step 3). */
  slowYear6: {
    year: 6,
    step: 'y6Lesson',
    zone: 'classroom',
    npc: 'director',
    lesson: 'y6Yodomi',
    after: 'y6YodomiAfter',
    done: 'y6DirectorClass',
    teaches: ['slow'],
  },
} as const satisfies Record<string, LessonDef>;

export type LessonId = keyof typeof LESSONS;

export const LESSON_IDS = Object.keys(LESSONS) as LessonId[];

/** The lesson whose teacher stands in `zone` under that name, that year and at that step, if any. */
export function lessonOf(
  zone: ZoneKey,
  npc: string,
  year: number,
  step: StepId | null,
): LessonId | null {
  return (
    LESSON_IDS.find((id) => {
      const def: LessonDef = LESSONS[id];
      return (
        def.year === year &&
        def.zone === zone &&
        def.npc === npc &&
        (def.step === undefined || def.step === step)
      );
    }) ?? null
  );
}

/** What the player reads once taught: one line per spell learned. */
export function learnedDialogue(spells: readonly SpellId[]): DialogueDef {
  return {
    speaker: 'lesson.learnedTitle',
    lines: spells.map((spell) => `lesson.learned.${spell}`),
  };
}
