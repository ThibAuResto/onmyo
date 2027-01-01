/**
 * Year 3 of the story (docs/year-3.md), on the engine of data/story.ts. Texts are
 * provisional.
 */
import { VALLEY_SHUT } from './year1';
import type { StepDef } from '../src/core/story/steps';
import type { MistDef } from './mist';
import type {
  AbsentDef,
  CastDef,
  CompanionDef,
  DecorDef,
  Exchange,
  HeldWayDef,
  LineDef,
  SceneDef,
  Sought,
  SpotDef,
  StoryDuel,
  StepId,
  StoryState,
  TimeSkip,
  YearDef,
} from './story';

/** Moments no other part of the save tells. A save keeps these names: never rename one. */
export const YEAR_3_BEATS = [
  /** Off the boat in the mist: Ren waits for the mail, not for the player. */
  'y3Landed',
  'y3MetRen',
  /** The school, and the line of ofuda the mist does not cross. */
  'y3Back',
  'y3SeenSensei',
  'y3SeenMio',
  'y3SeenSora',
  /** Ten steps into the mist with Ren, and out where they went in. */
  'y3Turned',
  /** Arawa showed tracks going every way. */
  'y3Called',
  /** Kiku gathered those who travel, and Sensei Hoshi gave his seal. */
  'y3SetOff',
  /** The mirages: Akari put out, the island of old shows. */
  'y3WoodsIn',
  'y3Shapes',
  'y3MirageWoods',
  'y3SeaSeen',
  'y3HillShapes',
  'y3MirageCoast',
  /** The echo of year 2, by what became of Okuro. */
  'y3Echo',
  /** Out of the woods, then at the village. */
  'y3Crossed',
  'y3Arrived',
  /** Toki, who had not written, and what she tells of the great clam. */
  'y3VillageIn',
  'y3MetToki',
  'y3TokiTold',
  /** The people of the village, tired of the winter. */
  'y3SeenFisher',
  'y3SeenElder',
  'y3SeenNao',
  /** A quiet evening: the feast, the duel, then what an elder asks Ren. */
  'y3Feast',
  'y3FeastIn',
  'y3RenFaced',
  'y3RenWillGuard',
  /** The great tide: the fire falters, Ren stays and keeps it. */
  'y3TideOut',
  'y3RenStays',
  'y3StrandIn',
  /** Across the sand to the end of the light, then what the dark shows. */
  'y3SandCrossed',
  'y3MirageStrand',
  'y3HillStarts',
  /** What the night leaves, by what became of Shinro. */
  'y3NightOver',
  /** The morning: Yuki's drawings beside the sentence of the screen. */
  'y3FirstStone',
  /** What each says of how it ended. */
  'y3TokiAgain',
  'y3RenAgain',
  'y3HomeAgain',
  'y3KikuAgain',
  /** Sensei Hoshi asked what the player saw; kept for year 5, it weighs nothing. */
  'y3HoshiAsked',
  'y3ToldHoshi',
  /** The exam: Mio led to the torii by the light, then a creature for Sensei Hoshi. */
  'y3ExamBegun',
  'y3MioLed',
  'y3ExamPassed',
  /** A game taken up at the school is led to the port, that has no way in: the first day, the last. */
  'y3ToQuay',
  'y3ToPort',
  /** The lanterns on the water: they went, and came back. */
  'y3Lanterns',
  'y3Asleep',
] as const;

const SCHOOL = ['y3SeenSensei', 'y3SeenMio', 'y3SeenSora'] as const;
const VILLAGERS = ['y3SeenFisher', 'y3SeenElder', 'y3SeenNao'] as const;
/** At the village, then at the school. */
const FAREWELLS = ['y3TokiAgain', 'y3RenAgain'] as const;
const AGAIN = ['y3KikuAgain', 'y3HoshiAsked'] as const;

export const YEAR_3 = [
  { id: 'y3Quay', done: (s) => s.has('y3MetRen') },
  { id: 'y3Reunion', done: (s) => SCHOOL.every((beat) => s.has(beat)) },
  { id: 'y3Edge', done: (s) => s.has('y3Turned') },
  { id: 'y3Reveal', done: (s) => s.has('y3Called') },
  { id: 'y3Lesson', done: (s) => s.taught },
  { id: 'y3Gathering', done: (s) => s.has('y3SetOff') },
  { id: 'y3Woods', done: (s) => s.has('y3Crossed') },
  { id: 'y3Coast', done: (s) => s.has('y3Arrived') },
  { id: 'y3Toki', done: (s) => s.has('y3MetToki') },
  { id: 'y3Village', done: (s) => VILLAGERS.every((beat) => s.has(beat)) },
  { id: 'y3Tale', done: (s) => s.has('y3TokiTold') },
  { id: 'y3Catch', done: (s) => s.caught.some((species) => s.wanted.includes(species)) },
  { id: 'y3Eve', done: (s) => s.has('y3Feast') },
  { id: 'y3Duel', done: (s) => s.has('y3RenFaced') },
  { id: 'y3Fire', done: (s) => s.has('y3TideOut') },
  { id: 'y3Tide', done: (s) => s.has('y3RenStays') },
  { id: 'y3Crossing', done: (s) => s.has('y3SandCrossed') },
  { id: 'y3Mirage', done: (s) => s.has('y3MirageStrand') },
  { id: 'y3Shinro', done: (s) => s.climaxOver },
  { id: 'y3Stone', done: (s) => s.has('y3FirstStone') },
  { id: 'y3Farewell', done: (s) => FAREWELLS.every((beat) => s.has(beat)) },
  { id: 'y3Home', done: (s) => s.has('y3HomeAgain') },
  { id: 'y3Return', done: (s) => AGAIN.every((beat) => s.has(beat)) },
  { id: 'y3Species', done: (s) => s.wanted.every((species) => s.caught.includes(species)) },
  { id: 'y3Exam', done: (s) => s.has('y3ExamBegun') },
  { id: 'y3Lead', done: (s) => s.has('y3MioLed') },
  { id: 'y3Trial', done: (s) => s.has('y3ExamPassed') },
  /** The last evening, on the quay: it ends the year. */
  { id: 'y3Lanterns', done: () => false },
] as const satisfies readonly StepDef<string, StoryState>[];

