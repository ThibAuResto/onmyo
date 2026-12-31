import { lines, type DialogueDef } from './dialogueLines';
import { YEAR_2_DIALOGUES } from './dialogues-year2';
import { YEAR_3_DIALOGUES } from './dialogues-year3';
import { YEAR_4_DIALOGUES } from './dialogues-year4';
import { YEAR_5_DIALOGUES } from './dialogues-year5';
import { YEAR_6_DIALOGUES } from './dialogues-year6';
import { YEAR_7_DIALOGUES } from './dialogues-year7';

export type { DialogueDef };

/**
 * Every dialogue, by id. An NPC in Tiled names one with its `dialogue` property.
 * The ceremony's (docs/ceremony.md) are played by its scene, in their order.
 */
export const DIALOGUES = {
  sensei: {
    speaker: 'npc.sensei.name',
    lines: ['dialogue.sensei.1', 'dialogue.sensei.2', 'dialogue.sensei.3'],
  },
  /** The speech to the new students, before the ceremony (#336): the school, the creatures, the years. */
  directorSpeech: {
    speaker: 'npc.director.name',
    lines: lines('directorSpeech', 12),
    skippable: true,
  },
  director: { speaker: 'npc.director.name', lines: lines('director', 1) },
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
  firstLessonDone: { speaker: 'npc.sensei.name', lines: lines('firstLessonDone', 2) },
  // The exam of year 1 (data/exams.ts): the warning before it, then the examiner's word after it.
  examReady: {
    speaker: 'npc.sensei.name',
    lines: lines('examReady', 2),
    choices: ['exam.accept', 'exam.decline'],
  },
  examDeclined: { speaker: 'npc.sensei.name', lines: lines('examDeclined', 1) },
  examFailed: { speaker: 'npc.sensei.name', lines: lines('examFailed', 1) },
  examKnockedOut: { speaker: 'npc.sensei.name', lines: lines('examKnockedOut', 2) },
  examPassed: { speaker: 'npc.sensei.name', lines: lines('examPassed', 2) },
  /** The end of year 1 (docs/story.md): the party, the veiled moon, the call. */
  yearOneParty: { speaker: 'exam.party', lines: lines('yearOneParty', 2) },
  yearOneCall: { speaker: 'exam.party', lines: lines('yearOneCall', 2) },
  /** The party itself (data/story.ts, #278): everyone has a word, then the moon veils itself. */
  renParty: { speaker: 'npc.rival.name', lines: lines('renParty', 2) },
  yukiParty: { speaker: 'npc.yuki.name', lines: lines('yukiParty', 2) },
  naoParty: { speaker: 'npc.nao.name', lines: lines('naoParty', 2) },
  soraParty: { speaker: 'npc.sora.name', lines: lines('soraParty', 2) },
  umeParty: { speaker: 'npc.ume.name', lines: lines('umeParty', 1) },
  kikuParty: { speaker: 'npc.kiku.name', lines: lines('kikuParty', 1) },
  keeperParty: { speaker: 'npc.keeper.name', lines: lines('keeperParty', 1) },
  caretakerParty: { speaker: 'npc.caretaker.name', lines: lines('caretakerParty', 1) },
  senseiPartySoothed: { speaker: 'npc.sensei.name', lines: lines('senseiPartySoothed', 2) },
  senseiPartyRepelled: { speaker: 'npc.sensei.name', lines: lines('senseiPartyRepelled', 2) },
  renCall: { speaker: 'npc.rival.name', lines: lines('renCall', 1) },
  yukiCall: { speaker: 'npc.yuki.name', lines: lines('yukiCall', 1) },
  naoCall: { speaker: 'npc.nao.name', lines: lines('naoCall', 1) },
  partyHushed: { speaker: 'exam.party', lines: lines('partyHushed', 1) },
  /** The last scene: what the shiki hears behind the door, by how the climax ended. */
  doorCallSoothed: {
    speaker: 'story.place.door',
    lines: [...lines('doorCall', 2), 'dialogue.doorCallSoothed.1', 'dialogue.doorCall.3'],
  },
  doorCallRepelled: {
    speaker: 'story.place.door',
    lines: [...lines('doorCall', 2), 'dialogue.doorCallRepelled.1', 'dialogue.doorCall.3'],
  },
  /** The keeper of the walled garden: then the team's screen opens (#219). */
  keeper: { speaker: 'npc.keeper.name', lines: lines('keeper', 2) },
  /** The arrival at the port, and Ren (docs/rival.md). */
  landed: { speaker: 'story.place.port', lines: lines('landed', 3) },
  renMeets: { speaker: 'npc.rival.name', lines: lines('renMeets', 3) },
  /** Year 1's climax (data/climax.ts, docs/story.md): the lost yokai at the shrine. */
  climaxMeet: {
    speaker: 'climax.place',
    lines: lines('climaxMeet', 3),
    choices: ['climax.accept', 'climax.decline'],
  },
  climaxChoose: {
    speaker: 'climax.place',
    lines: lines('climaxChoose', 2),
    choices: ['climax.release', 'climax.seal'],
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
  /** Both circles, as data/combat/types.ts has them; the board shows them (#149). */
  kiku: { speaker: 'npc.kiku.name', lines: lines('kiku', 5) },
  board: { speaker: 'types.board', lines: lines('board', 1) },
  yuki: { speaker: 'npc.yuki.name', lines: lines('yuki', 2) },
  // Year 1's nights (data/story.ts, docs/story.md): the full moons, the clues, the fragment.
  rivalShrine: { speaker: 'npc.rival.name', lines: lines('rivalShrine', 2) },
  rivalTraces: { speaker: 'npc.rival.name', lines: lines('rivalTraces', 1) },
  rivalEarly: { speaker: 'npc.rival.name', lines: lines('rivalEarly', 2) },
  rivalGate: { speaker: 'npc.rival.name', lines: lines('rivalGate', 2) },
  gathering: { speaker: 'npc.rival.name', lines: lines('gathering', 3) },
  rivalNightDeclined: { speaker: 'npc.rival.name', lines: lines('rivalNightDeclined', 1) },
  rivalNightWon: { speaker: 'npc.rival.name', lines: lines('rivalNightWon', 2) },
  rivalNightLost: { speaker: 'npc.rival.name', lines: lines('rivalNightLost', 2) },
  yukiGate: { speaker: 'npc.yuki.name', lines: lines('yukiGate', 2) },
  yukiAfter: { speaker: 'npc.yuki.name', lines: lines('yukiAfter', 2) },
  renAfterSoothed: { speaker: 'npc.rival.name', lines: lines('renAfterSoothed', 3) },
  renAfterRepelled: { speaker: 'npc.rival.name', lines: lines('renAfterRepelled', 3) },
  umeNight: { speaker: 'npc.ume.name', lines: lines('umeNight', 2) },
  keeperNight: { speaker: 'npc.keeper.name', lines: lines('keeperNight', 2) },
  yukiBetween: { speaker: 'npc.yuki.name', lines: lines('yukiBetween', 2) },
  senseiNight: { speaker: 'npc.sensei.name', lines: lines('senseiNight', 2) },
  naoWakes: { speaker: 'npc.nao.name', lines: lines('naoWakes', 3) },
  naoNight: { speaker: 'npc.nao.name', lines: lines('naoNight', 1) },
  naoBetween: { speaker: 'npc.nao.name', lines: lines('naoBetween', 2) },
  naoWakesAgain: { speaker: 'npc.nao.name', lines: lines('naoWakesAgain', 2) },
  naoSecondNight: { speaker: 'npc.nao.name', lines: lines('naoSecondNight', 1) },
  naoAfter: { speaker: 'npc.nao.name', lines: lines('naoAfter', 1) },
  caretakerNight: { speaker: 'npc.caretaker.name', lines: lines('caretakerNight', 2) },
  soraNight: { speaker: 'npc.sora.name', lines: lines('soraNight', 2) },
  soraAfter: { speaker: 'npc.sora.name', lines: lines('soraAfter', 1) },
  bed: { speaker: 'story.place.bed', lines: lines('bed', 1) },
  bedFirstMoon: { speaker: 'story.place.bed', lines: lines('bedFirstMoon', 1) },
  bedSecondMoon: { speaker: 'story.place.bed', lines: lines('bedSecondMoon', 1) },
  door: { speaker: 'story.place.door', lines: lines('door', 1) },
  doorNight: { speaker: 'story.place.door', lines: lines('doorNight', 2) },
  clueOfuda: { speaker: 'story.place.woods', lines: lines('clueOfuda', 2) },
  clueTracks: { speaker: 'story.place.woods', lines: lines('clueTracks', 2) },
  clueStones: { speaker: 'story.place.woods', lines: lines('clueStones', 2) },
  cluesDone: { speaker: 'story.place.woods', lines: lines('cluesDone', 2) },
  fragment: { speaker: 'story.place.shrine', lines: lines('fragment', 4) },
  /** Ren wants to settle it alone: the year's duel (docs/rival.md). */
  rivalNight: {
    speaker: 'npc.rival.name',
    lines: lines('rivalNight', 2),
    choices: ['duel.accept', 'duel.decline'],
  },
  ...YEAR_2_DIALOGUES,
  ...YEAR_3_DIALOGUES,
  ...YEAR_4_DIALOGUES,
  ...YEAR_5_DIALOGUES,
  ...YEAR_6_DIALOGUES,
  ...YEAR_7_DIALOGUES,
} as const satisfies Record<string, DialogueDef>;

export type DialogueId = keyof typeof DIALOGUES;

export function isDialogueId(value: string): value is DialogueId {
  return Object.hasOwn(DIALOGUES, value);
}
