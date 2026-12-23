/** A conversation: who speaks, and the text key of each line, in order. */
export interface DialogueDef {
  /** Text key of the speaker's name. */
  readonly speaker: string;
  readonly lines: readonly string[];
  /**
   * Text keys of the answers offered once the last line is read, in the order
   * shown. The dialogue then ends on the one picked; without them, on the last line.
   */
  readonly choices?: readonly string[];
}

/** A dialogue line of the ceremony, under `dialogue.<id>.<n>` in the texts. */
const lines = (id: string, count: number): string[] =>
  Array.from({ length: count }, (_, i) => `dialogue.${id}.${i + 1}`);

/**
 * Every dialogue, by id. An NPC in Tiled names one with its `dialogue` property.
 * The ceremony's (docs/ceremony.md) are played by its scene, in their order.
 */
export const DIALOGUES = {
  sensei: {
    speaker: 'npc.sensei.name',
    lines: ['dialogue.sensei.1', 'dialogue.sensei.2', 'dialogue.sensei.3'],
  },
  priestWelcome: { speaker: 'npc.priest.name', lines: lines('priestWelcome', 2) },
  priest: { speaker: 'npc.priest.name', lines: lines('priest', 1) },
  /** The rest of the year, once the ceremony is over (#191). */
  priestLater: { speaker: 'npc.priest.name', lines: lines('priestLater', 1) },
  priestAdvice: { speaker: 'npc.priest.name', lines: lines('priestAdvice', 2) },
  // The three acts: each answer gives a point to a house (data/ceremony.ts), in this order.
  actLanterns: {
    speaker: 'ceremony.place',
    lines: lines('actLanterns', 2),
    choices: [
      'ceremony.answer.lanterns.ardemont',
      'ceremony.answer.lanterns.sagemer',
      'ceremony.answer.lanterns.sylvegarde',
    ],
  },
  actLanternsAfter: { speaker: 'ceremony.place', lines: lines('actLanternsAfter', 1) },
  actSpirit: {
    speaker: 'ceremony.place',
    lines: lines('actSpirit', 2),
    choices: [
      'ceremony.answer.spirit.sagemer',
      'ceremony.answer.spirit.sylvegarde',
      'ceremony.answer.spirit.ardemont',
    ],
  },
  actSpiritAfter: { speaker: 'ceremony.place', lines: lines('actSpiritAfter', 1) },
  actStudent: {
    speaker: 'ceremony.place',
    lines: lines('actStudent', 2),
    choices: [
      'ceremony.answer.student.sylvegarde',
      'ceremony.answer.student.ardemont',
      'ceremony.answer.student.sagemer',
    ],
  },
  actStudentAfter: { speaker: 'ceremony.place', lines: lines('actStudentAfter', 1) },
  /** Talked to before their act: they only show how they are. */
  spirit: { speaker: 'ceremony.place', lines: lines('spirit', 1) },
  student: { speaker: 'ceremony.place', lines: lines('student', 1) },
  /** A guardian before the paper is read: it watches, and says nothing. */
  guardianSilent: { speaker: 'ceremony.place', lines: lines('guardianSilent', 1) },
  joinArdemont: {
    speaker: 'npc.guardian.ardemont',
    lines: lines('joinArdemont', 1),
    choices: ['ceremony.join.ardemont', 'ceremony.notYet'],
  },
  joinSagemer: {
    speaker: 'npc.guardian.sagemer',
    lines: lines('joinSagemer', 1),
    choices: ['ceremony.join.sagemer', 'ceremony.notYet'],
  },
  joinSylvegarde: {
    speaker: 'npc.guardian.sylvegarde',
    lines: lines('joinSylvegarde', 1),
    choices: ['ceremony.join.sylvegarde', 'ceremony.notYet'],
  },
  handoverArdemont: { speaker: 'npc.guardian.ardemont', lines: lines('handoverArdemont', 1) },
  handoverSagemer: { speaker: 'npc.guardian.sagemer', lines: lines('handoverSagemer', 1) },
  handoverSylvegarde: {
    speaker: 'npc.guardian.sylvegarde',
    lines: lines('handoverSylvegarde', 1),
  },
  // The rival's duel of year 1 (data/duels.ts): his challenge, then his word after it.
  rivalChallenge: {
    speaker: 'npc.rival.name',
    lines: lines('rivalChallenge', 2),
    choices: ['duel.accept', 'duel.decline'],
  },
  rivalDeclined: { speaker: 'npc.rival.name', lines: lines('rivalDeclined', 1) },
  rivalWon: { speaker: 'npc.rival.name', lines: lines('rivalWon', 2) },
  rivalLost: { speaker: 'npc.rival.name', lines: lines('rivalLost', 1) },
  rivalDone: { speaker: 'npc.rival.name', lines: lines('rivalDone', 1) },
  // The first lesson (data/lessons.ts): whatever the answer, the teacher goes on the same way.
  firstLesson: {
    speaker: 'npc.sensei.name',
    // Hoshi's welcome comes first: after the ceremony, he only speaks through the lesson.
    lines: ['dialogue.sensei.1', 'dialogue.sensei.2', ...lines('firstLesson', 5)],
    choices: ['lesson.answer.understood', 'lesson.answer.unwilling'],
  },
  firstLessonAfter: { speaker: 'npc.sensei.name', lines: lines('firstLessonAfter', 2) },
  firstLessonDone: { speaker: 'npc.sensei.name', lines: lines('firstLessonDone', 1) },
  // The exam of year 1 (data/exams.ts): the warning before it, then the examiner's word after it.
  examReady: {
    speaker: 'npc.sensei.name',
    lines: lines('examReady', 2),
    choices: ['exam.accept', 'exam.decline'],
  },
  examDeclined: { speaker: 'npc.sensei.name', lines: lines('examDeclined', 1) },
  examFailed: { speaker: 'npc.sensei.name', lines: lines('examFailed', 1) },
  examPassed: { speaker: 'npc.sensei.name', lines: lines('examPassed', 2) },
  examDone: { speaker: 'npc.sensei.name', lines: lines('examDone', 1) },
  /** The end of year 1 (docs/story.md): the party, the veiled moon, the call. */
  yearOneParty: { speaker: 'exam.party', lines: lines('yearOneParty', 4) },
  /** Year 1's climax (data/climax.ts, docs/story.md): the lost yokai at the shrine. */
  climaxMeet: {
    speaker: 'climax.place',
    lines: lines('climaxMeet', 3),
    choices: ['climax.accept', 'climax.decline'],
  },
  climaxDeclined: { speaker: 'climax.place', lines: lines('climaxDeclined', 1) },
  climaxLost: { speaker: 'climax.place', lines: lines('climaxLost', 1) },
  climaxSoothed: { speaker: 'climax.place', lines: lines('climaxSoothed', 2) },
  climaxRepelled: { speaker: 'climax.place', lines: lines('climaxRepelled', 2) },
  // The academy's rooms (#112): everyday talk, provisional texts.
  dormitory: { speaker: 'npc.caretaker.name', lines: lines('dormitory', 2) },
  nao: { speaker: 'npc.nao.name', lines: lines('nao', 2) },
  ume: { speaker: 'npc.ume.name', lines: lines('ume', 2) },
  /** The sealed door, as rumours tell it (docs/story.md, year 1). */
  sora: { speaker: 'npc.sora.name', lines: lines('sora', 2) },
  /** The nature circle, as data/combat/types.ts has it. */
  kiku: { speaker: 'npc.kiku.name', lines: lines('kiku', 3) },
  yuki: { speaker: 'npc.yuki.name', lines: lines('yuki', 2) },
  /** The provisional start of year 2: the school is closed for the summer. */
  summerBreak: { speaker: 'npc.caretaker.name', lines: lines('summerBreak', 2) },
} as const satisfies Record<string, DialogueDef>;

export type DialogueId = keyof typeof DIALOGUES;

export function isDialogueId(value: string): value is DialogueId {
  return Object.hasOwn(DIALOGUES, value);
}
