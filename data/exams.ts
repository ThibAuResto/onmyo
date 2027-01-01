import { HOUSE_IDS } from './houses';
import { CLIMAX_IDS, climaxesOf, climaxSpecies, type ClimaxId } from './climax';
import { SPECIES, type SpeciesId } from './combat/creatures';
import type { DialogueDef, DialogueId } from './dialogues';
import type { DuelId } from './duels';
import { LESSON_IDS, LESSONS, type LessonId } from './lessons';
import type { ZoneKey } from './maps/zones';
import type { BeatId, SKIPS, StepId } from './story';
import type { BattleSpell, CaptureMethod, StoryRules } from '../src/core/combat/model';
import { wildOfRank, type ExamGap, type ExamRequired } from '../src/core/story/exam';

/** How a year ends, and where the next one begins. */
export interface YearEnd {
  /** The year it closes. */
  readonly year: number;
  /** Text keys shown on black once the year is over: before its recap, then after it. */
  readonly interlude: { readonly before: readonly string[]; readonly after: readonly string[] };
  /** Where the next year starts. */
  readonly arrival: { readonly zone: ZoneKey; readonly spawn: string };
  /** The clock's hour then. */
  readonly arrivalHour: number;
}

/**
 * A year's exam (docs/story.md, #118): the capture teacher sets a creature
 * loose, the player tames or binds it. Passed, the year's last evening begins
 * (PARTY in data/story.ts), then the time skip leads to the next year. Texts are provisional.
 */
export interface ExamDef extends YearEnd {
  /** Where the examiner stands: a zone, and their name in its `npcs` layer. */
  readonly zone: ZoneKey;
  readonly npc: string;
  /** Taken at that step only: someone else examines first (data/year2.ts). */
  readonly step?: StepId;
  /** Text key of the examiner's name, as the fight says it. */
  readonly examiner: string;
  /** What may be set loose, of the year's rank, so the school allows its capture: one, or the player's choice. */
  readonly creatures: readonly SpeciesId[];
  /** The examiner fights the player's team instead, and nothing is set loose. */
  readonly duel?: DuelId;
  /** It is cared for, not captured. */
  readonly care?: ExamCare;
  /** Not ready yet: what the examiner says before the list of what is missing. */
  readonly notReady: string;
  /** Ready: the warning, then two answers, to start or to put it off. */
  readonly ready: DialogueId;
  /** Several creatures: which one, an answer each, in their order. */
  readonly pick?: DialogueId;
  /** What the examiner says: on « not now », after a fail, after a pass. */
  readonly declined: DialogueId;
  readonly failed: DialogueId;
  /** Failed by striking too hard: the creature is down, nothing left to capture. */
  readonly knockedOut?: DialogueId;
  readonly passed: DialogueId;
  /** Kept once passed, then the time that goes by (data/story.ts). */
  readonly beat: BeatId;
  /** Kept too: how its creature was taken, which someone may remember. */
  readonly ways?: Readonly<Record<CaptureMethod, BeatId>>;
  readonly skip: keyof typeof SKIPS;
}

/** How the creature of the first exam was taken; null for a save that never kept it. */
export function firstExamWay(lived: (beat: BeatId) => boolean): CaptureMethod | null {
  const { ways } = EXAMS.year1;
  return lived(ways.tame) ? 'tame' : lived(ways.bind) ? 'bind' : null;
}

/** On black once a year is over: what it taught, the time that goes by, then where things stand as the next one starts. */
const turnOf = (
  year: 'year1' | 'year2' | 'year3' | 'year4' | 'year5' | 'year6',
): readonly string[] =>
  ['learned1', 'learned2', 'learned3', 'passing', 'opening'].map(
    (page) => `exam.interlude.${year}.${page}`,
  );

/**
 * An exam that is no capture (#423): the creature is afraid, and only care ends it.
 * Striking it is refused, and costs no turn.
 */
