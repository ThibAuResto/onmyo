/**
 * Year 2 of the story (docs/year-2.md), on the engine of data/story.ts. Texts are
 * provisional.
 */
import type {
  AbsentDef,
  CastDef,
  CompanionDef,
  DecorDef,
  EveningDef,
  Exchange,
  GardenMood,
  HeldWayDef,
  LineDef,
  SceneDef,
  Sought,
  SpotDef,
  StepId,
  StoryDuel,
  StoryState,
  TimeSkip,
  YearDef,
} from './story';
import { CEREMONY } from './ceremony';
import { GARDEN } from './garden';
import { HOUSE_IDS } from './houses';
import { COAST_SHUT, VALLEY_SHUT } from './year1';
import type { StepDef } from '../src/core/story/steps';

/** Moments no other part of the save tells. */
export const YEAR_2_BEATS = [
  /** Off the boat with Mio, who asked her three questions. */
  'y2MetMio',
  /** Ren put off the duel he had promised. */
  'y2RenQuay',
  /** Mio went up with the new students. */
  'y2MioGuided',
  'y2Back',
  'y2SeenNao',
  'y2SeenYuki',
  'y2SeenTomo',
  /** Mio came into the dormitory: the player's house. */
  'y2MioJoined',
  /** Slept the first night. */
  'y2Settled',
  /** Arawa showed the prints of the garden, all turned to the hills. */
  'y2Traces',
  /** What the player advised Mio for her first creature: Nagomi, or Fuin. */
  'y2MioTame',
  'y2MioBind',
  /** A week of autumn gone by: the harvest moon rises. */
  'y2Moonrise',
  'y2FeastUme',
  'y2FeastNao',
  'y2FeastMio',
  /** The creatures of the garden are gone, most of them stopped on the road. */
  'y2Departed',
  /** Tomo counted the player's three times. */
  'y2Counted',
  /** The night after: Mio waits at the gate, the prints go to the fields. */
  'y2NightFell',
  'y2Promise',
  'y2Prints',
  /** Ren dueled, and told why. */
  'y2RenFaced',
  /** The nights with Ren: what each place showed, and what was said of it. */
  'y2NightAgreed',
  'y2ClueGate',
  'y2ClueFields',
  'y2CluePath',
  'y2SaidThief',
  'y2SaidBeast',
  'y2SaidAlone',
  'y2TomoCleared',
  'y2SoraCleared',
  'y2Echo',
  'y2Summed',
  'y2Reported',
  /** The next full moon: the gate opens again, and one follows them. */
  'y2FullMoon',
  'y2GateAgain',
  'y2StepsHeard',
  'y2Stumbled',
  'y2TrunkGone',
  'y2Arrived',
  'y2WolfRose',
  /** The night at the old hearth is over, however the wolf went. */
  'y2Settling',
  /** What Arawa drew out of the engraved stone: six round the fire. */
  'y2StoneRead',
  'y2Dawn',
  /** The morning: they are back, and the council calls it a whim of autumn. */
  'y2FileBack',
  'y2MioAgain',
  'y2RenAgain',
  'y2YukiThree',
  /** The exam: Kiku comes for the player, her creature found, then captured for Sensei Hoshi. */
  'y2KikuCame',
  'y2ExamBegun',
  'y2ExamFound',
  'y2ExamPassed',
  /** The first snow: Ren goes to greet his guardian, and asks. */
  'y2FirstSnow',
  'y2ThreeRounds',
  /** On the way back: a bank of mist on the woods, and the shiki that goes no further. */
  'y2MistSeen',
  'y2ShikiStops',
] as const;

const FEAST = ['y2FeastUme', 'y2FeastNao', 'y2FeastMio'] as const;
/** The three places, in the order the file went through them (#340). */
const PLACES = ['y2ClueGate', 'y2ClueFields', 'y2CluePath'] as const;
/** Whoever wants a word, the morning after the wolf. */
const AGAIN = ['y2MioAgain', 'y2RenAgain', 'y2YukiThree'] as const;
const FRIENDS = ['y2SeenNao', 'y2SeenYuki', 'y2SeenTomo'] as const;

export const YEAR_2 = [
  { id: 'y2Quay', done: (s) => s.has('y2MetMio') },
  { id: 'y2Escort', done: (s) => s.has('y2MioGuided') },
  { id: 'y2Reunion', done: (s) => FRIENDS.every((beat) => s.has(beat)) },
  { id: 'y2FirstNight', done: (s) => s.has('y2Settled') },
  { id: 'y2Lesson', done: (s) => s.knows('reveal') },
  { id: 'y2Reveal', done: (s) => s.has('y2Traces') },
  { id: 'y2Catch', done: (s) => s.caught.some((species) => s.wanted.includes(species)) },
  { id: 'y2Advice', done: (s) => s.has('y2MioTame') || s.has('y2MioBind') },
  { id: 'y2Eve', done: (s) => s.has('y2Moonrise') },
  { id: 'y2Feast', done: (s) => FEAST.every((beat) => s.has(beat)) },
  { id: 'y2Departure', done: (s) => s.has('y2Departed') },
  { id: 'y2Morning', done: (s) => s.has('y2Counted') },
  { id: 'y2Dusk', done: (s) => s.has('y2NightFell') },
  { id: 'y2Vigil', done: (s) => s.has('y2Prints') },
  { id: 'y2Track', done: (s) => s.has('y2RenFaced') },
  { id: 'y2Pact', done: (s) => s.has('y2NightAgreed') },
  { id: 'y2Inquiry', done: (s) => PLACES.every((beat) => s.has(beat)) },
  { id: 'y2Report', done: (s) => s.has('y2Reported') },
  { id: 'y2Moon', done: (s) => s.has('y2FullMoon') },
  { id: 'y2March', done: (s) => s.has('y2WolfRose') },
  { id: 'y2Wolf', done: (s) => s.climaxOver },
  { id: 'y2Stone', done: (s) => s.has('y2StoneRead') },
  { id: 'y2Watch', done: (s) => s.has('y2Dawn') },
  { id: 'y2Return', done: (s) => AGAIN.every((beat) => s.has(beat)) },
  { id: 'y2Species', done: (s) => s.wanted.every((species) => s.caught.includes(species)) },
  { id: 'y2Exam', done: (s) => s.has('y2ExamBegun') },
  { id: 'y2Seek', done: (s) => s.has('y2ExamFound') },
  { id: 'y2Trial', done: (s) => s.has('y2ExamPassed') },
  { id: 'y2Snow', done: (s) => s.has('y2FirstSnow') },
  { id: 'y2Guardian', done: (s) => s.has('y2ThreeRounds') },
  /** The last scene, at the edge of the woods: it ends the year. */
  { id: 'y2Mist', done: () => false },
] as const satisfies readonly StepDef<string, StoryState>[];

