/**
 * Year 5 of the story (docs/year-5.md), on the engine of data/story.ts. Texts are
 * provisional.
 */
import type { StepDef } from '../src/core/story/steps';
import { CEREMONY } from './ceremony';
import type { PropKey } from './maps/props';
import { ART_PALETTE as P } from './palette';
import { FAREWELL } from './farewell';
import { HOUSE_IDS, shikiOf, type HouseId } from './houses';
import type {
  TimeSkip,
  CastDef,
  LineDef,
  SceneDef,
  Sought,
  SpotDef,
  StepId,
  StoryState,
  YearDef,
} from './story';

/** Moments no other part of the save tells. A save keeps these names: never rename one. */
export const YEAR_5_BEATS = [
  /** The quay in blossom, without Ren; the school, where Sensei Hoshi is of the council. */
  'y5Landed',
  'y5Back',
  'y5SeenSensei',
  'y5SeenMio',
  'y5SeenKiku',
  /** Ren, by a guardian who sleeps on. */
  'y5RenVigil',
  /** Kiku's rope, across the courtyard. */
  'y5FirstKnot',
  /** The cherry valley, down to the rope. */
  'y5ValleyIn',
  'y5RopeSeen',
  /** The feast of the flowers: a petal falls in a bowl. */
  'y5FeastIn',
  'y5Petal',
  /** Ren's guardian answers, and goes out: the spring turns. */
  'y5GuardianGone',
  /** The next day, in the rain. */
  'y5RainIn',
  /** The council's book, then the five fragments put together. */
  'y5BookGiven',
  'y5Assembled',
  /** The director owns up, and the school is split by a line of chalk. */
  'y5Confronted',
  'y5SeenShut',
  'y5SeenOpen',
  'y5MioAsked',
  /** The answer given to Mio, that weighs nothing. */
  'y5SideShut',
  'y5SideOpen',
  /** Behind the rope: the silent valley, one who does not wake, one who does, and Sensei Hoshi. */
  'y5RopeUntied',
  'y5SilentIn',
  'y5SmallUntied',
  'y5SecondUntied',
  'y5HoshiTold',
  /** The player bars the torii; in the morning, Ren is gone. */
  'y5RenBarred',
  'y5RenGone',
  /** The night of the parade: the hall shut with tables, Mio at the gate. */
  'y5ShutIn',
  'y5GateGives',
  /** What it leaves, by what became of Miagero. */
  'y5ParadeOver',
  'y5KikuAgain',
  'y5NaoAgain',
  'y5MioAgain',
  /** The old hearth: the one who said no. */
  'y5RenFound',
  'y5StoneUntied',
  'y5StoneRead',
  /** The exam: one of the valley, untied, then walked home. */
  'y5ExamBegun',
  'y5Unbound',
  'y5LedHome',
  'y5ExamPassed',
  /** Those who are left are counted; then the door. */
  'y5Counted',
  'y5Tomorrow',
] as const;