export interface ExamCare {
  /** What may be cast, and nothing else. */
  readonly spells: readonly BattleSpell[];
  /** The spell that calms it, and the one it waits for first, if any. */
  readonly calms: 'heal' | 'tame';
  readonly first?: 'shield';
  /** How the calm grows: `bind` holds nothing here. */
  readonly rules: StoryRules;
  /** Hurt: the share of its HP it starts with, given back as it calms down. */
  readonly hurtTo?: number;
  /** Text keys: what it does as it comes, on a strike, as the calm grows, once it is calm, and if `first` is skipped. */
  readonly comes: string;
  readonly struck: string;
  readonly calmer: string;
  readonly calm: string;
  readonly notYet?: string;
}

const NO_BIND = { maxHpShare: 0, gestureHpShare: 0 };

/** Every exam, by id, a year each. */
export const EXAMS = {
  year1: {
    year: 1,
    zone: 'outdoor',
    npc: 'sensei',
    examiner: 'npc.sensei.name',
    // Hayute: the quicker of the two, a fair test of the gestures.
    creatures: ['hayute'],
    notReady: 'exam.notReady',
    ready: 'examReady',
    declined: 'examDeclined',
    failed: 'examFailed',
    knockedOut: 'examKnockedOut',
    passed: 'examPassed',
    beat: 'examPassed',
    ways: { tame: 'examTamed', bind: 'examBound' },
    skip: 'afterExam',
    interlude: { before: ['exam.interlude.year1.end'], after: turnOf('year1') },
    // Off the same boat, a year older (docs/year-2.md).
    arrival: { zone: 'port', spawn: 'pier' },
    // The evening of the ceremony, for the new ones.
    arrivalHour: 17,
  },
  // Kiku has one found first (data/year2.ts), hurt; Sensei Hoshi has it healed.
  year2: {
    year: 2,
    zone: 'outdoor',
    npc: 'sensei',
    step: 'y2Trial',
    examiner: 'npc.sensei.name',
    // Tsuzumo: the drum who loves to hide.
    creatures: ['tsuzumo'],
    // Two casts if the gestures land, three if not.
    care: {
      spells: ['heal'],
      calms: 'heal',
      rules: {
        tame: { goal: 100, gain: 40, healthyGain: 40, healthyShare: 0.5, gestureFactor: 1.5 },
        bind: NO_BIND,
      },
      hurtTo: 0.3,
      comes: 'battle.exam.hurt',
      struck: 'battle.exam.noStrikeHurt',
      calmer: 'battle.exam.mends',
      calm: 'battle.exam.healed',
    },
    notReady: 'exam.notReady',
    ready: 'y2ExamReady',
    declined: 'y2ExamDeclined',
    failed: 'y2ExamFailed',
    passed: 'y2ExamPassed',
    beat: 'y2ExamPassed',
    skip: 'y2Exam',
    interlude: { before: ['exam.interlude.year2.end'], after: turnOf('year2') },
    arrival: { zone: 'port', spawn: 'pier' },
    // A grey morning, in the mist (docs/year-3.md).
    arrivalHour: 9,
  },
  // The priest has Mio led through the mist first (data/lead.ts); Sensei Hoshi fights the player's team.
  year3: {
    year: 3,
    zone: 'outdoor',
    npc: 'sensei',
    step: 'y3Trial',
    examiner: 'npc.sensei.name',
    creatures: [],
    duel: 'senseiYear3',
    notReady: 'exam.notReady',
    ready: 'y3ExamReady',
    declined: 'y3ExamDeclined',
    failed: 'y3ExamFailed',
    passed: 'y3ExamPassed',
    beat: 'y3ExamPassed',
    skip: 'y3Exam',
    interlude: { before: ['exam.interlude.year3.end'], after: turnOf('year3') },
    arrival: { zone: 'port', spawn: 'pier' },
    // A winter afternoon, already low (docs/year-4.md).
    arrivalHour: 15,
  },
  // Kiku has Mio and two children brought in under Kabai first (data/year4.ts); Sensei Hoshi has one calmed down before the little ones.
  year4: {
    year: 4,
    zone: 'outdoor',
    npc: 'sensei',
    step: 'y4Trial',
    examiner: 'npc.sensei.name',
    // For the first time, the player says which.
    creatures: ['taruhi', 'obiko', 'yudaki'],
    // Kabai, then two casts if the gestures land, three if not.
    care: {
      spells: ['tame', 'heal', 'shield'],
      calms: 'tame',
      first: 'shield',
      rules: {
        tame: { goal: 150, gain: 50, healthyGain: 50, healthyShare: 0.5, gestureFactor: 1.5 },
        bind: NO_BIND,
      },
      comes: 'battle.exam.panics',
      struck: 'battle.exam.noStrikeAfraid',
      calmer: 'capture.calm',
      calm: 'battle.exam.calmed',
      notYet: 'battle.exam.childrenFirst',
    },
    notReady: 'exam.notReady',
    ready: 'y4ExamReady',
    pick: 'y4ExamPick',
    declined: 'y4ExamDeclined',
    failed: 'y4ExamFailed',
    passed: 'y4ExamPassed',
    beat: 'y4ExamPassed',
    skip: 'y4Exam',
    interlude: { before: ['exam.interlude.year4.end'], after: turnOf('year4') },
    arrival: { zone: 'port', spawn: 'pier' },
    // A spring morning, the snow gone.
    arrivalHour: 9,
  },
} as const satisfies Record<string, ExamDef>;