const SOUGHT: Readonly<Partial<Record<StepId, Sought>>> = {
  y3Reunion: { beats: SCHOOL },
  y3Village: { beats: VILLAGERS, done: 'y3TokiCalls' },
  y3Farewell: { beats: FAREWELLS, done: 'y3KikuHome' },
  y3Return: { beats: AGAIN },
};

const ALL: readonly StepId[] = YEAR_3.map(({ id }) => id);
/** The steps from this one until that one, the last left out. */
const between = (from: Step, until: Step): readonly StepId[] =>
  ALL.slice(ALL.indexOf(from), ALL.indexOf(until));
type Step = (typeof YEAR_3)[number]['id'];

/** The mist lies on the woods, until the climax lifts it; Sensei Hoshi keeps his line before it. */
const MISTY = between('y3Quay', 'y3Return');
/** Before the journey, everyone is at the school. */
const TERM = between('y3Quay', 'y3Woods');
/** On the road, one behind the other. */
const IN_THE_WOODS = between('y3Woods', 'y3Coast');
const ON_THE_COAST = between('y3Coast', 'y3Village');
/** Guests of Toki; while she sleeps, then tells, Ren keeps the fire. */
const AT_ASANAGI = between('y3Village', 'y3Home').filter((step) => step !== 'y3Duel');
const TOKI_IN: readonly StepId[] = ['y3Village', 'y3Tale'];
/** The evening goes on after the duel, until the great tide. */
const AFTER_FEAST: readonly StepId[] = ['y3Fire'];
/** The night of the great tide, from the fire to the end of the sand. */
const GREAT_TIDE = between('y3Tide', 'y3Stone');
/** Once Shinro sleeps, or is shut: the same night, then the morning. */
const NIGHT_OVER: readonly StepId[] = ['y3Stone'];
/** The mist goes with her: it lies until then. */
const MIST_LIES = between('y3Quay', 'y3Stone');
const FIRE_BURNS = between('y3Coast', 'y3Farewell');
/** From the morning after on: the fire, the people, the sea without its mist. */
const MORNING_AFTER = ALL.slice(ALL.indexOf('y3Stone'));
const FIRE_KEPT_OR_NOT = ALL.slice(ALL.indexOf('y3Farewell'));
/** Away from the school. */
const JOURNEY = between('y3Woods', 'y3Return');
const GOING_HOME: readonly StepId[] = ['y3Home'];
/** Everyone back at the school. */
const BACK = ALL.slice(ALL.indexOf('y3Return'));
/** The priest and Mio by the way to the woods, until the exam. */
const BY_THE_WOODS = between('y3Return', 'y3Lead');
/** The lanterns on the water: it ends the year. */
const LAST_EVENING: readonly StepId[] = ['y3Lanterns'];
/** The first half of the exam is the priest's. */
const PRIEST_FIRST: readonly StepId[] = ['y3Exam', 'y3Lead'];
/** From the second half of the exam on. */
const MIST_CROSSED = ALL.slice(ALL.indexOf('y3Trial'));
const RAINY = between('y3Quay', 'y3Lesson');

/** Where the mist stops, on the way to the woods: just past the ofuda. */
const LINE_ROW = 25;

const MISTS: readonly MistDef[] = [
  { zone: 'port', steps: ['y3Quay'], density: 0.92, clear: 3.6 },
  { zone: 'outdoor', steps: MIST_LIES, density: 1, clear: 0.9, below: LINE_ROW, holds: true },
  { zone: 'woods', steps: MIST_LIES, density: 1, clear: 0.9, holds: true },
  // What is left of it, for the exam.
  { zone: 'woods', steps: ['y3Lead'], density: 1, clear: 0.9, holds: true },
  // It opens on the sea: shreds, that hide nothing one must find.
  { zone: 'coast', steps: MIST_LIES, density: 0.42, clear: 3.2 },
  { zone: 'village', steps: MIST_LIES, density: 0.34, clear: 3.6 },
  // Nothing but the light, then nothing at all; and round her, once she shows, only what she breathes.
  { zone: 'strand', steps: ['y3Crossing'], density: 1, clear: 0.9, holds: true },
  { zone: 'strand', steps: ['y3Mirage'], density: 1, clear: 1.7 },
  { zone: 'strand', steps: ['y3Shinro'], density: 0.4, clear: 4 },
];