/** Every step of the year: what stays so until the next one. */
const ALL: readonly StepId[] = YEAR_2.map((step) => step.id);

/** Kiku's lesson, in the walled garden. */
const LESSON = ['y2Lesson', 'y2Reveal'] as const satisfies readonly StepId[];

/** The rice fields: the first creature of rank 2, then Mio's own. */
const FIELDS = ['y2Catch', 'y2Advice'] as const satisfies readonly StepId[];

/** The feast of the harvest moon, in the courtyard. */
const MOON = ['y2Feast', 'y2Departure'] as const satisfies readonly StepId[];
/** The nights by hand-lantern: the prints, then Ren. */
const VIGIL = ['y2Vigil', 'y2Track'] as const satisfies readonly StepId[];
/** Those with Ren. */
const INQUIRY = ['y2Inquiry', 'y2Report'] as const satisfies readonly StepId[];
/** Once the wolf has made room, or gone. */
const HEARTHSIDE = ['y2Stone', 'y2Watch'] as const satisfies readonly StepId[];
/** The night at the old hearth: up the path behind them, the wolf, then until dawn. */
const MARCHING = ['y2March', 'y2Wolf', ...HEARTHSIDE] as const satisfies readonly StepId[];
/** They are back, and the garden is open. */
const EXAM = ['y2Exam', 'y2Seek', 'y2Trial'] as const satisfies readonly StepId[];
/** It snows, then stops while they are up at the shrine (docs/year-2.md, step 12). */
const SNOWING = ['y2Snow', 'y2Guardian'] as const satisfies readonly StepId[];
const SNOW = [...SNOWING, 'y2Mist'] as const satisfies readonly StepId[];
/** From the morning after the wolf until the snow. */
const HOME = ['y2Return', 'y2Species', ...EXAM] as const satisfies readonly StepId[];
const BACK = [...HOME, ...SNOW] as const satisfies readonly StepId[];
/** Every night out with Ren. */
const WITH_REN = [...INQUIRY, ...MARCHING] as const;
const NIGHTS = [...VIGIL, ...WITH_REN] as const;
/** The garden shut and guarded, once they are gone: the days, then the nights too. */
const AFTER = ['y2Morning', 'y2Dusk', 'y2Pact', 'y2Moon'] as const satisfies readonly StepId[];
const SHUT = [...AFTER, ...VIGIL, ...INQUIRY] as const;

/** Steps that remind the player of Arawa's key, low on the screen. */
const REVEAL_HINTS: readonly StepId[] = ['y2Reveal', 'y2Vigil', 'y2Inquiry', 'y2Stone', 'y2Seek'];

const SOUGHT: Readonly<Partial<Record<StepId, Sought>>> = {
  y2Reunion: { beats: FRIENDS },
  y2Feast: { beats: FEAST },
  y2Inquiry: { beats: PLACES, inOrder: true },
  y2Return: { beats: AGAIN },
};

/** The garden, step by step: they sleep badly, leave, and come home (docs/year-2.md). */
const GARDEN_MOODS: Readonly<Partial<Record<StepId, GardenMood>>> = {
  y2Reunion: { mood: 'uneasy' },
  y2FirstNight: { mood: 'uneasy' },
  y2Lesson: { mood: 'uneasy' },
  y2Reveal: { mood: 'uneasy' },
  y2Catch: { mood: 'uneasy' },
  y2Advice: { mood: 'uneasy' },
  y2Eve: { mood: 'uneasy' },
  y2Feast: { students: 'gathered', mood: 'uneasy' },
  y2Departure: { students: 'gathered', mood: 'frozen' },
  // Gone again, the nights one follows them.
  y2March: { students: 'away' },
  y2Wolf: { students: 'away' },
  y2Stone: { students: 'away' },
  y2Watch: { students: 'away' },
  // Those that come home by themselves are not there before they do.
  y2Return: { students: 'away', until: { beat: 'y2FileBack', ending: 'soothed' } },
};

/** The rice fields are open: their gate stands across the way at any other step (docs/year-2.md). */
const FIELDS_OPEN: readonly StepId[] = [
  ...FIELDS,
  'y2Eve',
  ...MOON,
  ...SHUT,
  ...MARCHING,
  // Shut again once it snows.
  ...HOME,
];

const COMPANIONS: readonly CompanionDef[] = [
  { npc: 'rival', sheet: 'ren', steps: ['y2Inquiry'], dialogue: 'y2RenWith' },
  { npc: 'rival', sheet: 'ren', steps: ['y2Report'], dialogue: 'y2RenBack' },
  { npc: 'rival', sheet: 'ren', steps: ['y2March'], dialogue: 'y2RenMarch' },
  { npc: 'rival', sheet: 'ren', steps: ['y2Wolf'], dialogue: 'y2RenWolf' },
  {
    npc: 'rival',
    sheet: 'ren',
    steps: HEARTHSIDE,
    dialogue: { soothed: 'y2RenWatchSoothed', repelled: 'y2RenWatchRepelled' },
  },
  { npc: 'rival', sheet: 'ren', steps: ['y2Guardian'], dialogue: 'y2RenSnow' },
  {
    npc: 'rival',
    sheet: 'ren',
    steps: ['y2Mist'],
    dialogue: { beat: 'y2MistSeen', yes: 'y2RenMist', no: 'y2RenDown' },
  },
  { npc: 'mio', sheet: 'mio', steps: ['y2Escort'], dialogue: 'y2MioEscort' },
];