export type ExamId = keyof typeof EXAMS;

export const EXAM_IDS = Object.keys(EXAMS) as ExamId[];

/** Every year that ends: year 5's exam has no fight, its two halves are scenes (data/year5.ts). */
export const YEAR_ENDS = {
  ...EXAMS,
  year5: {
    year: 5,
    interlude: { before: ['exam.interlude.year5.end'], after: turnOf('year5') },
    // The boat does not reach the pier any more.
    arrival: { zone: 'port', spawn: 'aground' },
    arrivalHour: 9,
  },
  year6: {
    year: 6,
    interlude: { before: ['exam.interlude.year6.end'], after: turnOf('year6') },
    // The school is no longer theirs.
    arrival: { zone: 'village', spawn: 'square' },
    arrivalHour: 9,
  },
} as const satisfies Record<string, YearEnd>;
export type YearEndId = keyof typeof YEAR_ENDS;

/**
 * The year's exam whose examiner stands in `zone` under that name, if any: one
 * tied to the story's `step`, or without it one taken at any time.
 */
export function examOf(zone: ZoneKey, npc: string, year: number, step?: StepId): ExamId | null {
  return (
    EXAM_IDS.find((id) => {
      const def: ExamDef = EXAMS[id];
      return def.year === year && def.zone === zone && def.npc === npc && def.step === step;
    }) ?? null
  );
}

/**
 * Wild species no exam asks to catch: the climaxes' creatures, met to soothe
 * or push back, not to capture. Kuromoya, the lost yokai of year 1 (docs/story.md).
 */
const STORY_ONLY: ReadonlySet<SpeciesId> = new Set(
  CLIMAX_IDS.flatMap((id) => HOUSE_IDS.map((house) => climaxSpecies(id, house))),
);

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

/** What the examiner says when the player is not ready: one line per thing missing, with where to capture it. */
export function notReadyDialogue(
  exam: ExamId,
  gaps: readonly ExamGap<LessonId, SpeciesId, ClimaxId>[],
  placeOf: (species: SpeciesId) => string | null,
): DialogueDef {
  const def = EXAMS[exam];
  const words = gaps.flatMap((gap) => {
    const place = gap.kind === 'species' ? placeOf(gap.species) : null;
    return gap.kind === 'species' && place !== null ? [[gap.species, place] as const] : [];
  });
  return {
    words: Object.fromEntries(words),
    speaker: def.examiner,
    lines: [def.notReady, ...gaps.map(gapKey)],
  };
}