/** Mio, as the spring of the second year left the sleeve. */
const MIO = { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' } as const;

const SCHOOL = ['y5SeenSensei', 'y5SeenMio', 'y5SeenKiku'] as const;
const SIDES = ['y5SeenShut', 'y5SeenOpen', 'y5MioAsked'] as const;
const AGAIN = ['y5KikuAgain', 'y5NaoAgain', 'y5MioAgain'] as const;

export const YEAR_5 = [
  { id: 'y5Quay', done: (s) => s.has('y5Back') },
  { id: 'y5Reunion', done: (s) => SCHOOL.every((beat) => s.has(beat)) },
  { id: 'y5Vigil', done: (s) => s.has('y5RenVigil') },
  { id: 'y5Lesson', done: (s) => s.taught },
  { id: 'y5Knot', done: (s) => s.has('y5FirstKnot') },
  { id: 'y5Valley', done: (s) => s.has('y5RopeSeen') },
  { id: 'y5Catch', done: (s) => s.caught.some((species) => s.wanted.includes(species)) },
  { id: 'y5Feast', done: (s) => s.has('y5Petal') },
  { id: 'y5Guardian', done: (s) => s.has('y5GuardianGone') },
  { id: 'y5Register', done: (s) => s.has('y5BookGiven') },
  { id: 'y5Assemble', done: (s) => s.has('y5Assembled') },
  { id: 'y5Truth', done: (s) => s.has('y5Confronted') },
  { id: 'y5Chalk', done: (s) => SIDES.every((beat) => s.has(beat)) },
  { id: 'y5Rope', done: (s) => s.has('y5RopeUntied') },
  { id: 'y5Silent', done: (s) => s.has('y5HoshiTold') },
  { id: 'y5Duel', done: (s) => s.has('y5RenBarred') },
  { id: 'y5Barricade', done: (s) => s.has('y5GateGives') },
  { id: 'y5Parade', done: (s) => s.climaxOver },
  { id: 'y5After', done: (s) => AGAIN.every((beat) => s.has(beat)) },
  { id: 'y5Hearth', done: (s) => s.has('y5StoneRead') },
  { id: 'y5Species', done: (s) => s.wanted.every((species) => s.caught.includes(species)) },
  { id: 'y5Exam', done: (s) => s.has('y5ExamBegun') },
  { id: 'y5Unbind', done: (s) => s.has('y5Unbound') },
  { id: 'y5Home', done: (s) => s.has('y5ExamPassed') },
  { id: 'y5Count', done: (s) => s.has('y5Counted') },
  /** The door: it ends the year. */
  { id: 'y5Door', done: () => false },
] as const satisfies readonly StepDef<string, StoryState>[];

const SOUGHT: Readonly<Partial<Record<StepId, Sought>>> = {
  y5Reunion: { beats: SCHOOL },
  y5Chalk: { beats: SIDES, done: 'y5SoraBirds' },
  y5After: { beats: AGAIN },
  // Once he is found, there is still the rope, then what it hid.
  y5Hearth: { beats: ['y5RenFound', 'y5StoneUntied', 'y5StoneRead'], inOrder: true },
};

const ALL: readonly StepId[] = YEAR_5.map((step) => step.id);
/** The steps from this one up to that one, left out. */
const between = (first: StepId, end: StepId): readonly StepId[] =>
  ALL.slice(ALL.indexOf(first), ALL.indexOf(end));

/** From then on, one of the three is missing. */
const GONE = ALL.slice(ALL.indexOf('y5Guardian') + 1);
/** Under the rain, until the rope is untied: Ren stays by the empty place. */
const MOURNING = between('y5Guardian', 'y5Rope').slice(1);
/** He sleeps until his last evening; Ren leaves his side for one meal. */
const TO_THE_END = [...between('y5Quay', 'y5Guardian'), 'y5Guardian' as const];
const BY_HIM = TO_THE_END.filter((step) => step !== 'y5Feast');
/** Kiku in the courtyard, a rope strung beside her. */
const LESSON = ['y5Lesson', 'y5Knot'] as const satisfies readonly StepId[];
/** Under the cherry trees, everyone at one table. */
/** Sensei Hoshi is by it on the first day. */
const AT_ROPE = ['y5Valley', 'y5Catch'] as const satisfies readonly StepId[];
/** Behind it, with his rake; then nobody sees him again. */
const RAKING = ALL.slice(ALL.indexOf('y5Silent'));
/** Back from the old hearth, but not really: he sleeps at the shrine, by the coat. */
const HALF_BACK = ALL.slice(ALL.indexOf('y5Hearth') + 1);
/** The night of the parade: everyone in the great hall, but the one at the gate. */
const SHUT_IN = ['y5Barricade', 'y5Parade'] as const satisfies readonly StepId[];
/** From the next day on, with what it took. */
const LATE = ALL.slice(ALL.indexOf('y5After'));
/** The exam: Kiku by the one who was forgotten, then Tomo by its burrow. */
const EXAM = ['y5Exam', 'y5Unbind', 'y5Home'] as const satisfies readonly StepId[];
/** The last meal, half of them there. */
const MEAL = ['y5Count'] as const satisfies readonly StepId[];
/** That night, before the door: it ends the year. */
const LAST_NIGHT = ['y5Door'] as const satisfies readonly StepId[];
/** The rope across the valley. */
const ROPED = between('y5Quay', 'y5Silent');
const FEAST = ['y5Feast'] as const satisfies readonly StepId[];
/** Mio is where one finds them on any other day. */
const AT_SCHOOL = ALL.filter((step) => step !== 'y5Quay' && step !== 'y5Feast');

const LINES: readonly LineDef[] = [
  {
    zone: 'valley',
    npc: 'sensei',
    steps: ['y5Valley'],
    until: 'y5RopeSeen',
    beat: 'y5RopeSeen',
    dialogue: 'y5RopeHoshi',
    chat: [{ ask: 'y5RopeWorks', replies: [{ say: 'y5RopeWall' }, { say: 'y5RopeThanks' }] }],
  },
  {
    zone: 'outdoor',
    npc: 'sensei',
    steps: ['y5Reunion'],
    until: 'y5SeenSensei',
    beat: 'y5SeenSensei',
    dialogue: 'y5HoshiCouncil',
    chat: [{ ask: 'y5Applaud', replies: [{ say: 'y5Applauded' }, { say: 'y5KikuClaps' }] }],
  },
  {
    zone: 'outdoor',
    npc: 'mio',
    steps: ['y5Reunion'],
    until: 'y5SeenMio',
    beat: 'y5SeenMio',
    dialogue: 'y5MioBack',
  },
  {
    zone: 'classroom',
    npc: 'kiku',
    steps: ['y5Reunion'],
    until: 'y5SeenKiku',
    beat: 'y5SeenKiku',
    dialogue: 'y5KikuBack',
  },
  {
    zone: 'shrine',
    npc: 'rival',
    steps: ['y5Vigil'],
    until: 'y5RenVigil',
    beat: 'y5RenVigil',
    dialogue: 'y5RenVigil',
    chat: [{ ask: 'y5VigilAsk', replies: [{ say: 'y5VigilSleep' }, { say: 'y5VigilSit' }] }],
  },
];

/** Which way Ren looks at his guardian: a cherry tree hides the fox's other side. */
const SIDE = { ardemont: 'left', sagemer: 'right', sylvegarde: 'right' } as const;

/** The three guardians, one of them asleep: beside him, Ren and the young one. */
const WATCH: readonly CastDef[] = HOUSE_IDS.flatMap((house): CastDef[] => {
  const { npc, sheet } = CEREMONY.guardians[house];
  const his = { zone: CEREMONY.zone, steps: BY_HIM, rivalOf: house } as const;
  return [
    ...HOUSE_IDS.map((rivalOf): CastDef => ({
      zone: CEREMONY.zone,
      npc,
      point: `court-${house}`,
      steps: TO_THE_END,
      rivalOf,
      sheet: rivalOf === house ? FAREWELL.ways[house].sheet : sheet,
      facing: 'down',
      dialogue: rivalOf === house ? 'y5RenGuardianSleeps' : 'y5OtherGuardian',
    })),
    {
      ...his,
      npc: 'rival',
      point: `vigil-${house}`,
      sheet: 'ren',
      facing: SIDE[house],
      dialogue: 'y5RenStays',
    },
    {
      ...his,
      npc: 'renShiki',
      point: `vigil-shiki-${house}`,
      sheet: shikiOf(house),
      facing: 'left',
      dialogue: 'y5RenShiki',
    },
  ];
});

/** His evening, then his place: what Ren left there, and who stays by it. */
const EMPTY = HOUSE_IDS.flatMap((house): CastDef[] => {
  const his = { zone: CEREMONY.zone, steps: MOURNING, rivalOf: house } as const;
  return [
    // The two others are awake.
    ...HOUSE_IDS.filter((other) => other !== house).map((other): CastDef => ({
      zone: CEREMONY.zone,
      npc: CEREMONY.guardians[other].npc,
      point: `court-${other}`,
      steps: GONE,
      rivalOf: house,
      sheet: CEREMONY.guardians[other].sheet,
      facing: 'down',
      dialogue: 'y5OtherAwake',
    })),
    {
      ...his,
      npc: 'rival',
      point: `vigil-${house}`,
      sheet: 'ren',
      facing: SIDE[house],
      dialogue: 'y5RenEmpty',
    },
    {
      ...his,
      npc: 'renShiki',
      point: `vigil-shiki-${house}`,
      sheet: shikiOf(house),
      facing: 'left',
      dialogue: 'y5RenShikiEmpty',
    },
  ];
});

/** Who sits where at the feast of the flowers. */
const TABLE: readonly CastDef[] = [
  ...(
    [
      ['ume', 'ume', 'ume', 'down', 'y5FeastUme'],
      ['toki', 'toki', 'toki', 'down', 'y5FeastToki'],
      ['nao', 'nao', 'nao', 'down', 'y5FeastNao'],
      ['kiku', 'kiku', 'kiku', 'down', 'y5FeastKiku'],
      ['yuki', 'yuki', 'yuki', 'down', 'y5FeastYuki'],
      ['sensei', 'sensei', 'sensei', 'left', 'y5FeastHoshi'],
      ['priest', 'priest', 'priest', 'left', 'y5FeastPriest'],
      ['keeper', 'keeper', 'keeper', 'right', 'y5FeastTomo'],
      ['sora', 'sora', 'sora', 'right', 'y5FeastSora'],
      ['mio', 'mio', MIO, 'up', 'y5FeastMio'],
      ['rival', 'ren', 'ren', 'up', 'y5FeastRen'],
    ] as const
  ).map(([npc, seat, sheet, facing, dialogue]): CastDef => ({
    zone: 'outdoor',
    npc,
    point: `flowers-${seat}`,
    steps: FEAST,
    sheet,
    facing,
    dialogue,
  })),
  ...HOUSE_IDS.map((rivalOf): CastDef => ({
    zone: 'outdoor',
    npc: 'renShiki',
    point: 'flowers-shiki',
    steps: FEAST,
    rivalOf,
    sheet: shikiOf(rivalOf),
    facing: 'up',
    dialogue: 'y5FeastShiki',
  })),
  {
    zone: 'outdoor',
    npc: 'mioHayute',
    point: 'flowers-mioHayute',
    steps: FEAST,
    after: 'y2MioBind',
    sheet: 'hayute',
    facing: 'right',
    dialogue: 'y5FeastMioHayute',
  },
];

const SCENES: readonly SceneDef[] = [
  {
    zone: 'valley',
    steps: ALL.slice(ALL.indexOf('y5Valley')),
    beat: 'y5ValleyIn',
    dialogue: 'y5ValleyIn',
  },
  { zone: 'port', steps: ['y5Quay'], beat: 'y5Landed', dialogue: 'y5Landed' },
  // An older save stopped at the school plays it too: the year begins there.
  { zone: 'outdoor', steps: ['y5Quay'], beat: 'y5Back', dialogue: 'y5Back' },
  { zone: 'outdoor', steps: FEAST, beat: 'y5FeastIn', dialogue: 'y5FeastIn' },
  {
    zone: 'outdoor',
    steps: FEAST,
    beat: 'y5Petal',
    dialogue: 'y5Seated',
    area: 'flowers-seat',
    act: 'petalFalls',
    skip: 'y5ToShrine',
  },
  {
    zone: CEREMONY.zone,
    steps: ['y5Guardian'],
    beat: 'y5GuardianGone',
    dialogue: 'y5GuardianNight',
    area: 'court',
    act: 'guardianGoes',
    skip: 'y5Rain',
  },
  // Kiku comes to them, at Yuki's table.
  {
    zone: 'classroom',
    steps: ['y5Register'],
    beat: 'y5BookGiven',
    dialogue: 'y5AtTheTable',
    enters: { npc: 'kiku', by: ['board-kiku', 'table-kiku'], speed: 2.4 },
    act: 'bookGiven',
  },
  {
    zone: 'classroom',
    steps: ['y5Assemble'],
    beat: 'y5Assembled',
    dialogue: 'y5PenReady',
    asked: 'yuki',
    act: 'truthAssembled',
    skip: 'y5ToHall',
  },
  // Behind the rope.
  {
    zone: 'valley',
    steps: ['y5Silent'],
    beat: 'y5SilentIn',
    dialogue: 'y5SilentIn',
    area: 'silent-in',
  },
  {
    zone: 'valley',
    steps: ['y5Silent'],
    beat: 'y5SmallUntied',
    dialogue: 'y5SmallThere',
    area: 'silent-front',
    act: 'smallUntied',
  },
  {
    zone: 'valley',
    steps: ['y5Silent'],
    beat: 'y5HoshiTold',
    dialogue: 'y5SecondThere',
    area: 'silent-deep',
    act: 'hoshiProposes',
    skip: 'y5NightFalls',
  },
  // The other way round: this time the player bars the torii.
  {
    zone: 'outdoor',
    steps: ['y5Duel'],
    beat: 'y5RenBarred',
    dialogue: 'y5ToriiFirst',
    area: 'torii-bar',
    act: 'barsTheWay',
    skip: 'y5RenLeft',
  },
  // The night of the parade.
  { zone: 'hall', steps: ['y5Barricade'], beat: 'y5ShutIn', dialogue: 'y5ShutIn' },
  {
    zone: 'outdoor',
    steps: ['y5Barricade'],
    beat: 'y5GateGives',
    dialogue: 'y5GateReached',
    area: 'gate-front',
    met: ['mio'],
    act: 'gateGives',
    skip: 'y5GateDown',
  },
  {
    zone: 'outdoor',
    steps: ['y5After'],
    beat: 'y5ParadeOver',
    dialogue: { soothed: 'y5StepAside', repelled: 'y5DrawLine' },
    act: 'paradeGoes',
    skip: 'y5NextDay',
  },
  // The old hearth: what was tied under the third figure.
  {
    zone: 'hearth',
    steps: ['y5Hearth'],
    beat: 'y5RenFound',
    dialogue: 'y5RenFound',
    area: 'hearth-rises',
    met: ['rival'],
  },
  {
    zone: 'hearth',
    steps: ['y5Hearth'],
    beat: 'y5StoneRead',
    dialogue: 'y5RefusalWords',
    revealed: 'refusal',
    act: 'renReads',
    skip: 'y5RenHalfBack',
  },
  // The exam: neither a fight nor a capture.
  {
    zone: 'outdoor',
    steps: ['y5Unbind'],
    beat: 'y5Unbound',
    dialogue: 'y5LostThere',
    area: 'lost-front',
    act: 'lostUntied',
  },
  {
    zone: 'outdoor',
    steps: ['y5Home'],
    beat: 'y5ExamPassed',
    dialogue: 'y5BurrowReached',
    area: 'burrow-near',
    act: 'notItsHome',
    skip: 'y5ExamOver',
  },
  {
    zone: 'hall',
    steps: MEAL,
    beat: 'y5Counted',
    dialogue: 'y5CountStarts',
    act: 'kikuCounts',
    skip: 'y5LastNight',
  },
  {
    zone: 'hall',
    steps: LAST_NIGHT,
    beat: 'y5Tomorrow',
    dialogue: 'y5DoorListens',
    area: 'door-near',
    act: 'shikiLies',
    endsYear: 'year5',
  },
  // Read out before everyone; the next morning, someone has drawn a line.
  {
    zone: 'hall',
    steps: ['y5Truth'],
    beat: 'y5Confronted',
    dialogue: 'y5ReadOut',
    area: 'truth',
    act: 'directorOwns',
    skip: 'y5Chalk',
  },
];

/** Kiku, by Yuki's table with the council's book: clear of the way in between the desks. */
const AT_THE_TABLE: CastDef = {
  zone: 'classroom',
  npc: 'kiku',
  point: 'table-kiku',
  steps: ['y5Assemble'],
  sheet: 'kiku',
  facing: 'left',
  dialogue: 'y5KikuWaits',
};

const AFTER_CHALK = between('y5Chalk', 'y5Barricade');

/** The great hall, from the truth on: those who would shut the door again, those who say never again. */
const SPLIT = between('y5Truth', 'y5Barricade');
const TWO_SIDES: readonly CastDef[] = [
  ...(
    [
      [
        'caretaker',
        'right',
        { beat: 'y5SeenOpen', yes: 'y5CaretakerHears', no: 'y5CaretakerSays' },
      ],
      ['elder', 'right', 'y5ElderShut'],
      ['priest', 'right', 'y5PriestShut'],
      ['fisher', 'right', 'y5FisherShut'],
      ['kidBlue', 'right', 'y5KidShut'],
      ['kidRose', 'right', 'y5KidRoseShut'],
      ['keeper', 'left', 'y5TomoOpen'],
      ['sora', 'left', 'y5SoraOpen'],
    ] as const
  ).map(([npc, facing, dialogue]): CastDef => ({
    zone: 'hall',
    npc,
    point: `chalk-${npc}`,
    steps: SPLIT,
    sheet: npc,
    facing,
    dialogue,
  })),
  ...(
    [
      ['kiku', 'truth-kiku', 'up', ['y5Truth'], 'y5HallWaits'],
      ['yuki', 'truth-yuki', 'up', ['y5Truth'], 'y5HallWaits'],
      ['nao', 'truth-nao', 'left', ['y5Truth'], 'y5HallWaits'],
      ['mio', 'chalk-mio', 'up', SPLIT, 'y5MioTable'],
      ['kiku', 'chalk-kiku', 'left', AFTER_CHALK, 'y5KikuHears'],
      ['yuki', 'chalk-yuki', 'left', AFTER_CHALK, 'y5YukiOpen'],
      ['nao', 'chalk-nao', 'down', AFTER_CHALK, 'y5NaoTable'],
      ['director', 'chalk-director', 'down', SPLIT, 'y5DirectorLine'],
    ] as const
  ).map(([npc, point, facing, steps, dialogue]): CastDef => ({
    zone: 'hall',
    npc,
    point,
    steps,
    sheet: npc === 'mio' ? MIO : npc,
    facing,
    dialogue,
  })),
];

/** Once the book is on the table: said before the rain's. */
const BOOK: readonly LineDef[] = [
  // Words nobody dares carry across the line: whoever is spoken to first gives one, the other answers.
  {
    zone: 'hall',
    npc: 'caretaker',
    steps: ['y5Chalk'],
    until: 'y5SeenShut',
    beat: 'y5SeenShut',
    dialogue: { beat: 'y5SeenOpen', yes: 'y5CaretakerAnswers', no: 'y5CaretakerAsks' },
  },
  {
    zone: 'hall',
    npc: 'kiku',
    steps: ['y5Chalk'],
    until: 'y5SeenOpen',
    beat: 'y5SeenOpen',
    dialogue: { beat: 'y5SeenShut', yes: 'y5KikuAnswers', no: 'y5KikuAsks' },
  },
  {
    zone: 'hall',
    npc: 'mio',
    steps: ['y5Chalk'],
    until: 'y5MioAsked',
    beat: 'y5MioAsked',
    dialogue: 'y5MioSide',
    chat: [
      {
        ask: 'y5MioAsks',
        replies: [
          { say: 'y5MioShut', beat: 'y5SideShut' },
          { say: 'y5MioOpen', beat: 'y5SideOpen' },
          { say: 'y5MioNone' },
        ],
      },
    ],
  },
  { zone: 'shrine', npc: 'rival', steps: between('y5Chalk', 'y5Rope'), dialogue: 'y5RenOfHim' },
];

/** Once it rains: said instead of what they usually say. */
const RAIN: readonly LineDef[] = (
  [
    ['outdoor', 'sensei', 'y5RainHoshi'],
    ['outdoor', 'keeper', 'y5RainTomo'],
    ['outdoor', 'mio', 'y5RainMio'],
    ['house', 'nao', 'y5RainNao'],
    ['house', 'caretaker', 'y5RainCaretaker'],
    ['hall', 'ume', 'y5RainUme'],
    ['hall', 'sora', 'y5RainSora'],
    ['classroom', 'kiku', 'y5RainKiku'],
    ['classroom', 'yuki', 'y5RainYuki'],
    ['shrine', 'priest', 'y5RainPriest'],
  ] as const
).map(([zone, npc, dialogue]) => ({ zone, npc, steps: MOURNING, dialogue }));

/** Kiku's half of the exam, asked in the courtyard. */
const EXAM_LINES: readonly LineDef[] = [
  { zone: 'classroom', npc: 'kiku', steps: ['y5Species'], dialogue: 'y5KikuAsked' },
  {
    zone: 'outdoor',
    npc: 'kiku',
    steps: ['y5Exam'],
    dialogue: 'y5KikuExam',
    chat: [
      {
        ask: 'y5KikuExamAsk',
        replies: [{ say: 'y5KikuExamGo', beat: 'y5ExamBegun' }, { say: 'y5KikuExamLater' }],
      },
    ],
  },
  { zone: 'outdoor', npc: 'kiku', steps: ['y5Unbind'], dialogue: 'y5KikuExamGo' },
];

/** The day after the parade: what is left, and who. */
const NEXT_DAY: readonly LineDef[] = [
  ...(
    [
      ['classroom', 'kiku', 'y5KikuAgain', { soothed: 'y5KikuPassed', repelled: 'y5KikuBroke' }],
      ['house', 'nao', 'y5NaoAgain', { soothed: 'y5NaoPassed', repelled: 'y5NaoBroke' }],
      ['outdoor', 'mio', 'y5MioAgain', { soothed: 'y5MioPassed', repelled: 'y5MioBroke' }],
    ] as const
  ).map(([zone, npc, beat, dialogue]): LineDef => ({
    zone,
    npc,
    steps: ['y5After'],
    until: beat,
    beat,
    dialogue,
  })),
  ...(
    [
      ['house', 'nao', 'y5RenBowl', HALF_BACK],
      ['outdoor', 'mio', 'y5RenNoJoke', HALF_BACK],
      ['classroom', 'kiku', 'y5LateKiku'],
      ['house', 'nao', 'y5LateNao'],
      ['outdoor', 'mio', 'y5LateMio'],
      ['classroom', 'yuki', 'y5LateYuki'],
      ['outdoor', 'keeper', 'y5LateTomo'],
      ['hall', 'ume', 'y5LateUme'],
      ['hall', 'sora', 'y5LateSora'],
      ['shrine', 'priest', 'y5LatePriest'],
    ] as const
  ).map(([zone, npc, dialogue, steps = LATE]): LineDef => ({ zone, npc, steps, dialogue })),
];

const USUAL: readonly LineDef[] = (
  [
    ['outdoor', 'sensei', 'y5Sensei'],
    ['outdoor', 'rival', 'y5Ren'],
    ['outdoor', 'keeper', 'y5Tomo'],
    ['house', 'nao', 'y5Nao'],
    ['house', 'caretaker', 'y5Caretaker'],
    ['hall', 'ume', 'y5Ume'],
    ['hall', 'sora', 'y5Sora'],
    ['classroom', 'kiku', 'y5Kiku'],
    ['classroom', 'yuki', 'y5Yuki'],
    ['shrine', 'priest', 'y5Priest'],
    // The village is lived in again: higher up, or where it was.
    ['village', 'toki', { soothed: 'y5TokiHigher', repelled: 'y5TokiSame' }],
    ['village', 'elder', 'y5Elder'],
    ['village', 'fisher', 'y5Fisher'],
  ] as const
).map(([zone, npc, dialogue]) => ({ zone, npc, steps: ALL, dialogue }));

/** The column he lay in, at the shrine. */
const COAT = { ardemont: 6, sagemer: 11, sylvegarde: 16 } as const satisfies Record<
  HouseId,
  number
>;

/** The figure of each house, among the three at the old hearth. */
const MOSS = {
  ardemont: 'mossRopeFox',
  sagemer: 'mossRopeKappa',
  sylvegarde: 'mossRopeBamboo',
} as const satisfies Record<HouseId, PropKey>;

const SPOTS: readonly SpotDef[] = [
  {
    zone: 'hearth',
    area: 'hearth-figures',
    steps: ['y5Hearth'],
    knot: true,
    beat: 'y5StoneUntied',
    dialogue: 'y5MossOpens',
  },
  ...HOUSE_IDS.map((rivalOf): SpotDef => ({
    zone: CEREMONY.zone,
    area: `court-${rivalOf}`,
    steps: GONE,
    rivalOf,
    dialogue: 'y5EmptyPlace',
  })),
  { zone: 'valley', area: 'rope', steps: between('y5Catch', 'y5Rope'), dialogue: 'y5RopeNew' },
  {
    zone: 'valley',
    area: 'rope',
    steps: ['y5Rope'],
    knot: true,
    beat: 'y5RopeUntied',
    dialogue: 'y5RopeOpens',
  },
  {
    zone: 'outdoor',
    area: 'lesson-knot',
    steps: ['y5Knot'],
    knot: true,
    prompt: 'prompt.untie',
    dialogue: 'y5KnotOpen',
    beat: 'y5FirstKnot',
  },
  { zone: 'hall', area: 'sealed-door', steps: ALL, dialogue: 'y3Door' },
  { zone: 'hall', area: 'founder', steps: ALL, dialogue: 'y2Founder' },
];

export const year5: YearDef = {
  season: 'spring',
  turn: { beat: 'y5GuardianGone', season: 'lateSpring', rains: true },
  steps: YEAR_5,
  sought: SOUGHT,
  nights: [...SHUT_IN],
  rains: [],
  snows: [],
  mists: [],
  crowds: [
    // As far as one sees, until Sensei Hoshi takes them away.
    {
      zone: 'valley',
      steps: between('y5Rope', 'y5After'),
      areas: ['silent-west', 'silent-east'],
      facing: 'down',
      mood: 'ranks',
      apart: [
        { area: 'silent-small', kind: 'hayute' },
        { area: 'silent-second', kind: 'tsuzumo' },
      ],
    },
    // Forgotten in the flight, its ofuda on.
    {
      zone: 'outdoor',
      steps: ['y5Exam', 'y5Unbind'],
      areas: [],
      facing: 'down',
      mood: 'ranks',
      apart: [{ area: 'lost-one', kind: 'tsuzumo' }],
    },
    // The parade: through the gate, then as the player let it.
    {
      zone: 'outdoor',
      steps: ['y5Parade'],
      areas: ['parade-road'],
      facing: 'up',
      mood: { march: 150 },
    },
    {
      zone: 'outdoor',
      steps: ['y5After'],
      areas: ['court-road'],
      facing: 'right',
      mood: { march: 260 },
      ending: 'soothed',
      until: 'y5ParadeOver',
    },
    {
      zone: 'outdoor',
      steps: ['y5After'],
      areas: ['court-road'],
      facing: 'left',
      mood: { march: 260 },
      ending: 'repelled',
      until: 'y5ParadeOver',
    },
  ],
  evenings: {
    // Off the boat in the morning; the feast lasts as long as the light.
    y5Quay: { hour: 9, music: 'theme' },
    y5Feast: { hour: 18.4, music: 'theme' },
    // The school's air on a flute, that stops in the middle of a phrase.
    y5Guardian: { hour: 20.3, music: 'farewell' },
    // Its drum, far off, then nearer than anything.
    y5Barricade: { hour: 21, music: 'paradeFar', level: 0.45, deserted: true },
    y5Parade: { hour: 21.4, music: 'paradeFar', lanterns: 0.1, deserted: true },
    // The courtyard is left to the one that was forgotten.
    y5Exam: { hour: 15.5, music: 'theme', deserted: true },
    y5Unbind: { hour: 15.5, music: 'theme', deserted: true },
    y5Home: { hour: 15.5, music: 'theme', deserted: true },
    y5Count: { hour: 19.4, music: 'night', deserted: true },
    y5Door: { hour: 22.4, music: 'night', deserted: true, dark: P.indigo[2] },
  },
  garden: {},
  revealHints: [],
  lightHints: [],
  // The way to the old path.
  fieldsOpen: ['y5Hearth'],
  decor: [
    { zone: 'hall', steps: ALL, props: [['founderScreen', 13, 4]] },
    // Nao's table, right on the chalk.
    {
      zone: 'hall',
      steps: AFTER_CHALK,
      props: [
        ['chalkLine', 9, 11],
        ['mealTable', 8, 9],
      ],
    },
    {
      zone: 'outdoor',
      steps: FEAST,
      props: [
        ['mealTable', 8, 15],
        ['mealTable', 11, 15],
        ['paperLantern', 6, 13],
        ['paperLantern', 15, 13],
        ['barrel', 4, 16],
      ],
    },
    {
      zone: 'outdoor',
      steps: LESSON,
      props: [['ofudaRope', 25, 8]],
      barrier: true,
    },
    ...HOUSE_IDS.map((rivalOf) => ({
      zone: CEREMONY.zone,
      steps: GONE,
      rivalOf,
      props: [['renCoat', COAT[rivalOf], 4]] as const,
    })),
    // The night of the parade: what shuts the gate, then what is left of it.
    {
      zone: 'hall',
      steps: SHUT_IN,
      without: 'mealTable',
      props: [
        ['mealTable', 6, 11],
        ['mealTable', 10, 11],
        ['mealTable', 13, 11],
        ['mealTable', 13, 5],
      ],
    },
    { zone: 'outdoor', steps: ['y5Barricade'], props: [['barredGate', 20, 27]] },
    { zone: 'outdoor', steps: ['y5Parade', ...LATE], props: [['fallenGate', 20, 27]] },
    {
      zone: 'outdoor',
      steps: ['y5After'],
      props: [6, 9, 12, 15, 18, 21, 24, 27, 30].map((x) => ['ofudaRope', x, 12] as const),
      ending: 'repelled',
      until: 'y5ParadeOver',
    },
    // What each way cost, there to be seen for the rest of the year.
    {
      zone: 'outdoor',
      steps: LATE,
      props: [['fallenWing', 21, 7]],
      ending: 'soothed',
      after: 'y5ParadeOver',
    },
    {
      zone: 'outdoor',
      steps: LATE,
      props: [
        ['strawMats', 13, 12],
        ['strawMats', 23, 13],
        ['strawMats', 27, 12],
      ],
      ending: 'repelled',
      after: 'y5ParadeOver',
    },
    { zone: 'outdoor', steps: LATE, props: [['burrow', 2, 19]] },
    // Under the figure of his house, what was taken for moss.
    { zone: 'hearth', steps: ALL, props: [['oldHearth', 13, 9]] },
    ...HOUSE_IDS.map((rivalOf) => ({
      zone: 'hearth' as const,
      steps: ['y5Hearth'] as const,
      rivalOf,
      props: [[MOSS[rivalOf], 19, 12]] as const,
      until: 'y5StoneUntied' as const,
    })),
    // Sensei Hoshi's rope, until it is untied.
    {
      zone: 'valley',
      steps: ROPED,
      props: [['ofudaRope', 23, 22]],
      barrier: true,
    },
    // What the years before left: Yurazu under his stone, Toki's fire.
    {
      zone: 'pass',
      steps: ALL,
      props: [
        ['splitStone', 14, 8],
        ['yurazuDeep', 19, 9],
      ],
      ending: 'soothed',
      of: 'year4',
    },
    {
      zone: 'pass',
      steps: ALL,
      props: [['nailStone', 14, 8]],
      ending: 'repelled',
      of: 'year4',
    },
    { zone: 'village', steps: ALL, props: [['coastFire', 27, 14]], ending: 'soothed', of: 'year3' },
    {
      zone: 'village',
      steps: ALL,
      props: [['coastHearth', 27, 14]],
      ending: 'repelled',
      of: 'year3',
    },
  ],
  companions: [
    { npc: 'lostOne', sheet: 'tsuzumo', steps: ['y5Home'], dialogue: 'y5LostLooks' },
    { npc: 'rival', sheet: 'ren', steps: ['y5Silent'], dialogue: 'y5RenInRanks' },
  ],
  // The spring tides bare the strand again: nobody goes astray there any more.
  heldWays: [
    { zone: 'strand', to: 'strand', steps: ALL, dialogue: 'y3OnlySea' },
    {
      zone: 'outdoor',
      to: 'valley',
      steps: between('y5Quay', 'y5Valley'),
      dialogue: 'y5ValleyLater',
    },
    // Nobody leaves the school that night, nor walks into the parade.
    ...(['fields', 'valley', 'pass', 'shrine'] as const).map((to) => ({
      zone: 'outdoor' as const,
      to,
      steps: SHUT_IN,
      dialogue: 'y5NobodyOut' as const,
    })),
    {
      zone: 'outdoor',
      to: { area: 'parade-line' },
      steps: ['y5Parade'],
      dialogue: 'y5TooMany',
    },
    // He comes by there: it is no use going any further.
    { zone: 'outdoor', to: 'shrine', steps: ['y5Duel'], dialogue: 'y5WaitHere' },
  ],
  cast: [
    ...(
      [
        ['mio', MIO, 'down', 'y5MioQuay'],
        ['kidRose', 'kidRose', 'left', 'y5KidQuay'],
        ['fisher', 'fisher', 'right', 'y5FisherQuay'],
      ] as const
    ).map(([npc, sheet, facing, dialogue]): CastDef => ({
      zone: 'port',
      npc,
      point: `quay-${npc}`,
      steps: ['y5Quay'],
      sheet,
      facing,
      dialogue,
    })),
    {
      zone: 'outdoor',
      npc: 'kiku',
      point: 'roofs-kiku',
      steps: LESSON,
      sheet: 'kiku',
      facing: 'down',
      dialogue: 'y5KikuKnot',
      works: true,
    },
    {
      zone: 'valley',
      npc: 'sensei',
      point: 'rope-sensei',
      steps: AT_ROPE,
      sheet: 'sensei',
      facing: 'up',
      dialogue: 'y5RopeStill',
    },
    ...WATCH,
    ...EMPTY,
    AT_THE_TABLE,
    ...TWO_SIDES,
    {
      zone: 'valley',
      npc: 'rival',
      point: 'rope-ren',
      steps: ['y5Rope'],
      sheet: 'ren',
      facing: 'right',
      dialogue: 'y5RenAtRope',
    },
    ...(
      [
        ['caretaker', 'chalk-caretaker', 'right', 'y5ShutCaretaker'],
        ['priest', 'chalk-priest', 'right', 'y5ShutPriest'],
        ['fisher', 'chalk-fisher', 'right', 'y5ShutFisher'],
        ['kidBlue', 'chalk-kidBlue', 'right', 'y5ShutKids'],
        ['kidRose', 'shut-kidRose', 'left', 'y5ShutKidRose'],
        ['nao', 'chalk-nao', 'down', 'y5ShutNao'],
        ['kiku', 'chalk-kiku', 'left', 'y5ShutKiku'],
        ['yuki', 'chalk-yuki', 'left', 'y5ShutYuki'],
        ['keeper', 'chalk-keeper', 'left', 'y5ShutTomo'],
        ['sora', 'chalk-sora', 'left', 'y5ShutSora'],
      ] as const
    ).map(([npc, point, facing, dialogue]): CastDef => ({
      zone: 'hall',
      npc,
      point,
      steps: SHUT_IN,
      sheet: npc,
      facing,
      dialogue,
    })),
    // Mio, at the gate, in Ren's place.
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'gate-watch',
      steps: ['y5Barricade'],
      sheet: MIO,
      facing: 'down',
      dialogue: 'y5MioAlone',
    },
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'parade-mio',
      steps: ['y5Parade'],
      sheet: MIO,
      facing: 'down',
      dialogue: 'y5MioBehind',
    },
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'parade-mio-court',
      steps: ['y5After'],
      until: 'y5ParadeOver',
      sheet: MIO,
      facing: 'down',
      dialogue: 'y5MioBehind',
    },
    {
      zone: 'outdoor',
      npc: 'miagero',
      point: 'parade-head',
      steps: ['y5Parade'],
      sheet: 'miageroTall',
      facing: 'down',
      dialogue: 'y5MiageroMeet',
    },
    {
      zone: 'outdoor',
      npc: 'toki',
      point: 'after-toki',
      steps: ['y5After'],
      after: 'y5ParadeOver',
      sheet: 'toki',
      facing: 'down',
      dialogue: 'y5TokiBasket',
    },
    {
      zone: 'hearth',
      npc: 'rival',
      point: 'statue-ren',
      steps: ['y5Hearth'],
      sheet: 'ren',
      facing: 'right',
      dialogue: { beat: 'y5StoneUntied', yes: 'y5RenUnderIt', no: 'y5RenAtHearth' },
    },
    ...HOUSE_IDS.flatMap((rivalOf): CastDef[] => [
      {
        zone: 'hearth',
        npc: 'renShiki',
        point: 'statue-shiki',
        steps: ['y5Hearth'],
        rivalOf,
        sheet: shikiOf(rivalOf),
        facing: 'up',
        dialogue: 'y5RenShiki',
      },
      {
        zone: CEREMONY.zone,
        npc: 'rival',
        point: `vigil-${rivalOf}`,
        steps: HALF_BACK,
        rivalOf,
        sheet: 'ren',
        facing: SIDE[rivalOf],
        dialogue: 'y5RenIsHere',
      },
      {
        zone: CEREMONY.zone,
        npc: 'renShiki',
        point: `vigil-shiki-${rivalOf}`,
        steps: HALF_BACK,
        rivalOf,
        sheet: shikiOf(rivalOf),
        facing: 'left',
        dialogue: 'y5RenShikiEmpty',
      },
    ]),
    {
      zone: 'outdoor',
      npc: 'kiku',
      point: 'exam-kiku-5',
      steps: EXAM,
      sheet: 'kiku',
      facing: 'right',
      dialogue: 'y5KikuGoes',
    },
    {
      zone: 'outdoor',
      npc: 'keeper',
      point: 'burrow-tomo',
      steps: ['y5Home'],
      sheet: 'keeper',
      facing: 'up',
      dialogue: 'y5TomoWaits',
    },
    // Half of the benches.
    ...(
      [
        ['kiku', 'count-kiku', 'down', 'y5CountNao'],
        ['nao', 'truth-nao', 'up', 'y5CountNao'],
        ['yuki', 'chalk-yuki', 'left', 'y5CountNao'],
        ['keeper', 'chalk-keeper', 'left', 'y5CountNao'],
        ['priest', 'chalk-priest', 'right', 'y5CountNao'],
        ['kidRose', 'shut-kidRose', 'right', 'y5CountNao'],
      ] as const
    ).map(([npc, point, facing, dialogue]): CastDef => ({
      zone: 'hall',
      npc,
      point,
      steps: MEAL,
      sheet: npc,
      facing,
      dialogue,
    })),
    {
      zone: 'hall',
      npc: 'mio',
      point: 'hall-mio',
      steps: MEAL,
      sheet: MIO,
      facing: 'left',
      dialogue: 'y5CountNao',
    },
    // The next days, he still takes the petals off them.
    {
      zone: 'valley',
      npc: 'sensei',
      point: 'silent-sensei',
      steps: between('y5Duel', 'y5After'),
      sheet: 'sensei',
      facing: 'left',
      dialogue: 'y5HoshiRakes',
    },
    {
      zone: CEREMONY.zone,
      npc: 'priest',
      point: 'vigil-priest',
      steps: ['y5Guardian'],
      sheet: 'priest',
      facing: 'up',
      dialogue: 'y5PriestWaits',
    },
    ...TABLE,
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'party-nao',
      steps: AT_SCHOOL,
      sheet: MIO,
      facing: 'right',
      dialogue: 'y5Mio',
    },
    {
      zone: 'outdoor',
      npc: 'mioHayute',
      sheet: 'hayute',
      after: 'y2MioBind',
      point: 'feast-hayute',
      steps: AT_SCHOOL,
      facing: 'down',
      dialogue: 'y3MioHayuteAfter',
    },
  ],
  absent: [
    { zone: 'outdoor', npc: 'sensei', steps: [...AT_ROPE, ...RAKING] },
    // By the empty place, at the rope, behind it: then he leaves the school.
    { zone: 'outdoor', npc: 'rival', steps: GONE },
    ...(
      [
        ['house', 'caretaker'],
        ['house', 'nao'],
        ['classroom', 'kiku'],
        ['classroom', 'yuki'],
        ['outdoor', 'keeper'],
        ['shrine', 'priest'],
        ['village', 'elder'],
        ['village', 'fisher'],
        ['village', 'kidBlue'],
        ['village', 'kidRose'],
      ] as const
    ).map(([zone, npc]) => ({ zone, npc, steps: [...SPLIT, ...SHUT_IN, ...MEAL] })),
    { zone: 'classroom', npc: 'kiku', steps: EXAM },
    // Everyone is in bed.
    ...(['ume', 'sora'] as const).map((npc) => ({ zone: 'hall' as const, npc, steps: LAST_NIGHT })),
    // Gone with Sensei Hoshi, of his own free will.
    { zone: 'house', npc: 'caretaker', steps: LATE },
    { zone: 'village', npc: 'toki', steps: ['y5After'] },
  ],
  lines: [...LINES, ...BOOK, ...RAIN, ...EXAM_LINES, ...NEXT_DAY],
  usual: USUAL,
  scenes: SCENES,
  spots: SPOTS,
  duels: [],
};