/** One place after the other: Ren goes no further until the traces of this one are read (#340). */
const HELD_WAYS: readonly HeldWayDef[] = [
  { zone: 'outdoor', to: 'pass', steps: ALL, dialogue: 'passShut' },
  {
    zone: 'outdoor',
    to: 'fields',
    steps: ['y2Inquiry'],
    until: 'y2ClueGate',
    dialogue: 'y2RenHoldsGate',
  },
  {
    zone: 'fields',
    to: 'oldPath',
    steps: ['y2Inquiry'],
    until: 'y2ClueFields',
    dialogue: 'y2RenHoldsFields',
  },
];

/** The bamboo across the old path, at the fields' west end: only the story's nights open it. */
const PATH_GATE = { zone: 'fields', area: 'path-gate' } as const;
const PATH_SHUT = FIELDS_OPEN.filter((step) => !WITH_REN.some((open) => open === step));

/** The creatures of the garden, asleep for the first time this year, against each other. */
const SLEEPERS: DecorDef['props'] = [
  ['asleepHayute', 11, 9],
  ['asleepIwabe', 11, 10],
  ['asleepTsuzumo', 12, 11],
  ['asleepTeruga', 15, 11],
  ['asleepHayute', 16, 10],
  ['asleepIwabe', 16, 9],
];

/** The mist on the woods, across their way: it is still there the next year. */
const WOODS_MIST: DecorDef['props'] = [
  ['mistBank', 12, 29],
  ['mistBank', 20, 27],
  ['mistBank', 17, 28],
  ['mistBank', 24, 28],
  ['mistBank', 30, 29],
];

const DECOR: readonly DecorDef[] = [
  { zone: 'woods', steps: YEAR_2.map(({ id }) => id), props: COAST_SHUT },
  { zone: 'outdoor', steps: YEAR_2.map(({ id }) => id), props: VALLEY_SHUT },
  { zone: PATH_GATE.zone, steps: PATH_SHUT, props: [['fieldGate', 1, 15]], barrier: true },
  // The nights with Ren, one goes no higher.
  { zone: 'oldPath', steps: INQUIRY, props: [['fallenCedar', 12, 4]] },
  { zone: 'hall', steps: ALL, props: [['founderScreen', 13, 4]] },
  {
    zone: 'outdoor',
    steps: MOON,
    props: [
      ['moonStand', 23, 13],
      ['noodleStall', 28, 15],
      ['paperLantern', 19, 12],
      ['paperLantern', 27, 12],
      ['paperLantern', 14, 12],
      ['paperLantern', 31, 12],
      ['barrel', 31, 15],
    ],
  },
  {
    zone: 'outdoor',
    steps: [...MOON, ...SHUT, ...MARCHING],
    props: [
      ['gardenGate', 21, 16],
      ['gardenGate', 21, 21],
    ],
  },
  // The way to the woods: a drift, then what lay on them when nobody looked.
  { zone: 'outdoor', steps: SNOWING, props: [['snowDrift', 20, 27]] },
  { zone: 'outdoor', steps: ['y2Mist'], props: WOODS_MIST },
  // The old hearth: cold ash, and those who came to sleep by it.
  {
    zone: 'hearth',
    steps: ALL.filter((step) => !HEARTHSIDE.some((s) => s === step)),
    props: [['oldHearth', 13, 9]],
  },
  { zone: 'hearth', steps: ['y2March', 'y2Wolf'], props: SLEEPERS },
  // The wolf soothed, Ren lights a fire and they sleep on; repelled, they have gone down already.
  { zone: 'hearth', steps: HEARTHSIDE, props: [['oldHearthLit', 13, 9]] },
  { zone: 'hearth', steps: HEARTHSIDE, ending: 'soothed', props: SLEEPERS },
  {
    zone: 'hearth',
    steps: HEARTHSIDE,
    ending: 'repelled',
    props: [
      ['ofudaStake', 9, 14],
      ['ofudaStake', 18, 14],
      ['ofudaStake', 11, 5],
      ['ofudaStake', 17, 5],
    ],
  },
];

/** The harvest moon: night, and lanterns. Then the first snow, a morning that lasts, up at the shrine too. */
const EVENINGS: Readonly<Partial<Record<StepId, EveningDef>>> = {
  y2Feast: { deserted: true, hour: 20.4, music: 'theme', moon: true },
  y2Departure: { deserted: true, hour: 20.4, music: 'night', moon: true },
  y2Snow: { deserted: true, hour: 10, music: 'theme', season: 'firstSnow', snowing: true },
  y2Guardian: { deserted: true, hour: 10, music: 'theme', season: 'firstSnow', snowing: true },
  y2Mist: { deserted: true, hour: 13, music: 'theme', season: 'firstSnow' },
};

