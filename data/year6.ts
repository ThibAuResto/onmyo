/**
 * Year 6 of the story (docs/year-6.md), on the engine of data/story.ts. It is being
 * made. Texts are provisional.
 */
import { NIGHTS, POSTS, type NightDef } from './vigil';
import type { PostId } from '../src/core/vigil/vigil';
import type { CrowdDef } from './crowds';
import { ANSWER, TOMORROW } from './tomorrow';
import type { StepDef } from '../src/core/story/steps';
import { CEREMONY } from './ceremony';
import { TYPE_CHART } from './combat/types';
import type { SheetKey } from './characters';
import { FAREWELL } from './farewell';
import { HOUSE_IDS, HOUSE_TYPES, shikiOf, type HouseId } from './houses';
import { KEEPER } from './keeper';
import { LITTLE_ONES } from './examNight';
import { ART_PALETTE as P } from './palette';
import { UNSEEN } from './morning';
import { rivalHouse } from '../src/core/ceremony/ceremony';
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
  'y6ReadNao',
  'y6ReadMio',
  'y6ReadYuki',
  'y6ReadDirector',
  'y6ReadRen',
  'y6ReadSora',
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
  'y6WayNeeded',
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
  'y6FileLeaves',
  'y6SandHeld',
  'y6Crossed',
  'y6ExamPassed',
  /** Back alone, for the shiki; and the one answer. */
  'y6GoesBack',
  'y6SchoolTaken',
  'y6AtYourPlace',
  'y6Tomorrow',
] as const;

/** What each hung on the bamboo, from left to right. */
const WISHES = [
  ['nao', 'y6ReadNao', 'y6WishNao'],
  ['mio', 'y6ReadMio', 'y6WishMio'],
  ['yuki', 'y6ReadYuki', 'y6WishYuki'],
  ['director', 'y6ReadDirector', 'y6WishDirector'],
  ['ren', 'y6ReadRen', 'y6WishRen'],
  ['sora', 'y6ReadSora', 'y6WishSora'],
] as const;
const READ = WISHES.map(([, beat]) => beat);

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
  { id: 'y6Wishes', done: (s) => READ.every((beat) => s.has(beat)) },
  { id: 'y6Write', done: (s) => s.has('y6Wished') },
  { id: 'y6Bed', done: (s) => s.has('y6BedMade') },
  { id: 'y6Priest', done: (s) => s.has('y6Unseen') },
  { id: 'y6Morning', done: (s) => s.has('y6RenKnows') },
  { id: 'y6Posts', done: (s) => s.has('y6Posted1') },
  { id: 'y6Gate', done: (s) => s.has('y6GateOver1') },
  { id: 'y6Wall', done: (s) => s.has('y6WallOver1') },
  { id: 'y6Strand', done: (s) => s.has('y6StrandOver1') },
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
  { id: 'y6Alone', done: (s) => s.has('y6SchoolTaken') },
  /** It ends the year. */
  { id: 'y6Answer', done: (s) => s.has('y6Tomorrow') },
] as const satisfies readonly StepDef<string, StoryState>[];

const SOUGHT: Readonly<Partial<Record<StepId, Sought>>> = {
  y6Wishes: { beats: READ },
  y6Hidden: { beats: HIDDEN },
};

const ALL: readonly StepId[] = YEAR_6.map((step) => step.id);
/** From dusk to dawn, a post after the other: another one first each night (data/vigil.ts). */
export const VIGIL_NIGHTS = [
  { gate: 'y6Gate', wall: 'y6Wall', strand: 'y6Strand' },
  { wall: 'y6Wall2', strand: 'y6Strand2', gate: 'y6Gate2' },
  // The gate is open: nobody holds it.
  { strand: 'y6Strand3', wall: 'y6Wall3', gate: 'y6Gate3' },
] as const satisfies readonly Readonly<Record<PostId, StepId>>[];
const NIGHT: readonly StepId[] = VIGIL_NIGHTS.flatMap((night) => Object.values(night));
/** The steps where the posts are held. */
export const VIGIL_STEPS: ReadonlySet<StepId> = new Set(NIGHT);
/** The days before, the posts still to be given out. */
const EVES = ['y6Posts', 'y6Posts2', 'y6Posts3'] as const satisfies readonly StepId[];
/** The evening of the first rank: everyone at the end of the road. */
const FIRST = ['y6Ranks'] as const satisfies readonly StepId[];
/** The evening of the wishes, everyone in the courtyard. */
const PARTY = ['y6Wishes', 'y6Write'] as const satisfies readonly StepId[];
const OUT: readonly StepId[] = [...NIGHT, ...FIRST];
const DAY = ALL.filter(
  (id) =>
    !OUT.includes(id) &&
    !PARTY.some((step) => step === id) &&
    id !== 'y6Quay' &&
    id !== 'y6Chalk' &&
    ALL.indexOf(id) < ALL.indexOf('y6Hidden'),
);

/** Until the mast is laid over the crack, at the bottom of the sea. */
const UNCROSSED = ALL.slice(0, ALL.indexOf('y6Islet'));
/** The guardian of the third house: asleep, then as he was found, then his place. */
const ASLEEP = ALL.slice(0, ALL.indexOf('y6Priest'));
const FOUND = ['y6Priest', 'y6Morning'] as const satisfies readonly StepId[];
const ONE_LEFT = ALL.slice(ALL.indexOf('y6Morning') + 1);
/** By Ren's house: the third, that Ren's own would beat, and the player's. */
export const OTHERS = HOUSE_IDS.map((rivalOf) => {
  const third = rivalHouse(rivalOf, HOUSE_TYPES, TYPE_CHART);
  return { rivalOf, third, own: rivalHouse(third, HOUSE_TYPES, TYPE_CHART) };
});