const DECOR: readonly DecorDef[] = [
  // The road east stays shut one more year.
  { zone: 'outdoor', steps: ALL, props: VALLEY_SHUT },
  { zone: 'hall', steps: ALL, props: [['founderScreen', 13, 4]] },
  { zone: 'village', steps: FIRE_BURNS, props: [['coastFire', 27, 14]] },
  // Toki keeps it for whoever comes in from the sea, or puts it out at last.
  { zone: 'village', steps: FIRE_KEPT_OR_NOT, props: [['coastFire', 27, 14]], ending: 'soothed' },
  {
    zone: 'village',
    steps: FIRE_KEPT_OR_NOT,
    props: [['coastHearth', 27, 14]],
    ending: 'repelled',
  },
  { zone: 'strand', steps: NIGHT_OVER, props: [['shinroShut', 39, 9]], ending: 'repelled' },
  {
    zone: 'village',
    steps: ['y3Duel'],
    props: [
      ['mealTable', 11, 12],
      ['harvestLantern', 14, 14],
      ['harvestLantern', 18, 13],
      ['harvestLantern', 25, 11],
    ],
  },
  {
    zone: 'outdoor',
    steps: MISTY,
    props: [7, 9, 18, 20, 23, 25].map((x) => ['ofudaStake', x, 24] as const),
  },
];