const CAST: readonly CastDef[] = [
  {
    zone: 'port',
    npc: 'mio',
    point: 'mio-pier',
    steps: ['y2Quay'],
    sheet: 'mio',
    facing: 'left',
    dialogue: 'y2MioEscort',
  },
  {
    zone: 'port',
    npc: 'rival',
    point: 'quay-rival',
    steps: ['y2Quay', 'y2Escort'],
    until: 'y2RenQuay',
    sheet: 'ren',
    facing: 'left',
    dialogue: 'y2RenQuay',
  },
  {
    zone: 'hall',
    npc: 'yuki',
    point: 'yuki-screen',
    steps: ['y2Reunion', 'y2FirstNight'],
    sheet: 'yuki',
    facing: 'right',
    dialogue: 'y2Yuki',
  },
  {
    zone: 'house',
    npc: 'mio',
    point: 'house-mio',
    steps: ['y2FirstNight'],
    after: 'y2MioJoined',
    sheet: 'mio',
    facing: 'left',
    dialogue: 'y2MioHouse',
  },
  {
    zone: 'hall',
    npc: 'mio',
    point: 'hall-mio',
    steps: LESSON,
    sheet: 'mio',
    facing: 'up',
    dialogue: 'y2Mio',
  },
  {
    zone: 'fields',
    npc: 'mio',
    point: 'path-mio',
    steps: FIELDS,
    sheet: 'mio',
    facing: 'left',
    dialogue: 'y2MioWaits',
  },
  {
    zone: 'fields',
    npc: 'mioHayute',
    point: 'path-hayute',
    steps: FIELDS,
    sheet: 'hayute',
    facing: 'left',
    dialogue: 'y2MioHayuteWild',
  },
  // From then on: in her sleeve if tamed, three steps behind her if bound.
  {
    zone: 'hall',
    npc: 'mio',
    point: 'hall-mio',
    steps: ['y2Eve'],
    sheet: { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' },
    facing: 'down',
    dialogue: { beat: 'y2MioTame', yes: 'y2MioTamed', no: 'y2MioBound' },
  },
  {
    zone: 'hall',
    npc: 'mioHayute',
    point: 'hall-hayute',
    steps: ['y2Eve'],
    after: 'y2MioBind',
    sheet: 'hayute',
    facing: 'up',
    dialogue: 'y2MioHayute',
  },
  {
    zone: 'outdoor',
    npc: 'kiku',
    point: 'garden-kiku',
    steps: LESSON,
    sheet: 'kiku',
    facing: 'left',
    dialogue: 'y2LessonDone',
    works: true,
  },
  {
    zone: 'outdoor',
    npc: 'sensei',
    point: 'garden-sensei',
    steps: LESSON,
    sheet: 'sensei',
    facing: 'left',
    dialogue: 'y2SenseiLesson',
  },
  {
    zone: 'outdoor',
    npc: GARDEN.patient,
    point: 'garden-patient',
    steps: LESSON,
    sheet: 'hayute',
    facing: 'right',
    dialogue: 'y2Patient',
  },
  // The harvest moon. Ren keeps apart, and looks at the hills.
  {
    zone: 'outdoor',
    npc: 'mio',
    point: 'feast-mio',
    steps: MOON,
    sheet: { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' },
    facing: 'down',
    dialogue: 'y2FeastMio',
    beat: 'y2FeastMio',
  },
  {
    zone: 'outdoor',
    npc: 'mioHayute',
    point: 'feast-hayute',
    steps: MOON,
    after: 'y2MioBind',
    sheet: 'hayute',
    facing: 'right',
    dialogue: 'y2MioHayute',
  },
  ...(
    [
      ['ume', 'party-ume', 'ume', 'left', 'y2FeastUme', 'y2FeastUme'],
      ['nao', 'party-kiku', 'nao', 'up', 'y2FeastNao', 'y2FeastNao'],
      ['yuki', 'party-yuki', 'yuki', 'down', 'y2FeastYuki'],
      ['sora', 'party-sora', 'sora', 'left', 'y2FeastSora'],
      ['kiku', 'party-rival', 'kiku', 'down', 'y2FeastKiku'],
      ['sensei', 'feast-sensei', 'sensei', 'right', 'y2FeastSensei'],
      ['rival', 'feast-rival', 'ren', 'left', 'y2FeastRen'],
      ['keeper', 'gate-keeper', 'keeper', 'up', 'y2FeastTomo'],
    ] as const
  ).map(([npc, point, sheet, facing, dialogue, beat]): CastDef => ({
    zone: 'outdoor',
    npc,
    point,
    steps: MOON,
    sheet,
    facing,
    dialogue,
    ...(beat === undefined ? {} : { beat }),
  })),
  // The morning after: the garden is shut, Tomo before its gate, and Mio.
  {
    zone: 'outdoor',
    npc: 'keeper',
    point: 'gate-keeper',
    steps: AFTER,
    sheet: 'keeper',
    facing: 'up',
    dialogue: 'y2TomoShut',
  },
  {
    zone: 'outdoor',
    npc: 'mio',
    point: 'gate-mio',
    steps: AFTER,
    sheet: 'mio',
    facing: 'down',
    dialogue: { beat: 'y2MioTame', yes: 'y2MioLostTamed', no: 'y2MioLostBound' },
  },
  // The night after, by the gate: Mio will not go in, Nao stays, Tomo counts.
  ...(
    [
      ['mio', 'gate-mio', 'mio', 'down', 'y2MioWatch'],
      ['nao', 'gate-nao', 'nao', 'right', 'y2NaoStays'],
      ['keeper', 'gate-keeper', 'keeper', 'up', 'y2TomoNight'],
    ] as const
  ).map(([npc, point, sheet, facing, dialogue]): CastDef => ({
    zone: 'outdoor',
    npc,
    point,
    steps: VIGIL,
    sheet,
    facing,
    dialogue,
  })),
  // Two who are not in bed either, and why.
  {
    zone: 'outdoor',
    npc: 'keeper',
    point: 'gate-keeper',
    steps: WITH_REN,
    sheet: 'keeper',
    facing: 'down',
    dialogue: 'y2TomoSleeps',
    beat: 'y2TomoCleared',
  },
  {
    zone: 'hall',
    npc: 'sora',
    point: 'hall-sora',
    steps: WITH_REN,
    sheet: 'sora',
    facing: 'up',
    dialogue: 'y2SoraListens',
    beat: 'y2SoraCleared',
  },
  // Ren, in the water of the big field, no lantern.
  {
    zone: 'fields',
    npc: 'rival',
    point: 'field-rival',
    steps: ['y2Track'],
    sheet: 'ren',
    facing: 'left',
    dialogue: 'y2RenWater',
  },
  // Okuro (data/climax.ts), then as he lies down by the fire.
  {
    zone: 'hearth',
    npc: 'okuro',
    point: 'hearth-wolf',
    steps: ['y2Wolf'],
    sheet: 'okuro',
    facing: 'down',
    dialogue: 'y2OkuroMeet',
  },
  {
    zone: 'hearth',
    npc: 'okuroRests',
    point: 'hearth-rest',
    steps: HEARTHSIDE,
    ending: 'soothed',
    sheet: 'okuroSit',
    facing: 'left',
    dialogue: 'y2OkuroRests',
  },
  // The morning: Mio, and hers beside her or in her sleeve.
  {
    zone: 'outdoor',
    npc: 'mio',
    point: 'gate-mio',
    steps: BACK,
    sheet: { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' },
    facing: 'up',
    dialogue: { beat: 'y2MioTame', yes: 'y2MioSettled', no: 'y2MioSettledBound' },
  },
  {
    zone: 'outdoor',
    npc: 'mioHayute',
    point: 'gate-nao',
    steps: BACK,
    after: 'y2MioBind',
    sheet: 'hayute',
    facing: 'right',
    dialogue: 'y2MioHayuteBack',
  },
  // The exam, in the courtyard: Kiku, then the one who hid.
  ...(
    [
      ['y2Exam', 'y2KikuExam'],
      ['y2Seek', 'y2KikuSeek'],
      ['y2Trial', 'y2KikuTrial'],
    ] as const
  ).map(([step, dialogue]): CastDef => ({
    zone: 'outdoor',
    npc: 'kiku',
    point: 'party-rival',
    steps: [step],
    after: 'y2KikuCame',
    sheet: 'kiku',
    facing: 'down',
    dialogue,
  })),
  {
    zone: 'outdoor',
    npc: 'hidden',
    point: 'exam-ring',
    steps: ['y2Trial'],
    sheet: 'tsuzumo',
    facing: 'left',
    dialogue: 'y2Hidden',
  },
  {
    zone: 'outdoor',
    npc: 'rival',
    point: 'party-rival',
    steps: ['y2Snow'],
    after: 'y2FirstSnow',
    sheet: 'ren',
    facing: 'down',
    dialogue: 'y2RenSnow',
  },
  // The three, up at the shrine, their backs to the snow.
  ...HOUSE_IDS.map((house): CastDef => ({
    zone: CEREMONY.zone,
    npc: CEREMONY.guardians[house].npc,
    point: `court-${house}`,
    steps: ['y2Guardian', 'y2Mist'],
    sheet: CEREMONY.guardians[house].sheet,
    facing: 'up',
    dialogue: 'y2GuardianSleeps',
  })),
];

/** Kiku's part of the exam, once every creature of the year is caught. */
const KIKU_EXAM: readonly Exchange[] = [
  {
    ask: 'y2KikuExamAsk',
    replies: [{ say: 'y2KikuExamGo', beat: 'y2ExamBegun' }, { say: 'y2KikuExamLater' }],
  },
];

/** Would the player do the same again? Neither answer is kept. */
const MIO_AGAIN: readonly Exchange[] = [
  { ask: 'y2MioWouldYou', replies: [{ say: 'y2MioWouldYou1' }, { say: 'y2MioWouldYou2' }] },
];

/** « Alors, on fait comment ? » The player's answer is what she does, and her Hayute keeps it all year. */
const MIO_ADVICE: readonly Exchange[] = [
  {
    ask: 'y2MioAsks',
    replies: [
      {
        say: 'y2MioTames',
        casts: { by: 'mio', on: 'mioHayute', method: 'tame', becomes: 'mioSleeve' },
        then: 'y2MioTameDone',
        beat: 'y2MioTame',
        morale: 4,
      },
      {
        say: 'y2MioBinds',
        casts: { by: 'mio', on: 'mioHayute', method: 'bind' },
        then: 'y2MioBindDone',
        beat: 'y2MioBind',
        morale: -4,
      },
    ],
  },
];

const LINES: readonly LineDef[] = [
  ...(
    [
      ['outdoor', 'sensei', 'y2SenseiSnow'],
      ['outdoor', 'keeper', 'y2TomoSnow'],
      ['outdoor', 'mio', 'y2MioSnow'],
      ['house', 'nao', 'y2NaoSnow'],
      ['shrine', 'priest', 'y2PriestSnow'],
    ] as const
  ).map(([zone, npc, dialogue]): LineDef => ({ zone, npc, steps: SNOW, dialogue })),
  { zone: 'outdoor', npc: 'kiku', steps: ['y2Exam'], dialogue: 'y2KikuExam', chat: KIKU_EXAM },
  { zone: 'outdoor', npc: 'sensei', steps: ['y2Exam', 'y2Seek'], dialogue: 'y2SenseiAfterKiku' },
  // The morning after the wolf, by how it went: each once, then what they say from then on.
  {
    zone: 'outdoor',
    npc: 'mio',
    steps: ['y2Return'],
    until: 'y2MioAgain',
    beat: 'y2MioAgain',
    dialogue: { soothed: 'y2MioAgainSoothed', repelled: 'y2MioAgainRepelled' },
    chat: MIO_AGAIN,
  },
  {
    zone: 'outdoor',
    npc: 'rival',
    steps: ['y2Return'],
    until: 'y2RenAgain',
    beat: 'y2RenAgain',
    dialogue: { soothed: 'y2RenAgainSoothed', repelled: 'y2RenAgainRepelled' },
  },
  { zone: 'outdoor', npc: 'rival', steps: HOME, dialogue: 'y2RenAsks' },
  {
    zone: 'classroom',
    npc: 'yuki',
    steps: ['y2Return'],
    until: 'y2YukiThree',
    beat: 'y2YukiThree',
    dialogue: 'y2YukiCopies',
  },
  { zone: 'classroom', npc: 'yuki', steps: BACK, dialogue: 'y2YukiSearches' },
  { zone: 'classroom', npc: 'kiku', steps: BACK, dialogue: 'y2KikuStone' },
  {
    zone: 'outdoor',
    npc: 'sensei',
    steps: BACK.filter((step) => !EXAM.some((s) => s === step)),
    dialogue: { soothed: 'y2SenseiClosedSoothed', repelled: 'y2SenseiClosedRepelled' },
  },
  {
    zone: 'outdoor',
    npc: 'keeper',
    steps: BACK,
    dialogue: { soothed: 'y2TomoSoothed', repelled: 'y2TomoRepelled' },
  },
  { zone: 'house', npc: 'nao', steps: BACK, dialogue: 'y2NaoSoup' },
  { zone: 'hall', npc: 'sora', steps: BACK, dialogue: 'y2SoraQuiet' },
  { zone: 'hall', npc: 'ume', steps: BACK, dialogue: 'y2UmeBack' },
  { zone: 'fields', npc: 'mio', steps: ['y2Advice'], dialogue: 'y2MioWatched', chat: MIO_ADVICE },
  // They still stand there, until the player leaves the fields.
  {
    zone: 'fields',
    npc: 'mio',
    steps: ['y2Eve'],
    dialogue: { beat: 'y2MioTame', yes: 'y2MioTameDone', no: 'y2MioBindDone' },
  },
  { zone: 'fields', npc: 'mioHayute', steps: ['y2Eve'], dialogue: 'y2MioHayuteBound' },
  {
    zone: 'outdoor',
    npc: 'sensei',
    steps: ['y2Reunion', 'y2FirstNight'],
    dialogue: 'y2SenseiFirst',
  },
  {
    zone: 'outdoor',
    npc: 'sensei',
    steps: ['y2Eve'],
    dialogue: { beat: 'y2MioTame', yes: 'y2SenseiTamed', no: 'y2SenseiBound' },
  },
  {
    zone: 'outdoor',
    npc: 'sensei',
    steps: AFTER,
    dialogue: { beat: 'y2MioTame', yes: 'y2SenseiAfterTamed', no: 'y2SenseiAfterBound' },
  },
  {
    zone: 'outdoor',
    npc: 'keeper',
    steps: ['y2Morning'],
    dialogue: 'y2TomoCounts',
    beat: 'y2Counted',
  },
  { zone: 'outdoor', npc: 'rival', steps: ['y2Morning', 'y2Dusk'], dialogue: 'y2RenAfter' },
  { zone: 'outdoor', npc: 'rival', steps: ['y2Pact'], dialogue: 'y2RenPact' },
  { zone: 'outdoor', npc: 'rival', steps: ['y2Moon'], dialogue: 'y2RenMoon' },
  { zone: 'house', npc: 'nao', steps: ['y2Pact'], dialogue: 'y2NaoLead' },
  { zone: 'classroom', npc: 'yuki', steps: ['y2Pact'], dialogue: 'y2YukiLead' },
  { zone: 'house', npc: 'nao', steps: WITH_REN, dialogue: 'y2NaoAsleep' },
  { zone: 'house', npc: 'nao', steps: AFTER, dialogue: 'y2NaoAfter' },
  { zone: 'classroom', npc: 'yuki', steps: AFTER, dialogue: 'y2YukiAfter' },
  { zone: 'hall', npc: 'sora', steps: AFTER, dialogue: 'y2SoraAfter' },
  {
    zone: 'house',
    npc: 'nao',
    steps: ['y2Reunion'],
    until: 'y2SeenNao',
    beat: 'y2SeenNao',
    dialogue: 'y2NaoBack',
  },
  {
    zone: 'hall',
    npc: 'yuki',
    steps: ['y2Reunion'],
    until: 'y2SeenYuki',
    beat: 'y2SeenYuki',
    dialogue: 'y2YukiBack',
  },
  {
    zone: 'outdoor',
    npc: 'keeper',
    steps: ['y2Reunion'],
    until: 'y2SeenTomo',
    beat: 'y2SeenTomo',
    dialogue: 'y2TomoBack',
  },
];

/** What each says at their place all year, when the moment asks for nothing else. */
const USUAL: readonly LineDef[] = (
  [
    ['outdoor', 'sensei', 'y2Sensei'],
    ['outdoor', 'rival', 'y2Ren'],
    ['outdoor', 'keeper', 'y2Tomo'],
    ['house', 'nao', 'y2Nao'],
    ['house', 'caretaker', 'y2Caretaker'],
    ['hall', 'ume', 'y2Ume'],
    ['hall', 'sora', 'y2Sora'],
    ['classroom', 'kiku', 'y2Kiku'],
    ['classroom', 'yuki', 'y2Yuki'],
    ['shrine', 'priest', 'y2Priest'],
  ] as const
).map(([zone, npc, dialogue]) => ({ zone, npc, steps: ALL, dialogue }));

/** What Mio asks on the pier: no answer is wrong, none is kept. */
const MIO_ON_THE_PIER: readonly Exchange[] = [
  {
    ask: 'y2MioLost',
    replies: [{ say: 'y2MioLost1' }, { say: 'y2MioLost2' }, { say: 'y2MioLost3' }],
  },
  {
    ask: 'y2MioGuardians',
    replies: [{ say: 'y2MioGuardians1' }, { say: 'y2MioGuardians2' }, { say: 'y2MioGuardians3' }],
  },
  {
    ask: 'y2MioLeave',
    replies: [{ say: 'y2MioLeave1' }, { say: 'y2MioLeave2' }, { say: 'y2MioLeave3' }],
  },
];

const SCENES: readonly SceneDef[] = [
  {
    zone: 'port',
    steps: ['y2Quay'],
    beat: 'y2MetMio',
    dialogue: 'y2Landed',
    chat: MIO_ON_THE_PIER,
  },
  {
    zone: 'port',
    steps: ['y2Escort'],
    beat: 'y2RenQuay',
    dialogue: 'y2RenQuay',
    area: 'quay',
    leaves: { npc: 'rival', by: ['way-out'], speed: 6 },
    then: 'y2MioRen',
  },
  {
    zone: 'port',
    steps: ['y2Escort'],
    beat: 'y2MioGuided',
    dialogue: 'y2Lanterns',
    area: 'lanterns',
    leaves: { npc: 'mio', by: ['way-out'], speed: 5 },
  },
  { zone: 'outdoor', steps: ['y2Reunion'], beat: 'y2Back', dialogue: 'y2Back' },
  {
    zone: 'house',
    steps: ['y2FirstNight'],
    beat: 'y2MioJoined',
    dialogue: 'y2MioHouse',
    enters: { npc: 'mio', by: ['house-in', 'house-step', 'house-mio'], speed: 4 },
  },
  {
    zone: 'outdoor',
    steps: ['y2Reveal'],
    beat: 'y2Traces',
    dialogue: 'y2Traces',
    revealed: 'garden',
    then: 'y2TracesSensei',
  },
  {
    zone: 'outdoor',
    steps: ['y2Departure'],
    beat: 'y2Departed',
    dialogue: 'y2Hush',
    act: 'departure',
    then: 'y2Thief',
    skip: 'y2Departure',
  },
  {
    zone: 'outdoor',
    steps: ['y2Vigil'],
    beat: 'y2Promise',
    dialogue: 'y2MioVigil',
    chat: [
      {
        ask: 'y2MioStays',
        replies: [{ say: 'y2MioStays1' }, { say: 'y2MioStays2' }],
      },
    ],
    then: 'y2NaoVigil',
  },
  {
    zone: 'outdoor',
    steps: ['y2Vigil'],
    beat: 'y2Prints',
    dialogue: 'y2Prints',
    revealed: 'departure',
  },
  // The inquiry: the player reveals, Ren reads, and asks.
  ...(
    [
      ['outdoor', 'Gate', 'gate'],
      ['fields', 'Fields', 'fields'],
      ['oldPath', 'Path', 'fall'],
    ] as const
  ).map(([zone, place, revealed]): SceneDef => ({
    zone,
    steps: ['y2Inquiry'],
    beat: `y2Clue${place}`,
    dialogue: `y2Clue${place}`,
    revealed,
    chat: [
      {
        ask: `y2Ask${place}`,
        replies: [
          { say: `y2${place}Thief`, beat: 'y2SaidThief' },
          { say: `y2${place}Beast`, beat: 'y2SaidBeast' },
          { say: `y2${place}Alone`, beat: 'y2SaidAlone' },
        ],
      },
    ],
  })),
  // The echo of year 1, by how it ended.
  {
    zone: 'oldPath',
    steps: INQUIRY,
    beat: 'y2Echo',
    dialogue: { soothed: 'y2EchoSoothed', repelled: 'y2EchoRepelled' },
    area: 'echo',
  },
  {
    zone: 'house',
    steps: ['y2Report'],
    beat: 'y2Summed',
    dialogue: { beat: 'y2SaidThief', yes: 'y2SumThief', no: 'y2SumOther' },
    then: 'y2SumPlan',
  },
  // The march: nothing to fight on the way up.
  {
    zone: 'outdoor',
    steps: ['y2March'],
    beat: 'y2GateAgain',
    dialogue: 'y2GateAgain',
    act: 'filePasses',
    then: 'y2RenFollows',
  },
  { zone: 'oldPath', steps: ['y2March'], beat: 'y2StepsHeard', dialogue: 'y2StepsHeard' },
  {
    zone: 'oldPath',
    steps: ['y2March'],
    beat: 'y2Stumbled',
    dialogue: 'y2Stumble',
    area: 'stumble',
    before: 'wolfComes',
    chat: [
      {
        ask: 'y2StumbleAsk',
        replies: [
          { say: 'y2StumbleSit', act: 'wolfSits' },
          { say: 'y2StumbleRun', act: 'wolfLeaps' },
        ],
      },
    ],
  },
  {
    zone: 'oldPath',
    steps: ['y2March'],
    beat: 'y2TrunkGone',
    dialogue: 'y2TrunkGone',
    area: 'path-trunk',
  },
  { zone: 'hearth', steps: ['y2March'], beat: 'y2Arrived', dialogue: 'y2Arrived' },
  {
    zone: 'hearth',
    steps: ['y2March'],
    beat: 'y2WolfRose',
    dialogue: 'y2WolfRises',
    area: 'hearth-rises',
    enters: { npc: 'okuro', by: ['hearth-from', 'hearth-turn', 'hearth-wolf'], speed: 2.6 },
  },
  {
    zone: 'hearth',
    steps: ['y2Stone'],
    beat: 'y2Settling',
    dialogue: { soothed: 'y2SettleSoothed', repelled: 'y2SettleRepelled' },
  },
  // The fragment of the year (docs/year-2.md, step 9).
  {
    zone: 'hearth',
    steps: ['y2Stone'],
    beat: 'y2StoneRead',
    dialogue: 'y2StoneInk',
    revealed: 'stone',
    then: 'y2RenFigures',
  },
  {
    zone: 'outdoor',
    steps: ['y2Return'],
    beat: 'y2FileBack',
    dialogue: { soothed: 'y2BackSoothed', repelled: 'y2BackRepelled' },
    act: 'fileReturns',
    then: 'y2Council',
  },
  // Wherever the last of it was done, even here: she comes out of the school.
  {
    zone: 'outdoor',
    steps: ['y2Exam'],
    beat: 'y2KikuCame',
    dialogue: 'y2KikuCalls',
    enters: { npc: 'kiku', by: ['hall-front', 'meet-yuki', 'party-rival'], speed: 5 },
  },
  {
    zone: 'outdoor',
    steps: ['y2Seek'],
    beat: 'y2ExamFound',
    dialogue: 'y2ExamFound',
    revealed: 'hidden',
    bolts: {
      npc: 'hidden',
      by: ['exam-bush', 'exam-turn', 'exam-round', 'exam-ring'],
      speed: 6.5,
    },
    then: 'y2ExamRuns',
  },
  // The first snow (docs/year-2.md, step 12).
  {
    zone: 'outdoor',
    steps: ['y2Snow'],
    beat: 'y2FirstSnow',
    dialogue: 'y2FirstSnow',
    enters: { npc: 'rival', by: ['hall-front', 'meet-yuki', 'party-rival'], speed: 4 },
    chat: [
      {
        ask: 'y2RenInvites',
        replies: [{ say: 'y2RenInvites1' }, { say: 'y2RenInvites2' }],
      },
    ],
  },
  {
    zone: 'shrine',
    steps: ['y2Guardian'],
    beat: 'y2ThreeRounds',
    dialogue: 'y2RenGoesUp',
    area: 'court',
    act: 'guardian',
    then: 'y2RenNoAnswer',
  },
  { zone: 'outdoor', steps: ['y2Mist'], beat: 'y2MistSeen', dialogue: 'y2MistSeen' },
  {
    zone: 'outdoor',
    steps: ['y2Mist'],
    beat: 'y2ShikiStops',
    dialogue: 'y2ShikiStops',
    area: 'woods-edge',
    then: 'y2RenMistLast',
    endsYear: 'year2',
  },
];

/** Who is not where they usually stand: seen elsewhere, or out looking. */
const ABSENT: readonly AbsentDef[] = [
  ...(
    [
      ['house', 'nao'],
      ['hall', 'ume'],
      ['hall', 'sora'],
      ['classroom', 'yuki'],
      ['classroom', 'kiku'],
    ] as const
  ).map(([zone, npc]) => ({ zone, npc, steps: MOON })),
  { zone: 'house', npc: 'nao', steps: VIGIL },
  { zone: 'hall', npc: 'ume', steps: WITH_REN },
  { zone: 'classroom', npc: 'kiku', steps: NIGHTS },
  { zone: 'classroom', npc: 'yuki', steps: NIGHTS },
  { zone: 'outdoor', npc: 'sensei', steps: NIGHTS },
  { zone: 'outdoor', npc: 'rival', steps: NIGHTS },
  { zone: 'outdoor', npc: 'rival', steps: ['y2Guardian', 'y2Mist'] },
];

/** The year's duel: his shiki alone, the second place empty (docs/year-2.md, step 6). */
const DUELS: readonly StoryDuel[] = [
  {
    duel: 'rivalYear2',
    step: 'y2Track',
    challenge: 'y2RenWater',
    declined: 'y2RenDeclined',
    won: 'y2RenWon',
    lost: 'y2RenLost',
    beat: 'y2RenFaced',
    skip: 'y2RenFaced',
  },
];

const COURTYARD = { zone: 'outdoor', spawn: 'player' } as const;
const NIGHT_HOUR = 22.5;

export const YEAR_2_SKIPS = {
  y2FirstNight: { lines: ['story.skip.dawn'], hour: 8 },
  y2Eve: {
    lines: ['story.skip.week', 'story.skip.harvestMoon'],
    hour: 20.4,
    to: COURTYARD,
  },
  y2Departure: { lines: ['story.skip.dawn', 'story.skip.missing'], hour: 8 },
  y2Dusk: {
    lines: ['story.skip.nextNight'],
    hour: NIGHT_HOUR,
    to: COURTYARD,
  },
  y2RenFaced: { lines: ['story.skip.dawn', 'story.skip.renLostToo'], hour: 8 },
  y2Pact: {
    lines: ['story.skip.night'],
    hour: NIGHT_HOUR,
    to: COURTYARD,
  },
  y2Report: { lines: ['story.skip.dawn', 'story.skip.leftAlone'], hour: 8 },
  y2Moon: {
    lines: ['story.skip.threeDays', 'story.skip.secondMoon', 'story.skip.follow'],
    hour: NIGHT_HOUR,
    to: COURTYARD,
  },
  y2Exam: {
    lines: ['story.skip.weeks', 'story.skip.firstSnow'],
    hour: 10,
    to: COURTYARD,
  },
  y2Watch: {
    lines: ['story.skip.dawn'],
    hour: 7,
    to: COURTYARD,
  },
} as const satisfies Record<string, TimeSkip>;

const SPOTS: readonly SpotDef[] = [
  // To bed: each of these steps ends there, by the skip of its name.
  ...(
    [
      ['y2FirstNight', 'y2BedFirst', 'y2Settled'],
      ['y2Eve', 'y2BedEve', 'y2Moonrise'],
      ['y2Dusk', 'y2BedDusk', 'y2NightFell'],
      ['y2Pact', 'y2BedPact', 'y2NightAgreed'],
      ['y2Report', 'y2BedReport', 'y2Reported'],
      ['y2Moon', 'y2BedMoon', 'y2FullMoon'],
    ] as const
  ).map(([step, dialogue, beat]): SpotDef => ({
    zone: 'house',
    area: 'bed',
    prompt: 'prompt.sleep',
    steps: [step],
    dialogue,
    beat,
    skip: step,
  })),
  {
    zone: 'hearth',
    area: 'hearth-fire',
    prompt: 'prompt.dawn',
    steps: ['y2Watch'],
    dialogue: { soothed: 'y2FireSoothed', repelled: 'y2FireRepelled' },
    beat: 'y2Dawn',
    skip: 'y2Watch',
  },
  {
    zone: 'hearth',
    area: 'hearth-fire',
    steps: ['y2March', 'y2Wolf', 'y2Stone'],
    dialogue: 'y2HearthCold',
  },
  {
    zone: 'hearth',
    area: 'hearth-stone',
    steps: ['y2March', 'y2Wolf', 'y2Stone'],
    dialogue: 'y2StoneCut',
  },
  { zone: 'hearth', area: 'hearth-stone', steps: ['y2Watch'], dialogue: 'y2StoneInk' },
  { zone: 'hearth', area: 'hearth-figures', steps: MARCHING, dialogue: 'y2Figures' },
  {
    zone: PATH_GATE.zone,
    area: PATH_GATE.area,
    steps: PATH_SHUT,
    dialogue: 'y2PathGate',
  },
  { zone: 'oldPath', area: 'path-trunk', steps: INQUIRY, dialogue: 'y2PathTrunk' },
  { zone: 'outdoor', area: 'woods-way', steps: SNOWING, dialogue: 'y2Drift' },
  { zone: 'hall', area: 'sealed-door', steps: ALL, dialogue: 'y2Door' },
  { zone: 'hall', area: 'founder', steps: ALL, dialogue: 'y2Founder' },
];

export const year2: YearDef = {
  season: 'autumn',
  steps: YEAR_2,
  sought: SOUGHT,
  nights: NIGHTS,
  rains: [],
  snows: [],
  mists: [],
  crowds: [],
  evenings: EVENINGS,
  garden: GARDEN_MOODS,
  revealHints: REVEAL_HINTS,
  lightHints: [],
  fieldsOpen: FIELDS_OPEN,
  decor: DECOR,
  companions: COMPANIONS,
  heldWays: HELD_WAYS,
  cast: CAST,
  absent: ABSENT,
  lines: LINES,
  usual: USUAL,
  scenes: SCENES,
  spots: SPOTS,
  duels: DUELS,
};
