/**
 * Year 6 of the story (docs/year-6.md), on the engine of data/story.ts. It is being
 * made: `y6Soon` says how far. Texts are provisional.
 */
import { ASSAULTS } from './vigil';
import type { CrowdDef } from './crowds';
import type { StepDef } from '../src/core/story/steps';
import { CEREMONY } from './ceremony';
import { HOUSE_IDS, shikiOf } from './houses';
import type {
  CastDef,
  DecorDef,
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
export const YEAR_6_BEATS = [
  /** The boat aground before the port, then the school on foot. */
  'y6Landed',
  'y6Welcomed',
  'y6Back',
  /** The evening they stand at the end of the road; in the morning, one step nearer, and Mio's chalk. */
  'y6FirstRank',
  'y6ChalkSeen',
  /** Yodomi on the map: past the rank, down to the port. */
  'y6Slipped',
  /** The bed of the sea. */
  'y6SeabedIn',
  'y6CrackSeen',
  /** The evening of the wishes, the player's own (it weighs nothing), then Sora's bed. */
  'y6WishesIn',
  'y6WishRice',
  'y6WishTogether',
  'y6WishBlank',
  'y6Wished',
  'y6BedMade',
  /** The morning nobody saw him go: the guardian of the third house. */
  'y6Unseen',
  'y6RenKnows',
  /** The first night: who watches where, then each post, held or not (`Vigil`, src/core/vigil/). */
  'y6Posted1',
  'y6GateOver1',
  'y6WallOver1',
  'y6StrandOver1',
  /** The second, and its bell. */
  'y6Posted2',
  'y6WallOver2',
  'y6BellRang',
  'y6StrandOver2',
  'y6GateOver2',
  /** The third, that ends at the gate: Sora, and what Sensei Hoshi offers. */
  'y6Posted3',
  'y6StrandOver3',
  'y6WallOver3',
  'y6GateOver3',
  'y6Offered',
  /** Ren, at the torii, as the first time. */
  'y6RenDuelled',
  /** The last guardian comes down; in the morning, the school shuts. */
  'y6OverTheWall',
  'y6KeeperOver',
  'y6SchoolShut',
  /** Past the crack, the house across the water. */
  'y6CrackCrossed',
  'y6HouseIn',
  'y6HouseRead',
  /** The exam: the five who hide, the crossing, the count. */
  'y6ExamBegun',
  'y6FoundDorm',
  'y6FoundClass',
  'y6FoundGarden',
  'y6FoundShrine',
  'y6FoundWoods',
  'y6Crossed',
  'y6ExamPassed',
  /** Back alone, for the shiki; and the one answer. */
  'y6SchoolTaken',
  'y6Tomorrow',
] as const;

const HIDDEN = [
  'y6FoundDorm',
  'y6FoundClass',
  'y6FoundGarden',
  'y6FoundShrine',
  'y6FoundWoods',
] as const;

export const YEAR_6 = [
  { id: 'y6Quay', done: (s) => s.has('y6Back') },
  { id: 'y6Ranks', done: (s) => s.has('y6FirstRank') },
  { id: 'y6Chalk', done: (s) => s.has('y6ChalkSeen') },
  { id: 'y6Lesson', done: (s) => s.taught },
  { id: 'y6Slip', done: (s) => s.has('y6Slipped') },
  { id: 'y6Seabed', done: (s) => s.has('y6CrackSeen') },
  { id: 'y6Catch', done: (s) => s.caught.some((species) => s.wanted.includes(species)) },
  // The night to try, before the days that lead to it are made (#495): it goes back after `y6Unseen`.
  { id: 'y6Posts', done: (s) => s.has('y6Posted1') },
  { id: 'y6Gate', done: (s) => s.has('y6GateOver1') },
  { id: 'y6Wall', done: (s) => s.has('y6WallOver1') },
  { id: 'y6Strand', done: (s) => s.has('y6StrandOver1') },
  /** What comes next is still to be made: this goes down the list as the year is. */
  { id: 'y6Soon', done: () => false },
  { id: 'y6Wishes', done: (s) => s.has('y6Wished') },
  { id: 'y6Bed', done: (s) => s.has('y6BedMade') },
  { id: 'y6Morning', done: (s) => s.has('y6RenKnows') },
  { id: 'y6Posts2', done: (s) => s.has('y6Posted2') },
  { id: 'y6Wall2', done: (s) => s.has('y6WallOver2') },
  { id: 'y6Strand2', done: (s) => s.has('y6StrandOver2') },
  { id: 'y6Gate2', done: (s) => s.has('y6GateOver2') },
  { id: 'y6Posts3', done: (s) => s.has('y6Posted3') },
  { id: 'y6Strand3', done: (s) => s.has('y6StrandOver3') },
  { id: 'y6Wall3', done: (s) => s.has('y6WallOver3') },
  { id: 'y6Gate3', done: (s) => s.has('y6Offered') },
  { id: 'y6Duel', done: (s) => s.has('y6RenDuelled') },
  { id: 'y6Hill', done: (s) => s.has('y6OverTheWall') },
  { id: 'y6Keeper', done: (s) => s.climaxOver },
  { id: 'y6Shut', done: (s) => s.has('y6SchoolShut') },
  { id: 'y6Islet', done: (s) => s.has('y6HouseIn') },
  { id: 'y6House', done: (s) => s.has('y6HouseRead') },
  { id: 'y6Species', done: (s) => s.wanted.every((species) => s.caught.includes(species)) },
  { id: 'y6Exam', done: (s) => s.has('y6ExamBegun') },
  { id: 'y6Hidden', done: (s) => HIDDEN.every((beat) => s.has(beat)) },
  { id: 'y6Crossing', done: (s) => s.has('y6Crossed') },
  { id: 'y6Count', done: (s) => s.has('y6ExamPassed') },
  /** Back alone: it ends the year. */
  { id: 'y6Answer', done: () => false },
] as const satisfies readonly StepDef<string, StoryState>[];

const SOUGHT: Readonly<Partial<Record<StepId, Sought>>> = {
  y6Hidden: { beats: HIDDEN },
};

const ALL: readonly StepId[] = YEAR_6.map((step) => step.id);
/** From dusk to dawn, a post after the other. */
const NIGHT = ['y6Gate', 'y6Wall', 'y6Strand'] as const satisfies readonly StepId[];
/** The steps where the posts are held (data/vigil.ts). */
export const VIGIL_STEPS: ReadonlySet<StepId> = new Set(NIGHT);
/** The evening of the first rank: everyone at the end of the road. */
const FIRST = ['y6Ranks'] as const satisfies readonly StepId[];
const OUT: readonly StepId[] = [...NIGHT, ...FIRST];
const DAY = ALL.filter((id) => !OUT.includes(id) && id !== 'y6Quay' && id !== 'y6Chalk');

/** Until the mast is laid over the crack, at the bottom of the sea. */
const UNCROSSED = ALL.slice(0, ALL.indexOf('y6Islet'));
/** Before the way down to it is found. */
const ASHORE = ALL.slice(0, ALL.indexOf('y6Seabed'));

/** Mio, as the spring of the second year left the sleeve. */
const MIO = { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' } as const;

/**
 * The column of the road where the front rank stands, a tile nearer each time
 * the story moves on. The game never says so: one sees it, against the chalk.
 */
const FRONTS: readonly (readonly [front: number, steps: readonly StepId[]])[] = [
  [34, ['y6Ranks']],
  [33, ['y6Chalk']],
  [32, ['y6Lesson']],
  [31, ['y6Slip']],
  [30, ['y6Seabed']],
  [29, ['y6Catch']],
  [28, ['y6Wishes', 'y6Bed']],
  [27, ['y6Morning']],
  [26, ['y6Posts']],
];
/** On the road to the valley, those who wait, and the wall along it with a stroke a day. */
const ROAD: readonly CrowdDef[] = FRONTS.map(([front, steps]) => ({
  zone: 'outdoor',
  steps,
  // The day of the lesson over, some stand across the way to the shrine.
  areas: [
    `ranks-${front}`,
    ...(steps.includes('y6Slip') ? ['slip-1', 'slip-2', 'slip-3', 'slip-4', 'slip-5'] : []),
  ],
  facing: 'left',
  mood: 'ranks',
}));
const WALL = { from: 26, to: 34, row: 12 } as const;
const ofFront = (front: number): StepId | undefined =>
  FRONTS.find(([column]) => column === front)?.[1][0];
/** Low wall from one end to the other, chalked where a front has been. */
const CHALKED: readonly DecorDef[] = Array.from(
  { length: WALL.to - WALL.from + 1 },
  (_, i) => WALL.from + i,
).flatMap((x): DecorDef[] => {
  const since = ofFront(x);
  // Drawn the evening they stood there: seen from the morning after.
  const seen = since === undefined ? ALL.length : ALL.indexOf(since) + 1;
  return [
    { zone: 'outdoor', steps: ALL.slice(0, seen), props: [['roadWall', x, WALL.row]] },
    { zone: 'outdoor', steps: ALL.slice(seen), props: [['roadWallChalk', x, WALL.row]] },
  ];
});

const USUAL: readonly LineDef[] = (
  [
    ['outdoor', 'keeper', 'y6Tomo'],
    ['house', 'nao', 'y6Nao'],
    ['hall', 'ume', 'y6Ume'],
    ['hall', 'sora', 'y6Sora'],
    ['classroom', 'kiku', 'y6Kiku'],
    ['classroom', 'yuki', 'y6Yuki'],
    ['shrine', 'priest', 'y6Priest'],
    ['village', 'toki', 'y6Toki'],
    ['village', 'elder', 'y5Elder'],
    ['village', 'fisher', 'y5Fisher'],
  ] as const
).map(([zone, npc, dialogue]) => ({ zone, npc, steps: ALL, dialogue }));

const SPOTS: readonly SpotDef[] = [
  { zone: 'hall', area: 'sealed-door', steps: ALL, dialogue: 'y6Door' },
  { zone: 'seabed', area: 'crack-gap', steps: UNCROSSED, dialogue: 'y6CrackGap' },
  { zone: 'hall', area: 'founder', steps: ALL, dialogue: 'y2Founder' },
];

const SCENES: readonly SceneDef[] = [
  { zone: 'port', steps: ['y6Quay'], beat: 'y6Landed', dialogue: 'y6Landed' },
  {
    zone: 'port',
    steps: ['y6Quay'],
    beat: 'y6Welcomed',
    dialogue: 'y6Counts',
    area: 'quay',
  },
  {
    zone: 'outdoor',
    steps: ['y6Quay'],
    beat: 'y6Back',
    dialogue: 'y6Back',
    skip: 'y6FirstEvening',
  },
  {
    zone: 'outdoor',
    steps: FIRST,
    beat: 'y6FirstRank',
    dialogue: 'y6RankSeen',
    area: 'ranks-look',
    act: 'ranksSeen',
    skip: 'y6FirstMorning',
  },
  {
    zone: 'outdoor',
    steps: ['y6Chalk'],
    asked: 'mio',
    beat: 'y6ChalkSeen',
    dialogue: 'y6MioChalk',
    skip: 'y6ClassBell',
  },
  { zone: 'port', steps: ['y6Slip'], beat: 'y6Slipped', dialogue: 'y6Slipped' },
  { zone: 'seabed', steps: ['y6Seabed'], beat: 'y6SeabedIn', dialogue: 'y6SeabedIn' },
  {
    zone: 'seabed',
    steps: ['y6Seabed'],
    beat: 'y6CrackSeen',
    dialogue: 'y6CrackSeen',
    area: 'crack',
  },
  {
    zone: 'outdoor',
    steps: ['y6Posts'],
    asked: 'keeper',
    beat: 'y6Posted1',
    dialogue: 'y6TomoPosts',
    act: 'choosePosts',
    skip: 'y6NightFalls',
  },
  {
    zone: 'outdoor',
    steps: ['y6Gate'],
    asked: 'watchGate',
    beat: 'y6GateOver1',
    dialogue: 'y6GateReached',
    act: 'gateHeld',
  },
  {
    zone: 'outdoor',
    steps: ['y6Wall'],
    asked: 'watchWall',
    beat: 'y6WallOver1',
    dialogue: 'y6WallReached',
    act: 'wallHeld',
    skip: 'y6ToStrand',
  },
  {
    zone: 'port',
    steps: ['y6Strand'],
    asked: 'watchStrand',
    beat: 'y6StrandOver1',
    dialogue: 'y6StrandReached',
    act: 'strandHeld',
    skip: 'y6Dawn',
  },
];

export const YEAR_6_SKIPS = {
  y6FirstEvening: {
    lines: ['story.skip.allLit'],
    hour: 20.5,
    to: { zone: 'outdoor', spawn: 'gate-down' },
  },
  y6FirstMorning: { lines: ['story.skip.nobodySleeps'], hour: 8 },
  y6ClassBell: {
    lines: ['story.skip.classBell'],
    hour: 10,
    to: { zone: 'outdoor', spawn: 'gate-down' },
  },
  y6NightFalls: {
    lines: ['story.skip.noMoon'],
    hour: 21.5,
    to: { zone: 'outdoor', spawn: 'gate-down' },
  },
  y6ToStrand: {
    lines: ['story.skip.toStrand'],
    hour: 23.5,
    to: { zone: 'port', spawn: 'quay' },
  },
  y6Dawn: { lines: ['story.skip.vigilOver', 'story.skip.theyRest'], hour: 10 },
} as const satisfies Record<string, TimeSkip>;

export const year6: YearDef = {
  season: 'drought',
  steps: YEAR_6,
  sought: SOUGHT,
  nights: OUT,
  // It keeps its distance, this year, and lies down as soon as nobody walks.
  lags: { gap: 1, restMs: 1400 },
  rains: [],
  snows: [],
  mists: [],
  // Those who touch the wall, still; one of them gets through where a post gives.
  crowds: [
    ...ROAD,
    {
      zone: 'outdoor',
      steps: ['y6Gate'],
      areas: ['vigil-gate-ranks', 'ranks-26'],
      facing: 'up',
      mood: 'ranks',
      apart: [{ area: 'vigil-gate-one', kind: ASSAULTS.gate.kind }],
    },
    {
      zone: 'outdoor',
      steps: ['y6Wall'],
      areas: ['vigil-wall-ranks'],
      facing: 'right',
      mood: 'ranks',
      apart: [{ area: 'vigil-wall-one', kind: ASSAULTS.wall.kind }],
    },
    {
      zone: 'port',
      steps: ['y6Strand'],
      areas: ['vigil-strand-ranks'],
      facing: 'up',
      mood: 'ranks',
      apart: [{ area: 'vigil-strand-one', kind: ASSAULTS.strand.kind }],
    },
  ],
  evenings: {
    // The port usually has its own hour, at dusk: this time, one sees how far the sea has gone.
    y6Quay: { hour: 11, music: 'theme' },
    y6Ranks: { hour: 21, music: 'night', deserted: true },
    y6Posts: { hour: 17, music: 'theme', deserted: true },
    ...Object.fromEntries(
      NIGHT.map((id) => [id, { hour: 22, music: 'vigil', lanterns: 0.6, deserted: true }]),
    ),
  },
  garden: {},
  revealHints: [],
  lightHints: [],
  fieldsOpen: [],
  decor: [
    ...CHALKED,
    { zone: 'outdoor', steps: NIGHT, props: [['barredGate', 20, 27]] },
    { zone: 'hall', steps: ALL, props: [['founderScreen', 13, 4]] },
    { zone: 'hearth', steps: ALL, props: [['oldHearth', 13, 9]] },
    // The one who does not know it any more, by its burrow.
    { zone: 'outdoor', steps: ALL, props: [['burrow', 2, 19]] },
    // Where the crack at the bottom of the sea can be crossed, once something is laid there.
    { zone: 'seabed', steps: UNCROSSED, props: [['openCrack', 25, 38]], barrier: true },
    {
      zone: 'seabed',
      steps: ALL.slice(UNCROSSED.length),
      props: [['mastBridge', 25, 41]],
    },
    // What the years before left: the stone of the lake, and he is gone from under it; Toki's fire.
    {
      zone: 'pass',
      steps: ALL,
      props: [['splitStone', 14, 8]],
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
  companions: [],
  heldWays: [
    { zone: 'strand', to: 'strand', steps: ALL, dialogue: 'y3OnlySea' },
    { zone: 'outdoor', to: 'valley', steps: ALL, dialogue: 'y6ValleyShut' },
    // Nobody leaves their post.
    ...(['pass', 'shrine', 'fields'] as const).map((to) => ({
      zone: 'outdoor' as const,
      to,
      steps: OUT,
      dialogue: 'y6NobodyOut' as const,
    })),
    { zone: 'port', to: 'seabed', steps: ASHORE, dialogue: 'y6SeaLater' },
    { zone: 'port', to: 'seabed', steps: NIGHT, dialogue: 'y6NobodyOut' },
    { zone: 'port', to: 'shrine', steps: NIGHT, dialogue: 'y6NobodyOut' },
  ],
  cast: [
    {
      zone: 'port',
      npc: 'director',
      point: 'quay-director',
      steps: ['y6Quay'],
      sheet: 'director',
      facing: 'down',
      dialogue: 'y6DirectorQuay',
    },
    {
      zone: 'port',
      npc: 'kidRose',
      point: 'quay-kidRose',
      steps: ['y6Quay'],
      sheet: 'kidRose',
      facing: 'left',
      dialogue: 'y6KidQuay',
    },
    {
      zone: 'port',
      npc: 'fisher',
      point: 'quay-fisher',
      steps: ['y6Quay'],
      sheet: 'fisher',
      facing: 'down',
      dialogue: 'y6FisherQuay',
    },
    ...(
      [
        ['mio', MIO, 'y6MioLeaves'],
        ['keeper', 'keeper', 'y6TomoKnows'],
        ['nao', 'nao', 'y6NaoRank'],
        ['kiku', 'kiku', 'y6KikuRank'],
      ] as const
    ).map(([npc, sheet, dialogue]): CastDef => ({
      zone: 'outdoor',
      npc,
      point: `ranks-${npc}`,
      steps: FIRST,
      sheet,
      facing: 'right',
      dialogue,
    })),
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'chalk-mio',
      steps: ['y6Chalk'],
      sheet: MIO,
      facing: 'up',
      dialogue: 'y6MioAtWall',
    },
    {
      zone: 'classroom',
      npc: 'director',
      point: 'board-director',
      works: true,
      steps: ['y6Lesson', 'y6Slip'],
      sheet: 'director',
      facing: 'down',
      dialogue: 'y6DirectorClass',
    },
    // The teacher sits with the class, that once.
    {
      zone: 'classroom',
      npc: 'kiku',
      point: 'table-kiku',
      steps: ['y6Lesson', 'y6Slip'],
      sheet: 'kiku',
      facing: 'up',
      dialogue: 'y6KikuClass',
    },
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'party-nao',
      steps: DAY,
      sheet: MIO,
      facing: 'right',
      dialogue: 'y6Mio',
    },
    {
      zone: 'outdoor',
      npc: 'mioHayute',
      sheet: 'hayute',
      after: 'y2MioBind',
      point: 'feast-hayute',
      steps: DAY,
      facing: 'down',
      dialogue: 'y3MioHayuteAfter',
    },
    {
      zone: 'outdoor',
      npc: 'lostOne',
      sheet: 'tsuzumo',
      point: 'burrow-lost',
      steps: ALL,
      facing: 'down',
      dialogue: 'y6Lost',
    },
    // By the empty place, still.
    ...HOUSE_IDS.flatMap((rivalOf): CastDef[] => [
      {
        zone: CEREMONY.zone,
        npc: 'rival',
        point: `vigil-${rivalOf}`,
        steps: ALL,
        rivalOf,
        sheet: 'ren',
        facing: 'down',
        dialogue: 'y6Ren',
      },
      {
        zone: CEREMONY.zone,
        npc: 'renShiki',
        point: `vigil-shiki-${rivalOf}`,
        steps: ALL,
        rivalOf,
        sheet: shikiOf(rivalOf),
        facing: 'left',
        dialogue: 'y5RenShikiEmpty',
      },
    ]),
  ],
  // Sensei Hoshi took the creatures of the valley away, and the caretaker went with him.
  absent: [
    { zone: 'outdoor', npc: 'sensei', steps: ALL },
    { zone: 'outdoor', npc: 'rival', steps: ALL },
    { zone: 'house', npc: 'caretaker', steps: ALL },
    // Out in the night, by a post or on the way to one.
    { zone: 'outdoor', npc: 'keeper', steps: NIGHT },
    { zone: 'classroom', npc: 'kiku', steps: OUT },
    { zone: 'house', npc: 'nao', steps: FIRST },
    { zone: 'shrine', npc: 'director', steps: ['y6Lesson', 'y6Slip'] },
  ],
  lines: [],
  usual: USUAL,
  scenes: SCENES,
  spots: SPOTS,
  duels: [],
};