/** Time that goes by in the fifth year. */
export const YEAR_5_SKIPS = {
  y5ToShrine: {
    lines: ['story.skip.renRuns'],
    hour: 20.3,
    to: { zone: 'shrine', spawn: 'player' },
  },
  y5NightFalls: {
    lines: ['story.skip.nobodySpoke'],
    hour: 20.8,
    to: { zone: 'outdoor', spawn: 'house-door' },
  },
  y5RenLeft: {
    lines: ['story.skip.untilDawn', 'story.skip.renLeft', 'story.skip.nextMoon'],
    hour: 21,
    to: { zone: 'hall', spawn: 'entrance' },
  },
  y5GateDown: {
    lines: ['story.skip.gateDown'],
    hour: 21.4,
    to: { zone: 'outdoor', spawn: 'gate-down' },
  },
  y5RenHalfBack: {
    lines: ['story.skip.walkDown', 'story.skip.byTheCoat'],
    hour: 18.6,
    to: { zone: 'outdoor', spawn: 'fields-path' },
  },
  y5ExamOver: {
    lines: ['story.skip.stayedThere', 'story.skip.lastMeal'],
    hour: 19.4,
    to: { zone: 'outdoor', spawn: 'hall-door' },
  },
  y5LastNight: {
    lines: ['story.skip.nobodyTalks', 'story.skip.shikiScratches'],
    hour: 22.4,
    to: { zone: 'hall', spawn: 'entrance' },
  },
  y5NextDay: {
    lines: ['story.skip.countedBeds', 'story.skip.hoshiGone'],
    hour: 9,
    to: { zone: 'outdoor', spawn: 'house-door' },
  },
  y5ToHall: {
    lines: ['story.skip.sameDayHall'],
    hour: 17,
    to: { zone: 'hall', spawn: 'entrance' },
  },
  y5Chalk: {
    lines: ['story.skip.nobodyAte', 'story.skip.chalkFound'],
    hour: 9,
    to: { zone: 'hall', spawn: 'entrance' },
  },
  y5Rain: { lines: ['story.skip.nextDayRain', 'story.skip.flowersFell'], hour: 9 },
} as const satisfies Record<string, TimeSkip>;
