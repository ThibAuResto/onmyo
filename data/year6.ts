/**
 * Year 6 of the story (docs/year-6.md), on the engine of data/story.ts. It is being
 * made: `y6Soon` says how far. Texts are provisional.
 */
import { ASSAULTS } from './vigil';
import type { StepDef } from '../src/core/story/steps';
import { CEREMONY } from './ceremony';
import { HOUSE_IDS, shikiOf } from './houses';
import type {
  CastDef,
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
  // The night to try, before the days that lead to it are made (#495): it goes back after `y6Unseen`.
  { id: 'y6Posts', done: (s) => s.has('y6Posted1') },
  { id: 'y6Gate', done: (s) => s.has('y6GateOver1') },
  { id: 'y6Wall', done: (s) => s.has('y6WallOver1') },
  { id: 'y6Strand', done: (s) => s.has('y6StrandOver1') },
  /** What comes next is still to be made: this goes down the list as the year is. */
  { id: 'y6Soon', done: () => false },
  { id: 'y6Quay', done: (s) => s.has('y6Back') },
  { id: 'y6Ranks', done: (s) => s.has('y6FirstRank') },
  { id: 'y6Chalk', done: (s) => s.has('y6ChalkSeen') },
  { id: 'y6Lesson', done: (s) => s.taught },
  { id: 'y6Slip', done: (s) => s.has('y6Slipped') },
  { id: 'y6Seabed', done: (s) => s.has('y6CrackSeen') },
  { id: 'y6Catch', done: (s) => s.caught.some((species) => s.wanted.includes(species)) },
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
const DAY = ALL.filter((id) => !NIGHT.some((night) => night === id));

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
  { zone: 'hall', area: 'founder', steps: ALL, dialogue: 'y2Founder' },
];

const SCENES: readonly SceneDef[] = [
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
  nights: NIGHT,
  rains: [],
  snows: [],
  mists: [],
  // Those who touch the wall, still; one of them gets through where a post gives.
  crowds: [
    {
      zone: 'outdoor',
      steps: ['y6Gate'],
      areas: ['vigil-gate-ranks'],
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
    { zone: 'outdoor', steps: NIGHT, props: [['barredGate', 20, 27]] },
    { zone: 'hall', steps: ALL, props: [['founderScreen', 13, 4]] },
    { zone: 'hearth', steps: ALL, props: [['oldHearth', 13, 9]] },
    // The one who does not know it any more, by its burrow.
    { zone: 'outdoor', steps: ALL, props: [['burrow', 2, 19]] },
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
  companions: [],
  heldWays: [
    { zone: 'strand', to: 'strand', steps: ALL, dialogue: 'y3OnlySea' },
    { zone: 'outdoor', to: 'valley', steps: ALL, dialogue: 'y6ValleyShut' },
    // Nobody leaves their post.
    ...(['pass', 'shrine', 'fields'] as const).map((to) => ({
      zone: 'outdoor' as const,
      to,
      steps: NIGHT,
      dialogue: 'y6NobodyOut' as const,
    })),
    { zone: 'port', to: 'shrine', steps: NIGHT, dialogue: 'y6NobodyOut' },
  ],
  cast: [
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'party-nao',
      steps: DAY,
      sheet: { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' },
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
    { zone: 'classroom', npc: 'kiku', steps: NIGHT },
  ],
  lines: [],
  usual: USUAL,
  scenes: SCENES,
  spots: SPOTS,
  duels: [],
};
