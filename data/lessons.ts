import type { CaptureMethod } from '../src/core/combat/model';
import type { DialogueDef, DialogueId } from './dialogues';
import type { ZoneKey } from './maps/zones';

/**
 * A lesson (GAME_DESIGN.md §3.3, §6): a short scene with a teacher on the map,
 * which teaches spells. Taught once, after the ceremony: the save keeps the
 * spells, and the teacher only talks afterwards.
 */
export interface LessonDef {
  /** The school year it is part of: the year's exam asks for it (docs/story.md). */
  readonly year: number;
  /** Where the teacher stands: a zone, and their name in its `npcs` layer. */
  readonly zone: ZoneKey;
  readonly npc: string;
  /** The lesson itself: it ends on answers, all of them followed by `after`. */
  readonly lesson: DialogueId;
  readonly after: DialogueId;
  /** What the teacher says once the lesson is taught. */
  readonly done: DialogueId;
  /** The spells it teaches, in the battle menu's order. */
  readonly teaches: readonly CaptureMethod[];
}

/**
 * Every lesson, by id. Only the first of year 1 for now (#60, docs/story.md):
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
} as const satisfies Record<string, LessonDef>;

export type LessonId = keyof typeof LESSONS;

export const LESSON_IDS = Object.keys(LESSONS) as LessonId[];

/** The year's lesson whose teacher stands in `zone` under that name, if any. */
export function lessonOf(zone: ZoneKey, npc: string, year: number): LessonId | null {
  return (
    LESSON_IDS.find((id) => {
      const def: LessonDef = LESSONS[id];
      return def.year === year && def.zone === zone && def.npc === npc;
    }) ?? null
  );
}

/** What the player reads once taught: one line per spell learned. */
export function learnedDialogue(spells: readonly CaptureMethod[]): DialogueDef {
  return {
    speaker: 'lesson.learnedTitle',
    lines: spells.map((spell) => `lesson.learned.${spell}`),
  };
}