/** Once the bamboo is thrown to the sea, that does not take it. */
const THROWN = ALL.slice(ALL.indexOf('y6Bed'));
/** Before the way down to it is found. */
const ASHORE = ALL.slice(0, ALL.indexOf('y6Seabed'));

/** Mio, as the spring of the second year left the sleeve. */
const MIO = { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' } as const;

/**
 * The column of the road where the front rank stands, a tile nearer each time
 * the story moves on. The game never says so: one sees it, against the chalk.
 */
/** The darkest night: the ranks over the wall, and the last guardian before the door. */
const DARKEST = ['y6Hill', 'y6Keeper'] as const satisfies readonly StepId[];
/** Once it is over, for the rest of the year. */
const AFTER_HIM = ALL.slice(ALL.indexOf('y6Keeper') + 1);

/** To the house across the water and back, Ren along. */
const ACROSS = ['y6Islet', 'y6House'] as const satisfies readonly StepId[];

/** The exam's night: nobody is left in the school but five who hide. */
const BY_NIGHT = ['y6Hidden', 'y6Crossing'] as const satisfies readonly StepId[];
/** Safe in Asanagi, all but one. */
const SAFE = ALL.slice(ALL.indexOf('y6Count'));
const GONE: readonly StepId[] = [...BY_NIGHT, ...SAFE];
/** Back alone, where nobody should. */
const BACK = ['y6Alone', 'y6Answer'] as const satisfies readonly StepId[];
/** The school is shut, and they pack. */
const PACKING = AFTER_HIM.filter((id) => id !== 'y6Shut' && !GONE.includes(id));
/** Those who wait on the quay, to walk with the file. */
const LAST_ONES = [
  ['keeper', 'keeper', 'lantern-sensei', 'y6TomoQuay'],
  ['yuki', 'yuki', 'lantern-yuki', 'y6YukiQuay'],
  ['kiku', 'kiku', 'lantern-kiku', 'y6KikuQuay'],
] as const;

const FRONTS: readonly (readonly [front: number, steps: readonly StepId[]])[] = [
  [34, ['y6Ranks']],
  [33, ['y6Chalk']],
  [32, ['y6Lesson']],
  [31, ['y6Slip']],
  [30, ['y6Seabed']],
  [29, ['y6Catch']],
  [28, ['y6Wishes', 'y6Write', 'y6Bed']],
  [27, ['y6Priest', 'y6Morning']],
  [26, ['y6Posts']],
  [25, ['y6Posts2']],
  [24, ['y6Posts3', 'y6Duel', ...AFTER_HIM]],
];
/** On the road to the valley, those who wait, and the wall along it with a stroke a day. */
const ROAD: readonly CrowdDef[] = FRONTS.map(([front, steps]) => ({
  zone: 'outdoor',
  steps,
  // The day of the lesson over, some stand across the way to the port.
  areas: [`ranks-${front}`, ...(steps.includes('y6Slip') ? ['slip-1', 'slip-2', 'slip-3'] : [])],
  facing: 'left',
  mood: 'ranks',
}));
/** Those who touch the wall, still; one of them gets through where a post gives. */
const RANKS: readonly CrowdDef[] = NIGHTS.flatMap((night, i) =>
  (Object.entries(night) as [PostId, NightDef][]).map(([post, { ranks, area, kind }]) => ({
    zone: POSTS[post].zone,
    steps: [VIGIL_NIGHTS[i]?.[post] ?? 'y6Gate3'],
    areas: ranks,
    facing: post === 'wall' ? ('right' as const) : ('up' as const),
    mood: 'ranks' as const,
    apart: [{ area, kind }],
  })),
);
export const WALL = { from: 26, to: 34, row: 12 } as const;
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

/** The last one, bound again. */
export const SEALED = {
  ardemont: 'guardianAobiSealed',
  sagemer: 'guardianKawaroSealed',
  sylvegarde: 'guardianTakoroSealed',
} as const satisfies Record<HouseId, SheetKey>;

/** Where each guardian sits, before the hall. */
export const COURT = {
  ardemont: [6, 4],
  sagemer: [11, 4],
  sylvegarde: [16, 4],
} as const satisfies Record<HouseId, readonly [number, number]>;

/** The days after the third night. */
const AFTER_SORA = ['y6Duel'] as const satisfies readonly StepId[];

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
  ...WISHES.flatMap(([who, beat, dialogue]): SpotDef[] => [
    {
      zone: 'outdoor',
      area: `wish-${who}`,
      steps: ['y6Wishes'],
      dialogue,
      beat,
    },
    {
      zone: 'outdoor',
      area: `wish-${who}`,
      steps: ['y6Write'],
      dialogue,
    },
  ]),
  ...OTHERS.flatMap(({ rivalOf, third }): SpotDef[] => {
    const { found, later } = UNSEEN.left[third];
    const his = { zone: CEREMONY.zone, area: `court-${third}`, rivalOf } as const;
    return [
      { ...his, steps: FOUND, dialogue: found },
      { ...his, steps: ONE_LEFT, dialogue: later },
    ];
  }),
  { zone: 'port', area: 'wishes', steps: THROWN, dialogue: 'y6WishesStay' },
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
    steps: ['y6Wishes'],
    beat: 'y6WishesIn',
    dialogue: 'y6WishesIn',
    then: 'y6WishesLaugh',
  },
  {
    zone: 'outdoor',
    steps: ['y6Write'],
    asked: 'nao',
    beat: 'y6Wished',
    dialogue: 'y6NaoPaper',
    // Kept, and it weighs nothing (docs/year-6.md, step 5).
    chat: [
      {
        ask: 'y6WishAsk',
        replies: [
          { say: 'y6WishedRice', beat: 'y6WishRice' },
          { say: 'y6WishedTogether', beat: 'y6WishTogether' },
          { say: 'y6WishedBlank', beat: 'y6WishBlank' },
        ],
      },
    ],
    skip: 'y6BambooThrown',
  },
  {
    zone: 'house',
    steps: ['y6Bed'],
    beat: 'y6BedMade',
    dialogue: 'y6SoraBed',
    area: 'sora-bed',
    skip: 'y6SoraSought',
  },
  {
    zone: 'hall',
    steps: ['y6Priest'],
    asked: 'priest',
    beat: 'y6Unseen',
    dialogue: 'y6PriestSits',
  },
  {
    zone: CEREMONY.zone,
    steps: ['y6Morning'],
    beat: 'y6RenKnows',
    before: 'takesTheirPart',
    dialogue: UNSEEN.last,
    area: 'court',
    skip: 'y6OneLeft',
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
  {
    zone: 'outdoor',
    steps: ['y6Posts2'],
    asked: 'keeper',
    beat: 'y6Posted2',
    dialogue: 'y6TomoPosts2',
    act: 'choosePosts',
    skip: 'y6NightFalls2',
  },
  {
    zone: 'outdoor',
    steps: ['y6Wall2'],
    asked: 'watchWall',
    beat: 'y6WallOver2',
    dialogue: 'y6WallReached2',
    act: 'wallHeld',
    skip: 'y6ToStrand2',
  },
  // The bell comes first, then whoever watches there.
  {
    zone: 'port',
    steps: ['y6Strand2'],
    beat: 'y6BellRang',
    dialogue: 'y6BellFar',
    act: 'bellRings',
  },
  {
    zone: 'port',
    steps: ['y6Strand2'],
    asked: 'watchStrand',
    beat: 'y6StrandOver2',
    dialogue: 'y6StrandReached2',
    act: 'strandHeld',
    skip: 'y6ToGate',
  },
  {
    zone: 'outdoor',
    steps: ['y6Gate2'],
    asked: 'watchGate',
    beat: 'y6GateOver2',
    dialogue: 'y6GateReached2',
    act: 'gateHeld',
    skip: 'y6Dawn',
  },
  {
    zone: 'outdoor',
    steps: ['y6Posts3'],
    asked: 'keeper',
    beat: 'y6Posted3',
    dialogue: 'y6TomoPosts3',
    act: 'choosePosts',
    skip: 'y6NightFalls3',
  },
  {
    zone: 'port',
    steps: ['y6Strand3'],
    asked: 'watchStrand',
    beat: 'y6StrandOver3',
    dialogue: 'y6StrandReached3',
    act: 'strandHeld',
    skip: 'y6ToGate',
  },
  {
    zone: 'outdoor',
    steps: ['y6Wall3'],
    asked: 'watchWall',
    beat: 'y6WallOver3',
    dialogue: 'y6WallReached3',
    act: 'wallHeld',
  },
  {
    zone: 'outdoor',
    steps: ['y6Gate3'],
    beat: 'y6Offered',
    dialogue: 'y6GateOpen',
    area: 'open-gate',
    act: 'hoshiOffers',
    skip: 'y6ByCourtesy',
  },
  {
    zone: 'outdoor',
    steps: ['y6Duel'],
    beat: 'y6RenDuelled',
    dialogue: 'y6RenThere',
    area: 'duel-near',
    met: ['duelRen'],
    act: 'duelsOnceMore',
    skip: 'y6NoReason',
  },
  {
    zone: 'outdoor',
    steps: ['y6Hill'],
    beat: 'y6OverTheWall',
    dialogue: 'y6Darkest',
    act: 'overTheWall',
  },
  {
    zone: 'outdoor',
    steps: ['y6Shut'],
    beat: 'y6KeeperOver',
    dialogue: 'y6Dawns',
    act: 'lastMorning',
    skip: 'y6BellAtDawn',
  },
  {
    zone: 'hall',
    steps: ['y6Shut'],
    beat: 'y6SchoolShut',
    dialogue: { soothed: 'y6ShutOverHole', repelled: 'y6ShutTooTight' },
  },
  // The house across the water: the one who said no, again.
  { zone: 'outdoor', steps: ['y6Islet'], beat: 'y6WayNeeded', dialogue: 'y6WayNeeded' },
  {
    zone: 'seabed',
    steps: ['y6Islet'],
    beat: 'y6CrackCrossed',
    dialogue: 'y6MastLaid',
    area: 'crack',
  },
  {
    zone: 'farRoom',
    steps: ['y6Islet'],
    beat: 'y6HouseIn',
    dialogue: 'y6HouseIn',
    act: 'farWindow',
  },
  {
    zone: 'farRoom',
    steps: ['y6House'],
    beat: 'y6HouseRead',
    dialogue: 'y6HouseWords',
    revealed: 'evenings',
    act: 'waysPart',
    skip: 'y6SideBySide',
  },
  // The exam: no examiner, and no written paper.
  {
    zone: 'outdoor',
    steps: ['y6Exam'],
    beat: 'y6ExamBegun',
    dialogue: 'y6KikuList',
    asked: 'kiku',
    skip: 'y6LightsOut',
  },
  ...LITTLE_ONES.map(({ zone, beat, area, found, comes }): SceneDef => ({
    zone,
    steps: ['y6Hidden'],
    beat,
    dialogue: found,
    lit: area,
    before: comes,
  })),
  {
    zone: 'port',
    steps: ['y6Crossing'],
    beat: 'y6FileLeaves',
    dialogue: 'y6FileLeaves',
  },
  {
    zone: 'seabed',
    steps: ['y6Crossing'],
    beat: 'y6SandHeld',
    dialogue: 'y6SandLoud',
    area: 'sand-opens',
    act: 'sandOpens',
  },
  {
    zone: 'seabed',
    steps: ['y6Crossing'],
    beat: 'y6Crossed',
    dialogue: 'y6SeesFires',
    area: 'to-asanagi',
    skip: 'y6ToAsanagi',
  },
  {
    zone: 'village',
    steps: ['y6Count'],
    beat: 'y6ExamPassed',
    dialogue: 'y6CountStarts',
    act: 'countAloud',
  },
  {
    zone: 'village',
    steps: ['y6Alone'],
    beat: 'y6GoesBack',
    dialogue: 'y6GoesBack',
    area: 'back-alone',
    skip: 'y6SameWay',
  },
  {
    zone: 'outdoor',
    steps: ['y6Alone'],
    beat: 'y6SchoolTaken',
    before: 'ranksPart',
    dialogue: 'y6SchoolTaken',
  },
  {
    zone: 'hall',
    steps: ['y6Answer'],
    beat: 'y6AtYourPlace',
    before: 'ranksPart',
    dialogue: 'y6AtYourPlace',
    act: 'hoshiPoints',
    then: 'y6HisChin',
  },
  {
    zone: 'hall',
    steps: ['y6Answer'],
    beat: 'y6Tomorrow',
    dialogue: 'y6AgainstDoor',
    // A step short of it: one sees it lie there.
    area: 'answer-near',
    act: 'onlyAnswer',
    endsYear: 'year6',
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
  y6BambooThrown: { lines: ['story.skip.bambooThrown', 'story.skip.bambooStays'], hour: 5.4 },
  y6SoraSought: { lines: ['story.skip.soraSought', 'story.skip.nextBell'], hour: 8 },
  y6OneLeft: {
    lines: ['story.skip.oneLeft'],
    hour: 17,
    to: { zone: 'outdoor', spawn: 'shrine-path' },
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
  y6NightFalls2: {
    lines: ['story.skip.secondNight'],
    hour: 21.5,
    to: { zone: 'outdoor', spawn: 'gate-down' },
  },
  y6ToStrand2: {
    lines: ['story.skip.farBell'],
    hour: 23.5,
    to: { zone: 'port', spawn: 'quay' },
  },
  y6ToGate: {
    lines: ['story.skip.toGate'],
    hour: 1,
    to: { zone: 'outdoor', spawn: 'gate-down' },
  },
  y6NightFalls3: {
    lines: ['story.skip.thirdNight'],
    hour: 21.5,
    to: { zone: 'port', spawn: 'quay' },
  },
  y6ByCourtesy: { lines: ['story.skip.byCourtesy', 'story.skip.noFourth'], hour: 9 },
  y6NoReason: {
    lines: ['story.skip.noReason', 'story.skip.darkest'],
    hour: 23,
    to: { zone: 'outdoor', spawn: 'house-door' },
  },
  y6BellAtDawn: {
    lines: ['story.skip.hisBell'],
    hour: 8,
    to: { zone: 'outdoor', spawn: 'keeper-after' },
  },
  y6SideBySide: {
    lines: ['story.skip.sideBySide'],
    hour: 17,
    to: { zone: 'outdoor', spawn: 'gate-down' },
  },
  y6LightsOut: {
    lines: ['story.skip.lightsOut', 'story.skip.fiveMissing'],
    hour: 22,
    to: { zone: 'outdoor', spawn: 'hall-door' },
  },
  y6ToAsanagi: {
    lines: ['story.skip.toAsanagi'],
    hour: 23,
    to: { zone: 'village', spawn: 'square' },
  },
  y6SameWay: {
    lines: ['story.skip.sameWay'],
    hour: 23,
    to: { zone: 'seabed', spawn: 'asanagi' },
  },
  y6Dawn: { lines: ['story.skip.vigilOver', 'story.skip.theyRest'], hour: 10 },
} as const satisfies Record<string, TimeSkip>;

export const year6: YearDef = {
  season: 'drought',
  // The third house's lanterns go out, and the theme loses what it had left.
  turn: { beat: 'y6Unseen', season: 'drought' },
  steps: YEAR_6,
  sought: SOUGHT,
  // By lantern too, the way across.
  nights: [...OUT, 'y6Crossing', ...BACK],
  // It keeps its distance, this year, and lies down as soon as nobody walks.
  lags: { gap: 1, restMs: 1400 },
  strays: { after: 'y6FileLeaves', until: 'y6Tomorrow' },
  rains: [],
  snows: [],
  mists: [],
  crowds: [
    // The school is theirs, but for a way through.
    {
      zone: 'outdoor',
      steps: BACK,
      areas: [
        'taken-south',
        'taken-south-east',
        'taken-west',
        'taken-path-west',
        'taken-path-east',
        'ranks-24',
      ],
      facing: 'up',
      mood: 'ranks',
    },
    {
      zone: 'hall',
      steps: BACK,
      areas: ['taken-hall-left', 'taken-hall-right'],
      facing: 'up',
      mood: 'ranks',
    },
    {
      zone: 'port',
      steps: BACK,
      areas: ['taken-strand-west', 'taken-strand-east'],
      facing: 'up',
      mood: 'ranks',
    },
    {
      zone: 'seabed',
      steps: BACK,
      areas: ['last-rank-west', 'last-rank-east'],
      facing: 'up',
      mood: 'ranks',
    },
    { zone: 'outdoor', steps: DARKEST, areas: ['over-wall'], facing: 'up', mood: 'ranks' },
    // Bound again, he stopped them where they stood.
    {
      zone: 'outdoor',
      steps: AFTER_HIM,
      ending: 'repelled',
      areas: ['over-stopped', 'ranks-24'],
      facing: 'up',
      mood: 'ranks',
    },
    // The last rank, across the bottom of the sea.
    {
      zone: 'seabed',
      steps: ['y6Crossing'],
      areas: ['last-rank-west', 'last-rank-east'],
      facing: 'up',
      mood: 'ranks',
    },
    ...ROAD,
    ...RANKS,
    // Through the gate, on either side of a lane.
    {
      zone: 'outdoor',
      steps: ['y6Gate3'],
      areas: ['open-gate-west', 'open-gate-east', 'open-gate-left', 'open-gate-right', 'ranks-24'],
      facing: 'up',
      mood: 'ranks',
    },
  ],
  evenings: {
    // The port usually has its own hour, at dusk: this time, one sees how far the sea has gone.
    y6Quay: { hour: 11, music: 'theme' },
    y6Ranks: { hour: 21, music: 'night', deserted: true },
    ...Object.fromEntries(PARTY.map((id) => [id, { hour: 19.8, music: 'wishes', deserted: true }])),
    // The morning nobody saw him go: whatever the clock says, it is that morning.
    y6Priest: { hour: 8, music: 'theme' },
    y6Morning: { hour: 9, music: 'theme' },
    // No music but his, and the dawn after.
    y6Hill: { hour: 22, music: 'vigil', lanterns: 0.6, deserted: true },
    y6Keeper: { hour: 22, music: 'lastGuardian', lanterns: 0.6, deserted: true },
    y6Shut: { hour: 6.2, music: 'theme' },
    ...Object.fromEntries(ACROSS.map((id) => [id, { hour: 18.3, music: 'coast' }])),
    // Nobody has lit anything: one sees by Akari.
    y6Hidden: {
      hour: 22,
      music: 'night',
      lanterns: 0,
      deserted: true,
      empty: true,
      dark: P.indigo[1],
      byAkari: true,
    },
    y6Crossing: { hour: 22.5, music: 'coast', lanterns: 0.5, deserted: true, empty: true },
    // All the fires at once.
    y6Count: { hour: 20.5, music: 'wishes', empty: true },
    // The fires die down behind; at the school, not a sound.
    y6Alone: { hour: 23, music: 'coast', lanterns: 0.5, deserted: true, empty: true },
    y6Answer: {
      hour: 23,
      music: 'night',
      level: 0,
      lanterns: 0,
      deserted: true,
      empty: true,
      dark: P.indigo[1],
      byAkari: true,
    },
    ...Object.fromEntries(EVES.map((id) => [id, { hour: 17, music: 'theme', deserted: true }])),
    ...Object.fromEntries(
      NIGHT.map((id) => [id, { hour: 22, music: 'vigil', lanterns: 0.6, deserted: true }]),
    ),
  },
  // Tomo has opened the gate, and will walk before them.
  garden: Object.fromEntries(GONE.map((id) => [id, { left: true }])),
  revealHints: [],
  lightHints: ['y6Hidden'],
  fieldsOpen: [],
  decor: [
    ...CHALKED,
    {
      zone: 'outdoor',
      steps: NIGHT.filter((id) => id !== 'y6Gate3'),
      props: [['barredGate', 20, 27]],
    },
    { zone: 'hall', steps: ALL, props: [['founderScreen', 13, 4]] },
    // Someone has lit the way to the door: one must see who stands there.
    {
      zone: 'outdoor',
      steps: DARKEST,
      props: [
        ['paperLantern', 7, 9],
        ['paperLantern', 11, 9],
      ],
    },
    // Let go, he holds nothing up any more.
    {
      zone: 'outdoor',
      steps: AFTER_HIM,
      after: 'y6KeeperOver',
      ending: 'soothed',
      props: [['fallenWing', 11, 7]],
    },
    { zone: 'hall', steps: AFTER_HIM, ending: 'soothed', props: [['brokenFloor', 10, 5]] },
    // Bound again, his knot pulls on every creature: the little ones' do not wake up,
    // and are carried away with the rest.
    {
      zone: 'hall',
      steps: ['y6Shut', ...PACKING],
      ending: 'repelled',
      props: [
        ['asleepHayute', 7, 9],
        ['asleepIwabe', 11, 7],
        ['asleepTeruga', 11, 10],
      ],
    },
    ...OTHERS.flatMap(({ rivalOf, own }): DecorDef[] => [
      {
        zone: CEREMONY.zone,
        rivalOf,
        steps: [...DARKEST, ...AFTER_HIM],
        props: [[UNSEEN.left[own].trace, ...COURT[own]]],
      },
    ]),
    // One book too few, and a barrow of the others.
    { zone: 'classroom', steps: GONE, props: [['leftBook', 6, 8]] },
    // Cleared, but for what Nao left.
    {
      zone: 'hall',
      steps: BACK,
      without: 'mealTable',
      props: [
        ['bareTable', 4, 7],
        ['bareTable', 4, 10],
        ['soupTable', 12, 7],
        ['bareTable', 12, 10],
      ],
    },
    { zone: 'outdoor', steps: PACKING, props: [['bookBarrow', 27, 8]] },
    { zone: 'port', steps: BY_NIGHT, props: [['bookBarrow', 19, 11]], until: 'y6FileLeaves' },
    {
      zone: 'village',
      steps: SAFE,
      props: [
        ['bookBarrow', 14, 15],
        ['asleepHayute', 12, 18],
        ['asleepTeruga', 14, 19],
        ['asleepIwabe', 13, 20],
        ['paperLantern', 17, 12],
        ['paperLantern', 25, 18],
      ],
    },
    // Toki has put lanterns out, to be seen from the bottom of the sea.
    {
      zone: 'seabed',
      steps: ['y6Crossing'],
      props: [
        ['paperLantern', 30, 22],
        ['paperLantern', 36, 26],
        ['paperLantern', 41, 23],
        ['paperLantern', 44, 26],
        ['paperLantern', 46, 23],
      ],
    },
    { zone: 'hearth', steps: ALL, props: [['oldHearth', 13, 9]] },
    // The one who does not know it any more, by its burrow.
    { zone: 'outdoor', steps: ALL, props: [['burrow', 2, 19]] },
    {
      zone: 'outdoor',
      steps: PARTY,
      props: [
        ['wishBamboo', 8, 13],
        ['paperLantern', 7, 13],
        ['paperLantern', 14, 13],
      ],
    },
    // Behind the boat, what was left of the sea: gone the next time one comes down.
    { zone: 'port', steps: ['y6Quay'], props: [['lastSea', 0, 29]] },
    { zone: 'port', steps: THROWN, props: [['wishBambooDown', 7, 13]] },
    ...OTHERS.flatMap(({ rivalOf, third }): DecorDef[] => {
      const { still, trace } = UNSEEN.left[third];
      const his = { zone: CEREMONY.zone, rivalOf } as const;
      const [x, y] = COURT[third];
      return [
        { ...his, steps: ALL, props: [['renCoat', COURT[rivalOf][0], COURT[rivalOf][1]]] },
        { ...his, steps: FOUND, props: [[still, x, y]] },
        { ...his, steps: ONE_LEFT, props: [[trace, x, y]] },
      ];
    }),
    // Nobody has slept in Sora's.
    {
      zone: 'house',
      steps: THROWN,
      without: 'futonRose',
      props: [
        ['futonRose', 7, 5],
        ['futonMade', 14, 6],
      ],
    },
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
  companions: [
    { npc: 'rival', sheet: 'ren', steps: ACROSS, dialogue: 'y6RenOnTheWay' },
    // She counts them, and they hold on to each other's sleeve.
    { npc: 'mio', sheet: MIO, steps: BY_NIGHT, dialogue: 'y6MioCounts' },
    ...LITTLE_ONES.map(({ npc, sheet, beat }) => ({
      npc,
      sheet,
      steps: BY_NIGHT,
      after: beat,
      dialogue: 'y6HoldsSleeve' as const,
      behind: true as const,
    })),
    ...LAST_ONES.map(([npc, sheet, , dialogue]) => ({
      npc,
      sheet,
      steps: ['y6Crossing'] as const,
      after: 'y6FileLeaves' as const,
      dialogue,
      behind: true as const,
    })),
  ],
  heldWays: [
    { zone: 'strand', to: 'strand', steps: ALL, dialogue: 'y3OnlySea' },
    { zone: 'outdoor', to: 'valley', steps: ALL, dialogue: 'y6ValleyShut' },
    // Nobody leaves their post.
    ...(['pass', 'shrine', 'fields', 'port'] as const).map((to) => ({
      zone: 'outdoor' as const,
      to,
      steps: OUT,
      dialogue: 'y6NobodyOut' as const,
    })),
    { zone: 'port', to: 'seabed', steps: ASHORE, dialogue: 'y6SeaLater' },
    ...(['pass', 'shrine', 'fields', 'port'] as const).map((to) => ({
      zone: 'outdoor' as const,
      to,
      steps: DARKEST,
      dialogue: 'y6NobodyOut' as const,
    })),
    // The five are not on the road: they are, and it is no way for the little ones.
    { zone: 'woods', to: 'coast', steps: BY_NIGHT, dialogue: 'y6RoadTaken' },
    { zone: 'outdoor', to: 'woods', steps: ['y6Crossing'], dialogue: 'y6RoadTaken' },
    { zone: 'port', to: 'seabed', steps: ['y6Hidden'], dialogue: 'y6NotAllHere' },
    { zone: 'village', to: 'coast', steps: SAFE, dialogue: 'y6StayByFires' },
    { zone: 'village', to: 'seabed', steps: SAFE, dialogue: 'y6StayByFires' },
    // Nobody walks up to Asanagi before that night.
    { zone: 'seabed', to: 'village', steps: ALL, dialogue: 'y6LoudSand' },
    ...(['house', 'classroom', 'woods', 'fields', 'pass', 'valley'] as const).map((to) => ({
      zone: 'outdoor' as const,
      to,
      steps: BACK,
      dialogue: 'y6NotThatDoor' as const,
    })),
    { zone: 'port', to: 'seabed', steps: NIGHT, dialogue: 'y6NobodyOut' },
    { zone: 'port', to: 'outdoor', steps: NIGHT, dialogue: 'y6NobodyOut' },
  ],
  cast: [
    {
      zone: 'hall',
      npc: 'sensei',
      point: 'hoshi-seat',
      steps: BACK,
      sheet: 'sensei',
      facing: 'down',
      dialogue: 'y6SaysNothing',
    },
    // Against the door, as in the spring.
    ...OTHERS.map(({ rivalOf, own }): CastDef => ({
      zone: 'hall',
      npc: ANSWER.npc,
      point: 'answer-shiki',
      steps: BACK,
      rivalOf,
      sheet: TOMORROW.lies[own],
      facing: 'left',
      dialogue: 'y6AgainstDoor',
    })),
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
    ...(
      [
        ['nao', 'nao', 'nao', 'up', 'y6PartyNao'],
        ['mio', 'mio', MIO, 'up', 'y6PartyMio'],
        ['yuki', 'yuki', 'yuki', 'left', 'y6PartyYuki'],
        ['director', 'director', 'director', 'up', 'y6PartyDirector'],
        ['rival', 'ren', 'ren', 'right', 'y6PartyRen'],
        ['sora', 'sora', 'sora', 'down', 'y6PartySora'],
        ['kiku', 'kiku', 'kiku', 'left', 'y6PartyKiku'],
        ['keeper', 'keeper', 'keeper', 'left', 'y6PartyTomo'],
      ] as const
    ).map(([npc, seat, sheet, facing, dialogue]): CastDef => ({
      zone: 'outdoor',
      npc,
      point: `wishes-${seat}`,
      steps: PARTY,
      sheet,
      facing,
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
      steps: DAY.filter((id) => !AFTER_SORA.some((step) => step === id)),
      sheet: MIO,
      facing: 'right',
      dialogue: 'y6Mio',
    },
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'party-nao',
      steps: AFTER_SORA,
      sheet: MIO,
      facing: 'right',
      dialogue: 'y6MioSora',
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
    ...OTHERS.flatMap(({ rivalOf, third, own }): CastDef[] =>
      (
        [
          [third, ASLEEP, 'y6SleepsLong'],
          [own, ALL.slice(0, ALL.indexOf('y6Hill')), 'y6OwnSleeps'],
        ] as const
      ).map(([house, steps, dialogue]) => ({
        zone: CEREMONY.zone,
        npc: CEREMONY.guardians[house].npc,
        point: `court-${house}`,
        steps,
        rivalOf,
        sheet: FAREWELL.ways[house].sheet,
        facing: 'down',
        dialogue,
      })),
    ),
    {
      zone: 'hall',
      npc: 'priest',
      point: 'morning-priest',
      steps: ['y6Priest'],
      sheet: 'priest',
      facing: 'left',
      dialogue: 'y6PriestSits',
    },
    {
      zone: CEREMONY.zone,
      npc: 'priest',
      point: 'vigil-priest',
      steps: ['y6Morning'],
      sheet: 'priest',
      facing: 'up',
      dialogue: 'y6PriestOne',
    },
    // Before the torii, as the first year.
    {
      zone: 'outdoor',
      npc: 'duelRen',
      point: 'duel-ren',
      steps: ['y6Duel'],
      sheet: 'ren',
      facing: 'down',
      dialogue: 'y6RenWaits',
    },
    // The last one, before the door, then as the player left him.
    ...OTHERS.flatMap(({ rivalOf, own }): CastDef[] => {
      const his = { zone: 'outdoor', rivalOf, facing: 'down' } as const;
      return [
        {
          ...his,
          npc: 'lastGuardian',
          point: 'keeper-stands',
          steps: ['y6Keeper'],
          sheet: KEEPER.roused[own].sheet,
          dialogue: 'y6KeeperMeet',
        },
        {
          ...his,
          npc: 'keptGuardian',
          point: 'keeper-rest',
          steps: AFTER_HIM,
          until: 'y6KeeperOver',
          ending: 'soothed',
          sheet: KEEPER.rests[own],
          dialogue: 'y6InTheGrass',
        },
        {
          ...his,
          npc: 'keptGuardian',
          point: 'keeper-sealed',
          steps: AFTER_HIM,
          ending: 'repelled',
          sheet: SEALED[own],
          dialogue: 'y6EyesOpen',
        },
        {
          ...his,
          npc: 'keeperShiki',
          point: 'keeper-shiki',
          steps: ['y6Keeper'],
          sheet: shikiOf(rivalOf),
          dialogue: 'y6RenShikiReady',
        },
      ];
    }),
    {
      zone: 'outdoor',
      npc: 'keeperRen',
      point: 'hill-ren',
      steps: ['y6Hill'],
      sheet: 'ren',
      facing: 'down',
      dialogue: 'y6RenTheDoor',
    },
    {
      zone: 'outdoor',
      npc: 'keeperRen',
      point: 'keeper-ren',
      steps: ['y6Keeper'],
      sheet: 'ren',
      facing: 'left',
      dialogue: 'y6RenGoOn',
    },
    {
      zone: 'hall',
      npc: 'director',
      point: 'chalk-director',
      steps: ['y6Shut'],
      sheet: 'director',
      facing: 'down',
      dialogue: 'y6DirectorShuts',
    },
    // The exam: Kiku in the courtyard with her list, then those who wait on the quay.
    {
      zone: 'outdoor',
      npc: 'kiku',
      point: 'exam-kiku-6',
      steps: ['y6Exam'],
      sheet: 'kiku',
      facing: 'down',
      dialogue: 'y6KikuList',
    },
    ...LAST_ONES.map(([npc, sheet, point, dialogue]): CastDef => ({
      zone: 'port',
      npc,
      point,
      steps: BY_NIGHT,
      until: 'y6FileLeaves',
      sheet,
      facing: 'down',
      dialogue,
    })),
    // Round Toki's fires.
    ...(
      [
        ['kiku', 'kiku', 'left', 'y6KikuSafe'],
        ['mio', MIO, 'right', 'y6MioSafe'],
        ['yuki', 'yuki', 'right', 'y6YukiSafe'],
        ['keeper', 'keeper', 'down', 'y6TomoSafe'],
        ['nao', 'nao', 'up', 'y6NaoSafe'],
        ['ren', 'ren', 'up', 'y6RenSafe'],
        ['director', 'director', 'up', 'y6DirectorSafe'],
        ['ume', 'ume', 'left', 'y6UmeSafe'],
        ['priest', 'priest', 'up', 'y6PriestSafe'],
      ] as const
    ).map(([npc, sheet, facing, dialogue]): CastDef => ({
      zone: 'village',
      npc: npc === 'ren' ? 'rival' : npc,
      point: `count-${npc}`,
      steps: SAFE,
      sheet,
      facing,
      dialogue,
    })),
    ...LITTLE_ONES.map(({ npc, sheet }): CastDef => ({
      zone: 'village',
      npc,
      point: `count-${npc}`,
      steps: SAFE,
      sheet,
      facing: 'down',
      dialogue: 'y6LittleEats',
    })),
    // By the empty place, still.
    ...HOUSE_IDS.flatMap((rivalOf): CastDef[] => [
      {
        zone: CEREMONY.zone,
        npc: 'rival',
        point: `vigil-${rivalOf}`,
        steps: ALL.filter(
          (id) => !([...PARTY, 'y6Duel', ...DARKEST, ...ACROSS, ...GONE] as StepId[]).includes(id),
        ),
        rivalOf,
        sheet: 'ren',
        facing: 'down',
        dialogue: 'y6Ren',
      },
      {
        zone: CEREMONY.zone,
        npc: 'renShiki',
        point: `vigil-shiki-${rivalOf}`,
        steps: ALL.filter((id) => !(['y6Duel', ...DARKEST, ...GONE] as StepId[]).includes(id)),
        rivalOf,
        sheet: shikiOf(rivalOf),
        facing: 'left',
        dialogue: 'y5RenShikiEmpty',
      },
      // It got up, that morning.
      {
        zone: 'outdoor',
        npc: 'renShiki',
        point: 'duel-shiki',
        steps: ['y6Duel'],
        rivalOf,
        sheet: shikiOf(rivalOf),
        facing: 'down',
        dialogue: 'y6RenShikiUp',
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
    { zone: 'house', npc: 'nao', steps: [...FIRST, ...PARTY] },
    { zone: 'classroom', npc: 'kiku', steps: PARTY },
    { zone: 'classroom', npc: 'yuki', steps: PARTY },
    { zone: 'shrine', npc: 'director', steps: PARTY },
    // That night, she goes out by the kitchen door.
    { zone: 'hall', npc: 'sora', steps: [...PARTY, ...THROWN] },
    { zone: 'shrine', npc: 'director', steps: ['y6Lesson', 'y6Slip', 'y6Shut'] },
    { zone: 'hall', npc: 'sora', steps: ['y6Shut'] },
    ...(
      [
        ['house', 'nao'],
        ['hall', 'ume'],
        ['shrine', 'priest'],
        ['shrine', 'director'],
        ['outdoor', 'keeper'],
        ['classroom', 'kiku'],
        ['classroom', 'yuki'],
      ] as const
    ).map(([zone, npc]) => ({ zone, npc, steps: GONE })),
    { zone: 'classroom', npc: 'kiku', steps: ['y6Exam'] },
  ],
  lines: [
    // The school is shut: each packs what they can carry.
    ...(
      [
        ['house', 'nao', 'y6NaoPacks'],
        ['hall', 'ume', 'y6UmePacks'],
        ['classroom', 'kiku', 'y6KikuPacks'],
        ['classroom', 'yuki', 'y6YukiPacks'],
        ['outdoor', 'keeper', 'y6TomoPacks'],
        ['outdoor', 'mio', 'y6MioPacks'],
        ['shrine', 'director', 'y6DirectorLast'],
        [CEREMONY.zone, 'rival', 'y6RenPacks'],
        [CEREMONY.zone, 'priest', { soothed: 'y6PriestNone', repelled: 'y6PriestHeld' }],
      ] as const
    ).map(([zone, npc, dialogue]) => ({ zone, npc, steps: PACKING, dialogue })),
    { zone: 'village', npc: 'toki', steps: SAFE, dialogue: 'y6TokiSafe' },
    { zone: 'village', npc: 'elder', steps: SAFE, dialogue: 'y6ElderSafe' },
    { zone: 'village', npc: 'fisher', steps: SAFE, dialogue: 'y6FisherSafe' },
    { zone: CEREMONY.zone, npc: 'priest', steps: ONE_LEFT, dialogue: 'y6PriestOne' },
    { zone: CEREMONY.zone, npc: 'rival', steps: ONE_LEFT, dialogue: 'y6RenFeeds' },
    { zone: 'classroom', npc: 'kiku', steps: AFTER_SORA, dialogue: 'y6KikuSora' },
    {
      zone: 'house',
      npc: 'nao',
      steps: ['y6Bed', 'y6Priest', 'y6Morning'],
      dialogue: 'y6NaoWaits',
    },
  ],
  usual: USUAL,
  scenes: SCENES,
  spots: SPOTS,
  duels: [],
};
