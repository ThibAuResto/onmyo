/**
 * Year 4 of the story (docs/year-4.md), on the engine of data/story.ts. Texts are
 * provisional.
 */
import type { StepDef } from '../src/core/story/steps';
import type {
  LineDef,
  SceneDef,
  Sought,
  SpotDef,
  StepId,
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
  'y4EyeSeen',
  /** What each says of how it ended. */
  'y4KikuAgain',
  'y4HoshiAgain',
  'y4RenAgain',
  /** The exam: Mio and two children kept under the snow of the roofs, then a creature. */
  'y4ExamBegun',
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
  /** What comes next is still to be made: this goes down the list as the year is. */
  { id: 'y4Soon', done: () => false },
  { id: 'y4Hall', done: (s) => REFUGEES.every((beat) => s.has(beat)) },
  { id: 'y4Crowded', done: (s) => s.has('y4SecondSleep') },
  { id: 'y4Visitors', done: (s) => s.has('y4DreamVisitors') },
  { id: 'y4Duel', done: (s) => s.has('y4RenFaced') },
  { id: 'y4Climb', done: (s) => s.has('y4PassIn') },
  { id: 'y4Catch', done: (s) => s.caught.some((species) => s.wanted.includes(species)) },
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

const SCENES: readonly SceneDef[] = [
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

export const YEAR_4_SKIPS = {
  y4FirstDream: {
    lines: ['story.skip.night', 'story.skip.lowEyes'],
    hour: 23,
    to: { zone: 'dream', spawn: 'foot' },
  },
  y4FieldsShut: {
    lines: ['story.skip.fieldsShut'],
    hour: 14,
    to: { zone: 'outdoor', spawn: 'fields-path' },
  },
  y4Futons: {
    lines: ['story.skip.futons'],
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
  // The last boat is in at three, whatever the hour a game is taken up at.
  evenings: {
    y4Quay: { hour: 15, music: 'theme' },
    y4Tired: { hour: 19, music: 'night' },
    // The days are short: it is dark before the forest.
    y4Road: { hour: 21, music: 'night' },
    y4Hall: { hour: 20, music: 'night' },
  },
  garden: {},
  revealHints: [],
  lightHints: [],
  // Until they open in two.
  fieldsOpen: ALL.slice(0, ALL.indexOf('y4Lesson')),
  decor: [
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
    // Toki's fire, kept or put out.
    { zone: 'village', steps: ALL, props: [['coastFire', 27, 14]], ending: 'soothed' },
    { zone: 'village', steps: ALL, props: [['coastHearth', 27, 14]], ending: 'repelled' },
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
  ],
  // Low tide was one night's: the strand is under the sea.
  heldWays: [
    // Nobody is left behind, and nobody goes back.
    { zone: 'village', to: 'coast', steps: ['y4Village'], dialogue: 'y4VillageHeld' },
    { zone: 'coast', to: 'village', steps: EMPTIED, dialogue: 'y4NoWayBack' },
    // Nobody has seen to the old path since the summer.
    { zone: 'fields', to: 'oldPath', steps: ALL, dialogue: 'y4OldPathSnow' },
    // Awake in the middle of the dream: the shiki is still in it.
    { zone: 'house', to: 'outdoor', steps: ['y4Hill'], dialogue: 'y4NoOut' },
    { zone: 'coast', to: 'strand', steps: ALL, dialogue: 'y3NoStrand' },
  ],
  cast: [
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
      steps: ALL.filter((id) => id !== 'y4Gathering' && !FETCHING.includes(id)),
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
    { zone: 'outdoor', npc: 'rival', steps: FETCHING },
    ...(['elder', 'fisher', 'toki'] as const).map((npc) => ({
      zone: 'village' as const,
      npc,
      steps: EMPTIED,
    })),
  ],
  lines: [...LINES, ...LEAVING],
  usual: USUAL,
  scenes: SCENES,
  spots: SPOTS,
  duels: [],
};