const CAST: readonly CastDef[] = [
  {
    zone: 'port',
    npc: 'rival',
    point: 'quay-rival',
    steps: ['y3Quay'],
    sheet: 'ren',
    facing: 'down',
    dialogue: 'y3RenQuay',
  },
  {
    zone: 'outdoor',
    npc: 'sensei',
    point: 'line-sensei',
    steps: MISTY,
    sheet: 'sensei',
    facing: 'down',
    dialogue: 'y3Sensei',
  },
  ...(
    [
      ['kiku', 'gather-kiku', 'down', 'y3KikuGather'],
      ['yuki', 'gather-yuki', 'left', 'y3YukiGather'],
      ['nao', 'gather-nao', 'left', 'y3NaoGather'],
      ['rival', 'gather-ren', 'right', 'y3RenGather'],
    ] as const
  ).map(([npc, point, facing, dialogue]): CastDef => ({
    zone: 'outdoor',
    npc,
    point,
    steps: ['y3Gathering'],
    sheet: npc === 'rival' ? 'ren' : npc,
    facing,
    dialogue,
  })),
  {
    zone: 'tokiHouse',
    npc: 'toki',
    point: 'hearth-toki',
    steps: TOKI_IN,
    sheet: 'toki',
    facing: 'down',
    dialogue: { beat: 'y3TokiTold', yes: 'y3TokiFire', no: 'y3TokiTired' },
  },
  // The feast: a ring round Ren, by the fire.
  ...(
    [
      ['rival', 'ren', 'feast-ren', 'left', 'y3RenAsks'],
      ['elder', 'elder', 'feast-elder', 'down', 'y3ElderFeast'],
      ['fisher', 'fisher', 'feast-fisher', 'right', 'y3FisherFeast'],
      ['kiku', 'kiku', 'feast-kiku', 'left', 'y3KikuFeast'],
      ['yuki', 'yuki', 'feast-yuki', 'right', 'y3YukiFeast'],
      ['nao', 'nao', 'feast-nao', 'left', 'y3NaoFeast'],
    ] as const
  ).map(([npc, sheet, point, facing, dialogue]): CastDef => ({
    zone: 'village',
    npc,
    point,
    steps: ['y3Duel'],
    sheet,
    facing,
    dialogue,
  })),
  {
    zone: 'village',
    npc: 'elder',
    point: 'feast-elder',
    steps: AFTER_FEAST,
    sheet: 'elder',
    facing: 'right',
    dialogue: 'y3Elder',
  },
  ...(
    [
      ['village', 'rival', 'ren', 'fire-ren', 'right', 'y3RenFire'],
      ['village', 'kiku', 'kiku', 'square-kiku', 'left', 'y3KikuVillage'],
      ['village', 'nao', 'nao', 'square-nao', 'down', 'y3NaoVillage'],
    ] as const
  ).map(([zone, npc, sheet, point, facing, dialogue]): CastDef => ({
    zone,
    npc,
    point,
    steps: AT_ASANAGI,
    sheet,
    facing,
    dialogue,
  })),
  ...(
    [
      ['tokiHouse', 'hearth-yuki', 'left', AT_ASANAGI.filter((step) => step !== 'y3Farewell')],
      ['village', 'feast-yuki', 'right', ['y3Farewell']],
    ] as const
  ).map(([zone, point, facing, steps]): CastDef => ({
    zone,
    npc: 'yuki',
    point,
    steps,
    sheet: 'yuki',
    facing,
    dialogue: 'y3YukiVillage',
  })),
  {
    zone: 'strand',
    npc: 'shinro',
    point: 'shell',
    steps: ['y3Shinro'],
    sheet: 'shinro',
    facing: 'down',
    dialogue: 'y3ShinroMeet',
  },
  {
    zone: 'strand',
    npc: 'shinroSleeps',
    point: 'shell',
    steps: NIGHT_OVER,
    ending: 'soothed',
    sheet: 'shinro',
    facing: 'down',
    dialogue: 'y3ShinroSleeps',
  },
  // In second year: hers in her sleeve, or three steps behind her.
  {
    zone: 'outdoor',
    npc: 'mio',
    point: 'party-nao',
    // During the first half of the exam she walks behind, from wherever they come in.
    steps: ALL.filter(
      (step) => !BY_THE_WOODS.includes(step) && step !== 'y3Lead' && step !== 'y3Lanterns',
    ),
    sheet: { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' },
    facing: 'right',
    dialogue: 'y3Mio',
  },
  {
    zone: 'outdoor',
    npc: 'mio',
    point: 'exam-mio',
    steps: BY_THE_WOODS,
    sheet: { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' },
    facing: 'left',
    dialogue: 'y3Mio',
  },
  {
    zone: 'outdoor',
    npc: 'priest',
    point: 'exam-priest',
    steps: BY_THE_WOODS,
    sheet: 'priest',
    facing: 'left',
    dialogue: 'y3PriestWaits',
  },
  // Everyone is on the quay, for the lanterns.
  ...(
    [
      ['mio', 'mio', 'lantern-mio', 'left', 'y3MioLantern'],
      ['rival', 'ren', 'lantern-ren', 'down', 'y3RenLantern'],
      ['nao', 'nao', 'lantern-nao', 'down', 'y3NaoLantern'],
      ['yuki', 'yuki', 'lantern-yuki', 'down', 'y3YukiLantern'],
      ['kiku', 'kiku', 'lantern-kiku', 'down', 'y3KikuLantern'],
      ['sensei', 'sensei', 'lantern-sensei', 'down', 'y3HoshiLantern'],
      ['priest', 'priest', 'lantern-priest', 'right', 'y3PriestLantern'],
    ] as const
  ).map(([npc, sheet, point, facing, dialogue]): CastDef => ({
    zone: 'port',
    npc,
    point,
    steps: LAST_EVENING,
    sheet,
    facing,
    dialogue,
  })),
  {
    zone: 'woods',
    npc: 'priest',
    point: 'torii-priest',
    steps: ['y3Lead'],
    sheet: 'priest',
    facing: 'up',
    dialogue: 'y3PriestExamLater',
  },
  {
    zone: 'outdoor',
    npc: 'mioHayute',
    sheet: 'hayute',
    after: 'y2MioBind',
    point: 'feast-hayute',
    steps: ALL,
    facing: 'down',
    dialogue: { beat: 'y3HomeAgain', yes: 'y3MioHayuteAfter', no: 'y3MioHayute' },
  },
];

const COMPANIONS: readonly CompanionDef[] = [
  { npc: 'rival', sheet: 'ren', steps: ['y3Edge'], dialogue: 'y3RenTries' },
  { npc: 'rival', sheet: 'ren', steps: ['y3Reveal'], dialogue: 'y3RenShiki' },
  {
    npc: 'rival',
    sheet: 'ren',
    steps: IN_THE_WOODS,
    dialogue: { beat: 'y3MirageWoods', yes: 'y3RenSeen', no: 'y3RenWoods' },
  },
  { npc: 'kiku', sheet: 'kiku', steps: IN_THE_WOODS, dialogue: 'y3KikuWalks', behind: true },
  {
    npc: 'yuki',
    sheet: 'yuki',
    steps: IN_THE_WOODS,
    dialogue: { beat: 'y3MirageWoods', yes: 'y3YukiDrew', no: 'y3YukiWalks' },
    behind: true,
  },
  { npc: 'nao', sheet: 'nao', steps: IN_THE_WOODS, dialogue: 'y3NaoWalks', behind: true },
  { npc: 'rival', sheet: 'ren', steps: ON_THE_COAST, dialogue: 'y3RenCoast' },
  { npc: 'kiku', sheet: 'kiku', steps: ON_THE_COAST, dialogue: 'y3KikuCoast', behind: true },
  { npc: 'yuki', sheet: 'yuki', steps: ON_THE_COAST, dialogue: 'y3YukiCoast', behind: true },
  { npc: 'nao', sheet: 'nao', steps: ON_THE_COAST, dialogue: 'y3NaoCoast', behind: true },
  { npc: 'rival', sheet: 'ren', steps: GOING_HOME, dialogue: 'y3RenGoesHome' },
  { npc: 'kiku', sheet: 'kiku', steps: GOING_HOME, dialogue: 'y3KikuGoesHome', behind: true },
  { npc: 'yuki', sheet: 'yuki', steps: GOING_HOME, dialogue: 'y3YukiGoesHome', behind: true },
  { npc: 'nao', sheet: 'nao', steps: GOING_HOME, dialogue: 'y3NaoGoesHome', behind: true },
  // At her own pace (data/lead.ts).
  { npc: 'mio', sheet: 'mio', steps: ['y3Lead'], dialogue: 'y3MioWalks' },
];

/** Whoever walks into the mist without a light comes out where they went in. */
const HELD_WAYS: readonly HeldWayDef[] = [
  { zone: 'outdoor', to: 'pass', steps: ALL, dialogue: 'passShut' },
  { zone: 'outdoor', to: 'woods', steps: TERM, until: 'y3SetOff', dialogue: 'y3Mist' },
  // No mirage can be missed: Ren holds the player back until it is seen.
  {
    zone: 'woods',
    to: { area: 'coast-road' },
    steps: ['y3Woods'],
    until: 'y3MirageWoods',
    dialogue: 'y3HoldWoods',
  },
  {
    zone: 'coast',
    to: { area: 'village-road' },
    steps: ['y3Coast'],
    until: 'y3MirageCoast',
    dialogue: 'y3HoldCoast',
  },
  // No going round the torii.
  {
    zone: 'woods',
    to: { area: 'coast-road' },
    steps: ['y3Lead'],
    until: 'y3MioLed',
    dialogue: 'y3MioWalks',
  },
  // The port has no way back: nobody leaves it before the year is over.
  {
    zone: 'port',
    to: 'outdoor',
    steps: LAST_EVENING,
    until: 'y3Asleep',
    dialogue: 'y3StayLanterns',
  },
  // Bare for one night.
  {
    zone: 'coast',
    to: 'strand',
    steps: between('y3Coast', 'y3Crossing'),
    until: 'y3RenStays',
    dialogue: 'y3NoStrand',
  },
  {
    zone: 'coast',
    to: 'strand',
    steps: MORNING_AFTER,
    until: 'y3Asleep',
    dialogue: 'y3NoStrand',
  },
  // She is there: nobody goes astray any more.
  {
    zone: 'strand',
    to: 'strand',
    steps: ['y3Mirage', 'y3Shinro', ...NIGHT_OVER],
    until: 'y3Lanterns',
    dialogue: 'y3OnlySea',
  },
];

const ABSENT: readonly AbsentDef[] = (
  [
    ['outdoor', 'rival'],
    ['classroom', 'kiku'],
    ['classroom', 'yuki'],
    ['house', 'nao'],
  ] as const
).map(([zone, npc]) => ({ zone, npc, steps: JOURNEY }));

/** « Et dans cette brume, tu as vu quelque chose ? » The answer is kept for year 5; it weighs nothing. */
const HOSHI_ASKS: readonly Exchange[] = [
  {
    ask: 'y3HoshiAsks',
    replies: [{ say: 'y3HoshiTold', beat: 'y3ToldHoshi' }, { say: 'y3HoshiNothing' }],
  },
];

/** The first half of the exam: « yes » has Mio walk behind, and the night fall. */
const PRIEST_EXAM: readonly Exchange[] = [
  {
    ask: 'y3PriestExamAsk',
    replies: [{ say: 'y3PriestExamGo', beat: 'y3ExamBegun' }, { say: 'y3PriestExamLater' }],
  },
];

const LINES: readonly LineDef[] = [
  ...(
    [
      ['outdoor', 'sensei', 'y3SeenSensei', 'y3SenseiLine'],
      ['outdoor', 'mio', 'y3SeenMio', 'y3MioBack'],
      ['hall', 'sora', 'y3SeenSora', 'y3SoraBack'],
    ] as const
  ).map(([zone, npc, beat, dialogue]): LineDef => ({
    zone,
    npc,
    steps: ['y3Reunion'],
    until: beat,
    beat,
    dialogue,
  })),
  ...(
    [
      ['fisher', 'y3SeenFisher', 'y3FisherTired'],
      ['elder', 'y3SeenElder', 'y3ElderBoats'],
      ['nao', 'y3SeenNao', 'y3NaoBowl'],
    ] as const
  ).map(([npc, beat, dialogue]): LineDef => ({
    zone: 'village',
    npc,
    steps: ['y3Village'],
    until: beat,
    beat,
    dialogue,
  })),
  ...(
    [
      ['kiku', ['y3Catch'], 'y3KikuCatch'],
      ['rival', ['y3Catch', 'y3Eve'], 'y3RenFound'],
      ['toki', ['y3Eve'], 'y3TokiEve'],
      ['rival', AFTER_FEAST, 'y3RenKeeps'],
      ['toki', GREAT_TIDE, 'y3TokiTide'],
      ['kiku', GREAT_TIDE, 'y3KikuTide'],
      ['nao', GREAT_TIDE, 'y3NaoTide'],
      ['rival', GREAT_TIDE, 'y3RenGo'],
    ] as const
  ).map(([npc, steps, dialogue]): LineDef => ({ zone: 'village', npc, steps, dialogue })),
  { zone: 'outdoor', npc: 'rival', steps: ['y3Lesson'], dialogue: 'y3RenWaits' },
  // The morning after, by how it went.
  ...(
    [
      ['toki', 'y3TokiAgain', { soothed: 'y3TokiKeeps', repelled: 'y3TokiPutOut' }],
      ['rival', 'y3RenAgain', { soothed: 'y3RenSoothed', repelled: 'y3RenRepelled' }],
    ] as const
  ).map(([npc, beat, dialogue]): LineDef => ({
    zone: 'village',
    npc,
    steps: ['y3Farewell'],
    until: beat,
    beat,
    dialogue,
  })),
  ...(
    [
      ['toki', { soothed: 'y3TokiOil', repelled: 'y3TokiHands' }],
      ['rival', 'y3RenSoot'],
      ['elder', { soothed: 'y3ElderSoothed', repelled: 'y3ElderRepelled' }],
      ['fisher', 'y3FisherOut'],
      ['kiku', 'y3KikuMorning'],
      ['yuki', 'y3YukiMorning'],
      ['nao', 'y3NaoMorning'],
    ] as const
  ).map(([npc, dialogue]): LineDef => ({
    zone: 'village',
    npc,
    steps: MORNING_AFTER,
    dialogue,
  })),
  // Still by the hearth as the step moves on, until the player goes out.
  {
    zone: 'tokiHouse',
    npc: 'yuki',
    steps: ['y3Stone', 'y3Farewell'],
    dialogue: 'y3YukiMorning',
  },
  {
    zone: 'tokiHouse',
    npc: 'toki',
    steps: ['y3Catch', 'y3Eve'],
    dialogue: 'y3TokiFire',
  },
  // Back at the school: what each makes of it, once.
  {
    zone: 'classroom',
    npc: 'kiku',
    steps: ['y3Return'],
    until: 'y3KikuAgain',
    beat: 'y3KikuAgain',
    dialogue: 'y3KikuDrawings',
  },
  {
    zone: 'outdoor',
    npc: 'sensei',
    steps: ['y3Return'],
    until: 'y3HoshiAsked',
    beat: 'y3HoshiAsked',
    dialogue: { soothed: 'y3HoshiSoothed', repelled: 'y3HoshiRepelled' },
    chat: HOSHI_ASKS,
  },
  {
    zone: 'outdoor',
    npc: 'priest',
    steps: ['y3Exam'],
    dialogue: 'y3PriestExam',
    chat: PRIEST_EXAM,
  },
  { zone: 'outdoor', npc: 'priest', steps: ['y3Lead'], dialogue: 'y3PriestExamGo' },
  { zone: 'outdoor', npc: 'mio', steps: ['y3Exam'], dialogue: 'y3MioReady' },
  { zone: 'outdoor', npc: 'sensei', steps: PRIEST_FIRST, dialogue: 'y3SenseiSecond' },
  { zone: 'outdoor', npc: 'mio', steps: MIST_CROSSED, dialogue: 'y3MioProud' },
  { zone: 'shrine', npc: 'priest', steps: MIST_CROSSED, dialogue: 'y3PriestProud' },
  ...(
    [
      ['outdoor', 'sensei', 'y3SenseiAfter'],
      ['outdoor', 'mio', 'y3MioLetters'],
      ['outdoor', 'rival', 'y3RenAfter'],
      ['outdoor', 'keeper', 'y3TomoAfter'],
      ['house', 'nao', 'y3NaoAfter'],
      ['hall', 'ume', 'y3UmeAfter'],
      ['hall', 'sora', { soothed: 'y3SoraSoothed', repelled: 'y3SoraRepelled' }],
      ['classroom', 'kiku', 'y3KikuAfter'],
      ['classroom', 'yuki', 'y3YukiAfter'],
      ['shrine', 'priest', 'y3PriestClear'],
    ] as const
  ).map(([zone, npc, dialogue]): LineDef => ({ zone, npc, steps: BACK, dialogue })),
  {
    zone: 'shrine',
    npc: 'priest',
    steps: ['y3Gathering', ...JOURNEY],
    dialogue: 'y3PriestAfter',
  },
  {
    zone: 'outdoor',
    npc: 'kiku',
    steps: ['y3Gathering'],
    dialogue: 'y3KikuGather',
    chat: [
      {
        ask: 'y3KikuAsk',
        replies: [
          { say: 'y3KikuGo', act: 'sealGiven', beat: 'y3SetOff', then: 'y3NaoBag' },
          { say: 'y3KikuNotYet' },
        ],
      },
    ],
  },
];

/** What each says at their place all year, when the moment asks for nothing else. */
const USUAL: readonly LineDef[] = (
  [
    ['outdoor', 'rival', 'y3Ren'],
    ['outdoor', 'keeper', 'y3Tomo'],
    ['house', 'nao', 'y3Nao'],
    ['house', 'caretaker', 'y3Caretaker'],
    ['hall', 'ume', 'y3Ume'],
    ['hall', 'sora', 'y3Sora'],
    ['classroom', 'kiku', 'y3Kiku'],
    ['classroom', 'yuki', 'y3Yuki'],
    ['shrine', 'priest', 'y3Priest'],
  ] as const
).map(([zone, npc, dialogue]) => ({ zone, npc, steps: ALL, dialogue }));

const SCENES: readonly SceneDef[] = [
  // An older save stopped at the school, once the port was behind: the year begins there.
  {
    zone: 'outdoor',
    steps: ['y3Quay'],
    beat: 'y3ToQuay',
    dialogue: 'y3ToQuay',
    skip: 'y3ToQuay',
  },
  { zone: 'port', steps: ['y3Quay'], beat: 'y3Landed', dialogue: 'y3Landed' },
  {
    zone: 'port',
    steps: ['y3Quay'],
    beat: 'y3MetRen',
    dialogue: 'y3RenQuay',
    area: 'quay',
    leaves: { npc: 'rival', by: ['way-out'], speed: 4 },
    then: 'y3RenLeaves',
  },
  { zone: 'outdoor', steps: ['y3Reunion'], beat: 'y3Back', dialogue: 'y3Back' },
  {
    zone: 'outdoor',
    steps: ['y3Edge'],
    beat: 'y3Turned',
    dialogue: 'y3StepIn',
    area: 'mist-in',
    act: 'mistTurns',
    then: 'y3RenShiki',
  },
  {
    zone: 'outdoor',
    steps: ['y3Reveal'],
    beat: 'y3Called',
    dialogue: 'y3TracksAll',
    revealed: 'mist',
    then: 'y3RenCalled',
  },
  { zone: 'woods', steps: ['y3Woods'], beat: 'y3WoodsIn', dialogue: 'y3WoodsIn' },
  { zone: 'woods', steps: ['y3Woods'], beat: 'y3Shapes', dialogue: 'y3Shapes', area: 'mirage' },
  {
    zone: 'woods',
    steps: ['y3Woods'],
    beat: 'y3MirageWoods',
    before: 'mirageWoods',
    dialogue: 'y3YukiSix',
    dark: 'mirage',
    then: 'y3RenSix',
  },
  {
    zone: 'woods',
    steps: ['y3Woods'],
    beat: 'y3Echo',
    before: 'heavySteps',
    dialogue: { soothed: 'y3RenEcho', repelled: 'y3EchoRepelled' },
    area: 'clearing',
  },
  {
    zone: 'woods',
    steps: ['y3Woods'],
    beat: 'y3Crossed',
    dialogue: 'y3OutOfWoods',
    area: 'coast-road',
  },
  {
    zone: 'coast',
    steps: ['y3Coast'],
    beat: 'y3SeaSeen',
    before: 'seaOpens',
    dialogue: 'y3NaoSea',
  },
  {
    zone: 'coast',
    steps: ['y3Coast'],
    beat: 'y3HillShapes',
    dialogue: 'y3ShapesCoast',
    area: 'mirage',
  },
  {
    zone: 'coast',
    steps: ['y3Coast'],
    beat: 'y3MirageCoast',
    before: 'mirageCoast',
    dialogue: 'y3YukiHill',
    dark: 'mirage',
    then: 'y3RenHill',
  },
  {
    zone: 'coast',
    steps: ['y3Coast'],
    beat: 'y3Arrived',
    dialogue: 'y3SmellSmoke',
    area: 'village-road',
  },
  {
    zone: 'village',
    steps: ['y3Toki'],
    beat: 'y3VillageIn',
    dialogue: 'y3VillageIn',
    then: 'y3RenHome',
  },
  {
    zone: 'village',
    steps: ['y3Toki'],
    beat: 'y3MetToki',
    dialogue: 'y3TokiMeets',
    area: 'fire',
    act: 'tokiAnswers',
    skip: 'y3Meal',
  },
  {
    zone: 'tokiHouse',
    steps: ['y3Tale'],
    beat: 'y3TokiTold',
    dialogue: 'y3TokiTale',
    then: 'y3YukiHeard',
  },
  { zone: 'village', steps: ['y3Duel'], beat: 'y3FeastIn', dialogue: 'y3FeastIn' },
  {
    zone: 'village',
    steps: AFTER_FEAST,
    beat: 'y3RenWillGuard',
    dialogue: 'y3ElderAsks',
    act: 'renWillGuard',
  },
  {
    zone: 'village',
    steps: ['y3Tide'],
    beat: 'y3RenStays',
    dialogue: 'y3FireLow',
    area: 'fire',
    met: ['rival'],
    act: 'renTakesFire',
  },
  { zone: 'strand', steps: ['y3Crossing'], beat: 'y3StrandIn', dialogue: 'y3StrandIn' },
  {
    zone: 'strand',
    steps: ['y3Crossing'],
    beat: 'y3SandCrossed',
    dialogue: 'y3SandEnd',
    area: 'hill',
  },
  {
    zone: 'strand',
    steps: ['y3Mirage'],
    beat: 'y3MirageStrand',
    before: 'mirageStrand',
    dialogue: 'y3MirageGone',
    dark: 'hill',
    skip: 'y3MistParts',
  },
  {
    zone: 'strand',
    steps: ['y3Shinro'],
    beat: 'y3HillStarts',
    before: 'hillStarts',
    dialogue: 'y3HillStarts',
  },
  {
    zone: 'strand',
    steps: NIGHT_OVER,
    beat: 'y3NightOver',
    dialogue: { soothed: 'y3NightSoothed', repelled: 'y3NightRepelled' },
    skip: 'y3Dawn',
  },
  {
    zone: 'tokiHouse',
    steps: ['y3Stone'],
    beat: 'y3FirstStone',
    before: 'firstStone',
    dialogue: 'y3YukiKeeps',
  },
  {
    zone: 'outdoor',
    steps: GOING_HOME,
    beat: 'y3HomeAgain',
    dialogue: 'y3HoshiHome',
    then: 'y3MioRuns',
    skip: 'y3HomeAgain',
  },
  {
    zone: 'woods',
    steps: ['y3Lead'],
    beat: 'y3MioLed',
    dialogue: 'y3MioArrives',
    then: 'y3PriestPasses',
    area: 'torii',
    skip: 'y3MioLed',
  },
  // Taken up elsewhere: only this leads back to the port.
  {
    zone: 'outdoor',
    steps: LAST_EVENING,
    beat: 'y3ToPort',
    dialogue: 'y3ToPort',
    skip: 'y3ToPort',
  },
  { zone: 'port', steps: LAST_EVENING, beat: 'y3Lanterns', dialogue: 'y3LanternsIn' },
  {
    zone: 'port',
    steps: LAST_EVENING,
    beat: 'y3Asleep',
    before: 'lanternsReturn',
    dialogue: 'y3YukiNever',
    area: 'pier-end',
    act: 'shikiDreams',
    endsYear: 'year3',
  },
];

const SPOTS: readonly SpotDef[] = [
  { zone: 'outdoor', area: 'line', steps: MISTY, dialogue: 'y3Line' },
  { zone: 'hall', area: 'sealed-door', steps: ALL, dialogue: 'y3Door' },
  { zone: 'hall', area: 'founder', steps: ALL, dialogue: 'y2Founder' },
  { zone: 'tokiHouse', area: 'letters', dialogue: 'y3Letters' },
  {
    zone: 'tokiHouse',
    area: 'bed',
    prompt: 'prompt.sleep',
    steps: ['y3Eve'],
    dialogue: 'y3BedEve',
    beat: 'y3Feast',
    skip: 'y3Feast',
  },
  {
    zone: 'tokiHouse',
    area: 'bed',
    prompt: 'prompt.sleep',
    steps: ['y3Fire'],
    dialogue: 'y3BedTide',
    beat: 'y3TideOut',
    skip: 'y3GreatTide',
  },
];

/** The year's duel, for nothing at all: the first with a whole team (docs/rival.md). */
const DUELS: readonly StoryDuel[] = [
  {
    duel: 'rivalYear3',
    step: 'y3Duel',
    challenge: 'y3RenAsks',
    declined: 'y3RenLater',
    won: 'y3RenWon',
    lost: 'y3RenLost',
    beat: 'y3RenFaced',
    skip: 'y3RenFaced',
  },
];

export const YEAR_3_SKIPS = {
  y3Meal: {
    lines: ['story.skip.tokiBowls', 'story.skip.tokiNight'],
    hour: 10,
    to: { zone: 'village', spawn: 'square' },
  },
  y3Feast: {
    lines: ['story.skip.boatLanterns'],
    hour: 20.4,
    to: { zone: 'village', spawn: 'toki-door' },
  },
  y3RenFaced: {
    lines: ['story.skip.dishes'],
    hour: 22,
    to: { zone: 'village', spawn: 'fire' },
  },
  y3GreatTide: {
    lines: ['story.skip.stillDays', 'story.skip.greatTide', 'story.skip.mistSource'],
    hour: 22.5,
    to: { zone: 'village', spawn: 'toki-door' },
  },
  y3MistParts: {
    lines: ['story.skip.mistParts'],
    hour: 23,
    to: { zone: 'strand', spawn: 'shinro' },
  },
  y3Dawn: {
    lines: ['story.skip.seaBack'],
    hour: 7,
    to: { zone: 'tokiHouse', spawn: 'entrance' },
  },
  y3HomeAgain: { lines: ['story.skip.ownBeds'], hour: 9 },
  y3MioLed: { lines: ['story.skip.dawn'], hour: 9 },
  y3ToQuay: {
    lines: ['story.skip.atThePort'],
    hour: 9,
    to: { zone: 'port', spawn: 'pier' },
  },
  y3ToPort: {
    lines: ['story.skip.lastEvening'],
    hour: 20.6,
    to: { zone: 'port', spawn: 'quay' },
  },
  y3Exam: {
    lines: ['story.skip.endOfSummer'],
    hour: 20.6,
    to: { zone: 'port', spawn: 'quay' },
  },
} as const satisfies Record<string, TimeSkip>;

export const year3: YearDef = {
  season: 'summer',
  steps: YEAR_3,
  sought: SOUGHT,
  nights: [],
  rains: RAINY,
  snows: [],
  mists: MISTS,
  crowds: [],
  // The mist is white, whatever the hour a game is taken up at.
  evenings: {
    y3Quay: { hour: 9, music: 'theme' },
    y3Duel: { hour: 20.4, music: 'theme' },
    y3Tide: { hour: 22.5, music: 'night', lanterns: 0.45 },
    y3Crossing: { hour: 22.5, music: 'night' },
    y3Mirage: { hour: 23, music: 'night' },
    y3Shinro: { hour: 23, music: 'night' },
    y3Lead: { hour: 21, music: 'night' },
    y3Lanterns: { hour: 20.6, music: 'night' },
  },
  garden: {},
  revealHints: ['y3Reveal'],
  lightHints: ['y3Gathering', 'y3Woods', 'y3Coast', 'y3Crossing', 'y3Mirage', 'y3Lead'],
  fieldsOpen: [],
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
