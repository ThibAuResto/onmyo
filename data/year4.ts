/**
 * Year 4 of the story (docs/year-4.md), on the engine of data/story.ts. Texts are
 * provisional.
 */
import { VALLEY_SHUT } from './year1';
import type { StepDef } from '../src/core/story/steps';
import type {
  Exchange,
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

/** Moments no other part of the save tells. A save keeps these names: never rename one. */
export const YEAR_4_BEATS = [
  /** Off the last boat before the ice: Ren carries crates, and the ground shakes a first time. */
  'y4ToQuay',
  'y4Landed',
  'y4MetRen',
  /** The school under the snow. */
  'y4Back',
  'y4SeenSensei',
  'y4SeenMio',
  'y4SeenSora',
  /** The three dreams, the shiki's: the hill, the visitors, the promise. */
  'y4FirstSleep',
  'y4DreamIn',
  'y4DreamHill',
  'y4SnowPaws',
  'y4SecondSleep',
  'y4DreamAgain',
  'y4DreamVisitors',
  'y4DreamPromise',
  /** The rice field opens in two, and Sensei Hoshi shuts the fields. */
  'y4FieldSplit',
  /** The village leaves: who goes to fetch it, whom they find, the road back. */
  'y4SetOff',
  'y4VillageIn',
  'y4SeenElder',
  'y4SeenFisher',
  'y4TokiComes',
  'y4StonesHeld',
  'y4SnowHeld',
  'y4CliffHeld',
  'y4Echo',
  'y4Sheltered',
  /** The great hall, where everyone sleeps now; then the duel in the snow. */
  'y4HallIn',
  'y4SeenNao',
  'y4SeenUme',
  'y4SeenToki',
  'y4RenFaced',
  /** The mountain, and Okuro again. */
  'y4PassIn',
  'y4OkuroSeen',
  /** The lake, then what the screen of the founder hides. */
  'y4LakeIn',
  /** What the night leaves on the ice, by what became of Yurazu. */
  'y4LakeOver',
  'y4EyeSeen',
  /** What each says of how it ended. */
  'y4KikuAgain',
  'y4HoshiAgain',
  /** The player offered to calm those of the plain with him: he remembers it in year 5. */
  'y4HelpedHoshi',
  'y4RenAgain',
  /** The exam: Mio and two children kept under the snow of the roofs, then a creature. */
  'y4ExamBegun',
  'y4RoofHeld',
  'y4Guarded',
  'y4ExamPassed',
  /** A hundred and eight strokes, and one more. */
  'y4BellsIn',
  'y4Counted',
] as const;

const SCHOOL = ['y4SeenSensei', 'y4SeenMio', 'y4SeenSora'] as const;
const VILLAGERS = ['y4SeenElder', 'y4SeenFisher', 'y4TokiComes'] as const;
const REFUGEES = ['y4SeenNao', 'y4SeenUme', 'y4SeenToki'] as const;
const AGAIN = ['y4KikuAgain', 'y4HoshiAgain', 'y4RenAgain'] as const;

export const YEAR_4 = [
  { id: 'y4Quay', done: (s) => s.has('y4MetRen') },
  { id: 'y4Reunion', done: (s) => SCHOOL.every((beat) => s.has(beat)) },
  { id: 'y4Tired', done: (s) => s.has('y4FirstSleep') },
  { id: 'y4Hill', done: (s) => s.has('y4DreamHill') },
  { id: 'y4Fields', done: (s) => s.has('y4FieldSplit') },
  { id: 'y4Lesson', done: (s) => s.taught },
  { id: 'y4Gathering', done: (s) => s.has('y4SetOff') },
  { id: 'y4Village', done: (s) => VILLAGERS.every((beat) => s.has(beat)) },
  { id: 'y4Road', done: (s) => s.has('y4Sheltered') },
  { id: 'y4Hall', done: (s) => REFUGEES.every((beat) => s.has(beat)) },
  { id: 'y4Crowded', done: (s) => s.has('y4SecondSleep') },
  { id: 'y4Visitors', done: (s) => s.has('y4DreamVisitors') },
  { id: 'y4Duel', done: (s) => s.has('y4RenFaced') },
  { id: 'y4Climb', done: (s) => s.has('y4PassIn') },
  {
    id: 'y4Catch',
    // The wolf counts too, though no exam ever asks for him.
    done: (s) => s.caught.some((species) => species === 'okuro' || s.wanted.includes(species)),
  },
  { id: 'y4Lake', done: (s) => s.has('y4LakeIn') },
  { id: 'y4Promise', done: (s) => s.has('y4DreamPromise') },
  { id: 'y4Yurazu', done: (s) => s.climaxOver },
  { id: 'y4Eye', done: (s) => s.has('y4EyeSeen') },
  { id: 'y4Return', done: (s) => AGAIN.every((beat) => s.has(beat)) },
  { id: 'y4Species', done: (s) => s.wanted.every((species) => s.caught.includes(species)) },
  { id: 'y4Exam', done: (s) => s.has('y4ExamBegun') },
  { id: 'y4Guard', done: (s) => s.has('y4Guarded') },
  { id: 'y4Trial', done: (s) => s.has('y4ExamPassed') },
  /** The night of the new year: it ends the year. */
  { id: 'y4Bells', done: () => false },
] as const satisfies readonly StepDef<string, StoryState>[];

const SOUGHT: Readonly<Partial<Record<StepId, Sought>>> = {
  y4Reunion: { beats: SCHOOL },
  y4Village: { beats: VILLAGERS },
  y4Hall: { beats: REFUGEES },
  y4Return: { beats: AGAIN },
};

const ALL: readonly StepId[] = YEAR_4.map((step) => step.id);
const from = (id: (typeof YEAR_4)[number]['id']): readonly StepId[] => ALL.slice(ALL.indexOf(id));
/** Ren and Mio are away from the school: they fetch the village. */
const FETCHING: readonly StepId[] = ['y4Village', 'y4Road'];
/** Nobody lives at Asanagi any more. */
const EMPTIED = from('y4Road');
/** They live in the great hall. */
const SHELTERED = from('y4Hall');
/** The evening everyone settles in. */
const SETTLING: readonly StepId[] = ['y4Hall', 'y4Crowded', 'y4Visitors'];
/** The night on the lake, Ren on the shore all along. */
const ON_THE_ICE: readonly StepId[] = ['y4Promise', 'y4Yurazu'];
/** Once Yurazu sleeps, or is nailed down again. */
const LAKE_OVER = from('y4Eye');
/** The first half of the exam is Kiku's. */
const KIKU_FIRST: readonly StepId[] = ['y4Species', 'y4Exam', 'y4Guard'];
/** The last night of the year, everyone round the bell. */
const LAST_NIGHT: readonly StepId[] = ['y4Bells'];
/** The day after, and all that follows it. */
const TOLD_ABOUT = from('y4Return');

const USUAL: readonly LineDef[] = (
  [
    ['outdoor', 'sensei', 'y4Sensei'],
    ['outdoor', 'rival', 'y4Ren'],
    ['outdoor', 'keeper', 'y4Tomo'],
    ['house', 'nao', 'y4Nao'],
    ['house', 'caretaker', 'y4Caretaker'],
    ['hall', 'ume', 'y4Ume'],
    ['hall', 'sora', 'y4Sora'],
    ['classroom', 'kiku', 'y4Kiku'],
    ['classroom', 'yuki', 'y4Yuki'],
    ['shrine', 'priest', 'y4Priest'],
    // The village goes on from the morning after.
    ['village', 'toki', { soothed: 'y3TokiOil', repelled: 'y3TokiHands' }],
    ['village', 'elder', { soothed: 'y3ElderSoothed', repelled: 'y3ElderRepelled' }],
    ['village', 'fisher', 'y3FisherOut'],
  ] as const
).map(([zone, npc, dialogue]) => ({ zone, npc, steps: ALL, dialogue }));

const LINES: readonly LineDef[] = (
  [
    ['outdoor', 'sensei', 'y4SeenSensei', 'y4SenseiBack'],
    ['outdoor', 'mio', 'y4SeenMio', 'y4MioBack'],
    ['hall', 'sora', 'y4SeenSora', 'y4SoraBack'],
  ] as const
).map(([zone, npc, beat, dialogue]) => ({
  zone,
  npc,
  steps: ['y4Reunion'],
  until: beat,
  beat,
  dialogue,
}));

/** Whoever still lives at Asanagi: why they stayed so long, then that they are ready. */
const LEAVING: readonly LineDef[] = (
  [
    ['elder', 'y4SeenElder', 'y4ElderLeaves', 'y4ElderWaits'],
    ['fisher', 'y4SeenFisher', 'y4FisherLeaves', 'y4FisherWaits'],
    ['toki', 'y4TokiComes', { soothed: 'y4TokiHalf', repelled: 'y4TokiLights' }, 'y4TokiWaits'],
  ] as const
).flatMap(([npc, beat, dialogue, after]): LineDef[] => [
  { zone: 'village', npc, steps: ['y4Village'], until: beat, beat, dialogue },
  { zone: 'village', npc, steps: ['y4Village'], dialogue: after },
]);

/** The first evening at the school: what each makes of it, once. */
const SETTLED: readonly LineDef[] = (
  [
    ['house', 'nao', 'y4SeenNao', 'y4NaoBeds', 'y4NaoFull'],
    ['hall', 'ume', 'y4SeenUme', 'y4UmeBowls', 'y4UmeBowls'],
    ['hall', 'toki', 'y4SeenToki', 'y4TokiDoor', 'y4TokiHearth'],
  ] as const
).flatMap(([zone, npc, beat, dialogue, after]): LineDef[] => [
  { zone, npc, steps: ['y4Hall'], until: beat, beat, dialogue },
  { zone, npc, steps: SETTLING, dialogue: after },
]);

/** He would rather have help. It weighs nothing. */
const HOSHI_ASKS: readonly Exchange[] = [
  {
    ask: 'y4HoshiTrust',
    replies: [{ say: 'y4HoshiHelped', beat: 'y4HelpedHoshi' }, { say: 'y4HoshiAlone' }],
  },
];

/** Back from the lake: what each makes of it. */
const AFTER_LAKE: readonly LineDef[] = [
  {
    zone: 'classroom',
    npc: 'kiku',
    steps: ['y4Return'],
    until: 'y4KikuAgain',
    beat: 'y4KikuAgain',
    dialogue: 'y4KikuSilent',
  },
  {
    zone: 'outdoor',
    npc: 'sensei',
    steps: ['y4Return'],
    until: 'y4HoshiAgain',
    beat: 'y4HoshiAgain',
    dialogue: { soothed: 'y4HoshiLakeSoothed', repelled: 'y4HoshiLakeRepelled' },
    chat: HOSHI_ASKS,
  },
  {
    zone: 'outdoor',
    npc: 'rival',
    steps: ['y4Return'],
    until: 'y4RenAgain',
    beat: 'y4RenAgain',
    dialogue: { soothed: 'y4RenLakeSoothed', repelled: 'y4RenLakeRepelled' },
  },
  { zone: 'hall', npc: 'toki', steps: ['y4Return'], dialogue: 'y4TokiCold' },
  { zone: 'hall', npc: 'toki', steps: from('y4Species'), dialogue: 'y4TokiLog' },
  {
    zone: 'hall',
    npc: 'elder',
    steps: LAKE_OVER,
    dialogue: { soothed: 'y4ElderSoothed', repelled: 'y4ElderRepelled' },
  },
  {
    zone: 'house',
    npc: 'nao',
    steps: LAKE_OVER,
    dialogue: { soothed: 'y4NaoSoothed', repelled: 'y4NaoRepelled' },
  },
  { zone: 'hall', npc: 'sora', steps: TOLD_ABOUT, dialogue: 'y4SoraListens' },
  { zone: 'classroom', npc: 'yuki', steps: TOLD_ABOUT, dialogue: 'y4YukiAfraid' },
  // She left the council the day after, and it is not she who says so.
  { zone: 'hall', npc: 'ume', steps: from('y4Species'), dialogue: 'y4UmeKiku' },
  { zone: 'classroom', npc: 'kiku', steps: from('y4Species'), dialogue: 'y4KikuLeft' },
];

/** Kiku's half of the exam, asked in the courtyard. */
const EXAM_LINES: readonly LineDef[] = [
  { zone: 'outdoor', npc: 'kiku', steps: ['y4Species'], dialogue: 'y4KikuTalks' },
  {
    zone: 'outdoor',
    npc: 'kiku',
    steps: ['y4Exam'],
    dialogue: 'y4KikuExam',
    chat: [
      {
        ask: 'y4KikuExamAsk',
        replies: [{ say: 'y4KikuExamGo', beat: 'y4ExamBegun' }, { say: 'y4KikuExamLater' }],
      },
    ],
  },
  { zone: 'outdoor', npc: 'kiku', steps: ['y4Guard'], dialogue: 'y4KikuExamGo' },
];

/** The duel fought: what a child asked. */
const AFTER_SHOW: readonly LineDef[] = [
  { zone: 'outdoor', npc: 'rival', steps: from('y4Climb'), dialogue: 'y4RenShowDone' },
];

/** Up to the third fall, one after the other: each bars the whole road. */
const ROAD: readonly SceneDef[] = (
  [
    ['y4StonesHeld', 'y4RoadLoud', 'fall-first', 'roadFirst'],
    ['y4SnowHeld', 'y4RoadSnow', 'fall-second', 'roadSecond'],
    ['y4CliffHeld', 'y4RoadCliff', 'fall-third', 'roadThird'],
  ] as const
).map(([beat, dialogue, area, act]) => ({
  zone: 'coast',
  steps: ['y4Road'],
  beat,
  dialogue,
  area,
  act,
}));

const SPLIT_STONE = ['splitStone', 14, 8] as const;

const SCENES: readonly SceneDef[] = [
  { zone: 'pass', steps: from('y4Climb'), beat: 'y4PassIn', dialogue: 'y4PassIn' },
  // The wolf again, at the edge of his cedars: nobody comes to him unawares.
  {
    zone: 'pass',
    steps: from('y4Climb'),
    beat: 'y4OkuroSeen',
    dialogue: 'y4WolfWood',
    area: 'wolf-wood',
    act: 'wolfAgain',
  },
  {
    zone: 'pass',
    steps: ['y4Lake'],
    beat: 'y4LakeIn',
    dialogue: 'y4RenShore',
    area: 'lake-shore',
    met: ['rival'],
    skip: 'y4LakeNight',
  },
  // On the ice, awake: before the choice, whichever it is.
  {
    zone: 'pass',
    steps: ['y4Promise'],
    beat: 'y4DreamPromise',
    dialogue: 'y4IceQuiet',
    area: 'lake-heart',
    act: 'dreamPromise',
    skip: 'y4IceOpens',
  },
  {
    zone: 'pass',
    steps: LAKE_OVER,
    beat: 'y4LakeOver',
    dialogue: { soothed: 'y4LakeSoothed', repelled: 'y4LakeRepelled' },
    then: 'y4RenLowers',
    skip: 'y4DownAgain',
  },
  {
    zone: 'hall',
    steps: ['y4Eye'],
    beat: 'y4EyeSeen',
    dialogue: 'y4MoonStirs',
    revealed: 'founder',
    act: 'screenMoon',
    then: 'y4YukiOnSomeone',
  },
  // Under the roofs: the dormitory's, then the great hall's, down to its door.
  {
    zone: 'outdoor',
    steps: ['y4Guard'],
    beat: 'y4RoofHeld',
    dialogue: 'y4RoofCreaks',
    area: 'under-roofs',
    act: 'roofFirst',
  },
  {
    zone: 'outdoor',
    steps: ['y4Guard'],
    beat: 'y4Guarded',
    dialogue: 'y4RoofGroans',
    area: 'hall-door-snow',
    act: 'roofLast',
    then: 'y4KikuGuarded',
    skip: 'y4Roofs',
  },
  { zone: 'outdoor', steps: LAST_NIGHT, beat: 'y4BellsIn', dialogue: 'y4BellsIn' },
  {
    zone: 'outdoor',
    steps: LAST_NIGHT,
    beat: 'y4Counted',
    before: 'hundredEight',
    dialogue: 'y4CountedWithUs',
    area: 'bell-front',
    endsYear: 'year4',
  },
  // An older save stopped at the school, once the port was behind: the year begins there.
  {
    zone: 'outdoor',
    steps: ['y4Quay'],
    beat: 'y4ToQuay',
    dialogue: 'y4ToQuay',
    skip: 'y4ToQuay',
  },
  { zone: 'port', steps: ['y4Quay'], beat: 'y4Landed', dialogue: 'y4Landed' },
  {
    zone: 'port',
    steps: ['y4Quay'],
    beat: 'y4MetRen',
    dialogue: 'y4RenQuay',
    area: 'quay',
    act: 'firstTremor',
    leaves: { npc: 'rival', by: ['way-out'], speed: 2.6 },
    then: 'y4RenLeaves',
  },
  { zone: 'outdoor', steps: ['y4Reunion'], beat: 'y4Back', dialogue: 'y4Back' },
  { zone: 'dream', steps: ['y4Hill'], beat: 'y4DreamIn', dialogue: 'y4DreamIn' },
  {
    zone: 'dream',
    steps: ['y4Hill'],
    beat: 'y4DreamHill',
    dialogue: 'y4DreamTop',
    area: 'summit',
    act: 'dreamHill',
    skip: 'y4Woken',
  },
  { zone: 'dream', steps: ['y4Visitors'], beat: 'y4DreamAgain', dialogue: 'y4DreamAgain' },
  {
    zone: 'dream',
    steps: ['y4Visitors'],
    beat: 'y4DreamVisitors',
    dialogue: 'y4DreamTopAgain',
    area: 'summit',
    act: 'dreamVisitors',
    skip: 'y4WokenSad',
  },
  { zone: 'house', steps: ['y4Fields'], beat: 'y4SnowPaws', dialogue: 'y4SnowPaws' },
  {
    zone: 'fields',
    steps: ['y4Fields'],
    beat: 'y4FieldSplit',
    dialogue: 'y4RenFields',
    area: 'split',
    act: 'fieldSplits',
    skip: 'y4FieldsShut',
  },
  {
    zone: 'outdoor',
    steps: ['y4Gathering'],
    beat: 'y4SetOff',
    dialogue: 'y4RenGather',
    area: 'woods-edge',
    met: ['rival', 'mio'],
    then: 'y4SetOff',
  },
  { zone: 'village', steps: ['y4Village'], beat: 'y4VillageIn', dialogue: 'y4VillageIn' },
  ...ROAD,
  {
    zone: 'woods',
    steps: ['y4Road'],
    beat: 'y4Echo',
    dialogue: 'y4EchoNight',
    area: 'clearing',
    act: 'yearOneEcho',
  },
  {
    zone: 'outdoor',
    steps: ['y4Road'],
    beat: 'y4Sheltered',
    dialogue: 'y4Sheltered',
    skip: 'y4Futons',
  },
];

const SPOTS: readonly SpotDef[] = [
  {
    zone: 'house',
    area: 'bed',
    steps: ['y4Tired'],
    prompt: 'prompt.sleep',
    dialogue: 'y4BedTired',
    beat: 'y4FirstSleep',
    skip: 'y4FirstDream',
  },
  // Awake before the end of the dream: one may always go back to it.
  {
    zone: 'house',
    area: 'bed',
    steps: ['y4Hill'],
    prompt: 'prompt.sleep',
    dialogue: 'y4BedAgain',
    skip: 'y4FirstDream',
  },
  {
    zone: 'house',
    area: 'bed',
    steps: ['y4Crowded'],
    prompt: 'prompt.sleep',
    dialogue: 'y4BedCrowded',
    beat: 'y4SecondSleep',
    skip: 'y4SecondDream',
  },
  {
    zone: 'house',
    area: 'bed',
    steps: ['y4Visitors'],
    prompt: 'prompt.sleep',
    dialogue: 'y4BedAgain',
    skip: 'y4SecondDream',
  },
  ...(
    [
      ['tracks-foot', 'y4StepsFoot'],
      ['tracks-turn', 'y4StepsTurn'],
      ['tracks-seat', 'y4StepsSeat'],
    ] as const
  ).map(([area, dialogue]): SpotDef => ({
    zone: 'dream',
    area,
    steps: ['y4Visitors'],
    dialogue,
    look: 'tracks',
  })),
  {
    zone: 'dream',
    area: 'tracks-foot',
    steps: ['y4Hill'],
    dialogue: 'y4TracksFoot',
    look: 'tracks',
  },
  {
    zone: 'dream',
    area: 'tracks-turn',
    steps: ['y4Hill'],
    dialogue: 'y4TracksTurn',
    look: 'tracks',
  },
  {
    zone: 'dream',
    area: 'tracks-seat',
    steps: ['y4Hill'],
    dialogue: 'y4TracksSeat',
    look: 'tracks',
  },
  { zone: 'hall', area: 'sealed-door', steps: ALL, dialogue: 'y3Door' },
  { zone: 'hall', area: 'founder', steps: ALL, dialogue: 'y2Founder' },
];

const DUELS: readonly StoryDuel[] = [
  {
    duel: 'rivalYear4',
    step: 'y4Duel',
    challenge: 'y4RenShow',
    declined: 'y4RenShowLater',
    won: 'y4RenShowWon',
    lost: 'y4RenShowLost',
    then: 'y4RenGuardian',
    beat: 'y4RenFaced',
    skip: 'y4Snowballs',
  },
];

export const YEAR_4_SKIPS = {
  y4Roofs: {
    lines: ['story.skip.roofs'],
    hour: 14,
    to: { zone: 'outdoor', spawn: 'hall-door' },
  },
  y4Exam: {
    lines: ['story.skip.yearEnds'],
    hour: 23.4,
    to: { zone: 'outdoor', spawn: 'player' },
  },
  y4SecondDream: {
    lines: ['story.skip.night', 'story.skip.lowEyes'],
    hour: 23,
    to: { zone: 'dream', spawn: 'foot' },
  },
  y4WokenSad: { lines: ['story.skip.shikiCries', 'story.skip.woodAndWater'], hour: 17 },
  y4Snowballs: {
    lines: ['story.skip.snowballs'],
    hour: 19,
    to: { zone: 'hall', spawn: 'entrance' },
  },
  y4LakeNight: {
    lines: ['story.skip.lakeNight', 'story.skip.tremorsHere'],
    hour: 21,
    to: { zone: 'pass', spawn: 'shore' },
  },
  y4IceOpens: {
    lines: ['story.skip.iceOpens'],
    hour: 22,
    to: { zone: 'pass', spawn: 'ice' },
  },
  y4DownAgain: { lines: ['story.skip.downAgain', 'story.skip.whoIsBelow'], hour: 9 },
  y4FirstDream: {
    lines: ['story.skip.night', 'story.skip.lowEyes', 'story.skip.shikiEyes'],
    hour: 23,
    to: { zone: 'dream', spawn: 'foot' },
  },
  y4FieldsShut: {
    lines: ['story.skip.fieldsShut', 'story.skip.fieldsLost'],
    hour: 14,
    to: { zone: 'outdoor', spawn: 'fields-path' },
  },
  y4Futons: {
    lines: ['story.skip.futons', 'story.skip.asanagiIn'],
    hour: 20,
    to: { zone: 'hall', spawn: 'entrance' },
  },
  y4Woken: { lines: ['story.skip.dawn'], hour: 8 },
  y4ToQuay: {
    lines: ['story.skip.atThePort'],
    hour: 15,
    to: { zone: 'port', spawn: 'pier' },
  },
} as const satisfies Record<string, TimeSkip>;

export const year4: YearDef = {
  season: 'winter',
  steps: YEAR_4,
  sought: SOUGHT,
  nights: [],
  rains: [],
  snows: ALL,
  mists: [],
  crowds: [],
  // The last boat is in at three, whatever the hour a game is taken up at.
  evenings: {
    y4Quay: { hour: 15, music: 'theme' },
    y4Tired: { hour: 19, music: 'night' },
    // The days are short: it is dark before the forest.
    y4Road: { hour: 21, music: 'night' },
    y4Hall: { hour: 20, music: 'night' },
    y4Crowded: { hour: 21, music: 'night' },
    y4Duel: { hour: 17, music: 'theme' },
    y4Promise: { hour: 21, music: 'night' },
    y4Yurazu: { hour: 22, music: 'night' },
    y4Bells: { hour: 23.4, music: 'night' },
  },
  garden: {},
  revealHints: ['y4Eye'],
  lightHints: [],
  // Until they open in two.
  fieldsOpen: ALL.slice(0, ALL.indexOf('y4Lesson')),
  decor: [
    // The road east stays shut one more year.
    { zone: 'outdoor', steps: ALL, props: VALLEY_SHUT },
    // What the last boat brings: Ren carries it up.
    {
      zone: 'port',
      steps: ['y4Quay'],
      props: [
        ['crates', 16, 10],
        ['crates', 12, 10],
      ],
    },
    { zone: 'hall', steps: ALL, props: [['founderScreen', 13, 4]] },
    // The stone of the lake, in two since that winter; closed on him, or left so over his sleep.
    { zone: 'pass', steps: ALL.filter((id) => !LAKE_OVER.includes(id)), props: [SPLIT_STONE] },
    {
      zone: 'pass',
      steps: LAKE_OVER,
      props: [SPLIT_STONE, ['yurazuDeep', 19, 9]],
      ending: 'soothed',
    },
    { zone: 'pass', steps: LAKE_OVER, props: [['nailStone', 14, 8]], ending: 'repelled' },
    // Kabai, held on the shore.
    { zone: 'pass', steps: ON_THE_ICE, props: [['guardRing', 28, 14]] },
    // Everyone sleeps there: futons where the tables were, and the fire before the door.
    {
      zone: 'hall',
      steps: SHELTERED,
      without: 'mealTable',
      props: [
        ['oldHearthLit', 9, 6],
        ['futonBlue', 4, 7],
        ['futonRose', 6, 7],
        ['futonRose', 4, 10],
        ['futonBlue', 6, 10],
        ['futonBlue', 13, 7],
        ['futonRose', 15, 7],
        ['mealTable', 12, 10],
        ['crates', 15, 9],
      ],
    },
    {
      zone: 'outdoor',
      steps: LAST_NIGHT,
      props: [
        ['newYearBell', 19, 12],
        ['bellLog', 21, 12],
        ['campfire', 26, 13],
      ],
    },
    // Toki's fire, kept or put out.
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
    { npc: 'rival', sheet: 'ren', steps: ['y4Village'], dialogue: 'y4RenRoad' },
    {
      npc: 'mio',
      sheet: 'mio',
      steps: ['y4Village'],
      dialogue: 'y4MioRoad',
      behind: true,
    },
    // Toki first, with the fire, then the two who hold each other up; Ren closes the file.
    { npc: 'toki', sheet: 'toki', steps: ['y4Road'], dialogue: 'y4TokiWaits', carries: 'embers' },
    { npc: 'elder', sheet: 'elder', steps: ['y4Road'], dialogue: 'y4ElderWaits', behind: true },
    { npc: 'fisher', sheet: 'fisher', steps: ['y4Road'], dialogue: 'y4FisherWaits', behind: true },
    { npc: 'mio', sheet: 'mio', steps: ['y4Road'], dialogue: 'y4MioColumn', behind: true },
    { npc: 'rival', sheet: 'ren', steps: ['y4Road'], dialogue: 'y4RenColumn', behind: true },
    // The exam: whom to bring in out of the snow.
    { npc: 'mio', sheet: 'mio', steps: ['y4Guard'], dialogue: 'y4MioRoofs' },
    {
      npc: 'kidBlue',
      sheet: 'kidBlue',
      steps: ['y4Guard'],
      dialogue: 'y4KidBlueRoofs',
      behind: true,
    },
    {
      npc: 'kidRose',
      sheet: 'kidRose',
      steps: ['y4Guard'],
      dialogue: 'y4KidRoseRoofs',
      behind: true,
    },
  ],
  // Low tide was one night's: the strand is under the sea.
  heldWays: [
    // Nobody is left behind, and nobody goes back.
    { zone: 'village', to: 'coast', steps: ['y4Village'], dialogue: 'y4VillageHeld' },
    { zone: 'coast', to: 'village', steps: EMPTIED, dialogue: 'y4NoWayBack' },
    // The school first, then those of the coast; the mountain waits.
    {
      zone: 'outdoor',
      to: 'pass',
      steps: ALL.slice(0, ALL.indexOf('y4Climb')),
      dialogue: 'y4PassLater',
    },
    // Nobody has seen to the old path since the summer.
    { zone: 'fields', to: 'oldPath', steps: ALL, dialogue: 'y4OldPathSnow' },
    // Awake in the middle of the dream: the shiki is still in it.
    { zone: 'house', to: 'outdoor', steps: ['y4Hill', 'y4Visitors'], dialogue: 'y4NoOut' },
    { zone: 'coast', to: 'strand', steps: ALL, dialogue: 'y3NoStrand' },
  ],
  cast: [
    {
      zone: 'outdoor',
      npc: 'kiku',
      point: 'roofs-kiku',
      steps: KIKU_FIRST,
      sheet: 'kiku',
      facing: 'down',
      dialogue: 'y4KikuTalks',
    },
    ...(
      [
        ['mio', 'mio', 'right', 'y4MioBell'],
        ['nao', 'nao', 'left', 'y4NaoBell'],
        ['toki', 'toki', 'left', 'y4TokiBell'],
        ['rival', 'ren', 'left', 'y4RenBell'],
        ['kiku', 'kiku', 'right', 'y4KikuBell'],
        ['yuki', 'yuki', 'right', 'y4YukiBell'],
        ['sensei', 'sensei', 'right', 'y4HoshiBell'],
        ['ume', 'ume', 'left', 'y4UmeBell'],
        ['sora', 'sora', 'right', 'y4SoraBell'],
        ['elder', 'elder', 'up', 'y4ElderBell'],
        ['kidBlue', 'kidBlue', 'left', 'y4KidBlueBell'],
        ['kidRose', 'kidRose', 'up', 'y4KidRoseBell'],
      ] as const
    ).map(([npc, sheet, facing, dialogue]) => ({
      zone: 'outdoor' as const,
      npc,
      point: `bell-${npc}`,
      steps: LAST_NIGHT,
      sheet: npc === 'mio' ? ({ beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' } as const) : sheet,
      facing,
      dialogue,
    })),
    ...(
      [
        ['toki', 'hall-toki', 'down', 'y4TokiHearth'],
        ['elder', 'hall-elder', 'down', 'y4ElderHall'],
        ['fisher', 'hall-fisher', 'down', 'y4FisherHall'],
      ] as const
    ).map(([npc, point, facing, dialogue]) => ({
      zone: 'hall' as const,
      npc,
      point,
      steps: SHELTERED.filter((id) => !LAST_NIGHT.includes(id)),
      sheet: npc,
      facing,
      dialogue,
    })),
    ...(
      [
        ['kidBlue', 'house-mio', 'show-blue', 'y4KidBlue', 'y4KidBlueShow'],
        ['kidRose', 'house-step', 'show-rose', 'y4KidRose', 'y4KidRoseShow'],
      ] as const
    ).flatMap(([npc, indoors, out, dialogue, show]) => [
      {
        zone: 'house' as const,
        npc,
        point: indoors,
        steps: SETTLING,
        sheet: npc,
        facing: 'left' as const,
        dialogue,
      },
      {
        zone: 'outdoor' as const,
        npc,
        point: out,
        steps: from('y4Duel').filter((id) => id !== 'y4Guard' && !LAST_NIGHT.includes(id)),
        sheet: npc,
        facing: 'right' as const,
        dialogue: show,
      },
    ]),
    {
      zone: 'outdoor',
      npc: 'rival',
      point: 'gather-ren',
      steps: ['y4Gathering'],
      sheet: 'ren',
      facing: 'up',
      dialogue: 'y4RenGather',
    },
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'gather-yuki',
      steps: ['y4Gathering'],
      sheet: { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' },
      facing: 'left',
      dialogue: 'y4SetOff',
    },
    {
      zone: 'hall',
      npc: 'yuki',
      point: 'yuki-screen',
      steps: ['y4Eye'],
      sheet: 'yuki',
      facing: 'up',
      dialogue: 'y4YukiProof',
    },
    // He came down to see it for himself.
    {
      zone: 'hall',
      npc: 'director',
      point: 'yuki-screen',
      steps: ['y4Return'],
      sheet: 'director',
      facing: 'up',
      dialogue: 'y4DirectorThanks',
    },
    {
      zone: 'pass',
      npc: 'rival',
      point: 'shore-ren',
      steps: ['y4Lake'],
      sheet: 'ren',
      facing: 'left',
      dialogue: 'y4RenShore',
    },
    {
      zone: 'pass',
      npc: 'rival',
      point: 'shore-ren',
      steps: ON_THE_ICE,
      sheet: 'ren',
      facing: 'up',
      dialogue: 'y4RenHolds',
    },
    {
      zone: 'pass',
      npc: 'yurazu',
      point: 'yurazu',
      steps: ['y4Yurazu'],
      sheet: 'yurazu',
      facing: 'down',
      dialogue: 'y4YurazuMeet',
    },
    {
      zone: 'fields',
      npc: 'rival',
      point: 'split-ren',
      steps: ['y4Fields'],
      sheet: 'ren',
      facing: 'left',
      dialogue: 'y4RenFields',
    },
    {
      zone: 'outdoor',
      npc: 'kiku',
      point: 'party-kiku',
      steps: ['y4Lesson'],
      sheet: 'kiku',
      facing: 'left',
      dialogue: 'y4KikuAfter',
      works: true,
    },
    {
      zone: 'port',
      npc: 'rival',
      point: 'quay-rival',
      steps: ['y4Quay'],
      sheet: 'ren',
      facing: 'down',
      dialogue: 'y4RenQuay',
    },
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'party-nao',
      steps: ALL.filter(
        (id) =>
          id !== 'y4Gathering' &&
          id !== 'y4Guard' &&
          !FETCHING.includes(id) &&
          !LAST_NIGHT.includes(id),
      ),
      sheet: { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' },
      facing: 'right',
      dialogue: 'y4Mio',
    },
    {
      zone: 'outdoor',
      npc: 'mioHayute',
      sheet: 'hayute',
      after: 'y2MioBind',
      point: 'feast-hayute',
      steps: ALL,
      facing: 'down',
      dialogue: 'y3MioHayuteAfter',
    },
  ],
  absent: [
    { zone: 'outdoor', npc: 'rival', steps: [...FETCHING, 'y4Lake', ...ON_THE_ICE] },
    ...(['elder', 'fisher', 'toki'] as const).map((npc) => ({
      zone: 'village' as const,
      npc,
      steps: EMPTIED,
    })),
  ],
  lines: [...LINES, ...LEAVING, ...SETTLED, ...AFTER_LAKE, ...EXAM_LINES, ...AFTER_SHOW],
  usual: USUAL,
  scenes: SCENES,
  spots: SPOTS,
  duels: DUELS,
};
