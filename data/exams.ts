import { RIVAL, type SheetKey } from './characters';
import type { Direction } from '../src/core/movement/Walker';
import { CLIMAX_IDS, CLIMAXES, climaxesOf, type ClimaxId } from './climax';
import { SPECIES, type SpeciesId } from './combat/creatures';
import type { DialogueDef, DialogueId } from './dialogues';
import { LESSON_IDS, LESSONS, type LessonId } from './lessons';
import type { ZoneKey } from './maps/zones';
import { wildOfRank, type ExamGap, type ExamRequired } from '../src/core/story/exam';

/**
 * A year's exam (docs/story.md, #118): the capture teacher sets a creature
 * loose, the player tames or binds it. Passed, the year ends: the party, the
 * call, the time skip, then the next year. Texts are provisional.
 */
export interface ExamDef {
  /** The year it closes. */
  readonly year: number;
  /** Where the examiner stands: a zone, and their name in its `npcs` layer. */
  readonly zone: ZoneKey;
  readonly npc: string;
  /** Text key of the examiner's name, as the fight says it. */
  readonly examiner: string;
  /** The creature set loose: of the year's rank, so the school allows its capture. */
  readonly creature: SpeciesId;
  /** Not ready yet: what the examiner says before the list of what is missing. */
  readonly notReady: string;
  /** Ready: the warning, then the answers; `accept` among them starts the exam. */
  readonly ready: DialogueId;
  readonly accept: number;
  /** What the examiner says: on « not now », after a fail, after a pass, once passed. */
  readonly declined: DialogueId;
  readonly failed: DialogueId;
  readonly passed: DialogueId;
  readonly done: DialogueId;
  /** The year's end, at night on the examiner's map: the party and the call. */
  readonly party: DialogueId;
  /** Then the lanterns falter, and the shiki hears something. */
  readonly call: DialogueId;
  /** Who comes to the party: at a point of the zone's `story` layer. */
  readonly guests: readonly {
    readonly point: string;
    /** Their name in the zone's `npcs` layer, if they stand there by day. */
    readonly npc?: string;
    readonly sheet: SheetKey;
    readonly facing: Direction;
    readonly tint?: number;
  }[];
  /** The hour the party is shown at, whatever the clock says: outdoors only (the tests check it). */
  readonly partyHour: number;
  /** Text keys shown one after the other on black: the end of the year, the time going by. */
  readonly interlude: readonly string[];
  /** Where the next year starts: provisional until it exists. */
  readonly arrival: { readonly zone: ZoneKey; readonly spawn: string };
}

/** Every exam, by id. Only year 1's for now. */
export const EXAMS = {
  year1: {
    year: 1,
    zone: 'outdoor',
    npc: 'sensei',
    examiner: 'npc.sensei.name',
    // Hayute: the quicker of the two, a fair test of the gestures.
    creature: 'hayute',
    notReady: 'exam.notReady',
    ready: 'examReady',
    accept: 0,
    declined: 'examDeclined',
    failed: 'examFailed',
    passed: 'examPassed',
    done: 'examDone',
    party: 'yearOneParty',
    call: 'yearOneCall',
    guests: [
      { point: 'party-rival', npc: 'rival', sheet: RIVAL.sheet, facing: 'down', tint: RIVAL.tint },
      { point: 'party-yuki', sheet: 'princess', facing: 'down' },
      { point: 'party-nao', sheet: 'villager4', facing: 'right' },
      { point: 'party-sora', sheet: 'villager3', facing: 'left' },
      { point: 'party-ume', sheet: 'woman', facing: 'right' },
      { point: 'party-kiku', sheet: 'sorcerer', facing: 'left' },
    ],
    partyHour: 21.5,
    interlude: ['exam.interlude.year1.end', 'exam.interlude.year1.passing'],
    // A closed room until year 2 exists: year 1 can ship on its own.
    arrival: { zone: 'summer', spawn: 'arrival' },
  },
} as const satisfies Record<string, ExamDef>;

export type ExamId = keyof typeof EXAMS;

export const EXAM_IDS = Object.keys(EXAMS) as ExamId[];

export function isExamId(value: string): value is ExamId {
  return Object.hasOwn(EXAMS, value);
}

/** The exam whose examiner stands in `zone` under that name, if any. */
export function examOf(zone: ZoneKey, npc: string): ExamId | null {
  return EXAM_IDS.find((id) => EXAMS[id].zone === zone && EXAMS[id].npc === npc) ?? null;
}

/**
 * Wild species no exam asks to catch: the climaxes' creatures, met to soothe
 * or push back, not to capture. Kuromoya, the lost yokai of year 1 (docs/story.md).
 */
const STORY_ONLY: ReadonlySet<SpeciesId> = new Set(CLIMAX_IDS.map((id) => CLIMAXES[id].species));

/**
 * What a year's exam asks for: every lesson of that year, every wild species
 * of its rank, and its climax.
 */
export function examRequired(year: number): ExamRequired<LessonId, SpeciesId, ClimaxId> {
  return {
    lessons: LESSON_IDS.filter((id) => LESSONS[id].year === year),
    species: wildOfRank(SPECIES, year).filter((id) => !STORY_ONLY.has(id)),
    climaxes: climaxesOf(year),
  };
}

/** Text key of the line saying what is missing. */
export function gapKey(gap: ExamGap<LessonId, SpeciesId, ClimaxId>): string {
  switch (gap.kind) {
    case 'lesson':
      return `exam.missing.lesson.${gap.lesson}`;
    case 'species':
      return `exam.missing.species.${gap.species}`;
    case 'climax':
      return `exam.missing.climax.${gap.climax}`;
  }
}

/** What the examiner says when the player is not ready: one line per thing missing. */
export function notReadyDialogue(
  exam: ExamId,
  gaps: readonly ExamGap<LessonId, SpeciesId, ClimaxId>[],
): DialogueDef {
  const def = EXAMS[exam];
  return { speaker: def.examiner, lines: [def.notReady, ...gaps.map(gapKey)] };
}
