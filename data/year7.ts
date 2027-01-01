/**
 * Year 7 of the story (docs/year-7.md), on the engine of data/story.ts. It is being
 * made: `y7Soon` says how far. Texts are provisional.
 */
import type { StepDef } from '../src/core/story/steps';
import type { ClimaxId } from './climax';
import type { SheetKey } from './characters';
import type { CrowdDef } from './crowds';
import { DUELS } from './duels';
import { HOSHI } from './hoshi';
import { LITTLE_ONES } from './examNight';
import { WITHIN } from './within';
import type { DialogueId } from './dialogues';
import type { Direction } from '../src/core/movement/Walker';
import type { ZoneKey } from './maps/zones';
import { UNSEEN } from './morning';
import { CEREMONY } from './ceremony';
import { COURT, OTHERS, SEALED, WALL } from './year6';
import type {
  CastDef,
  DecorDef,
  SceneDef,
  Sought,
  SpotDef,
  StepId,
  StoryState,
  TimeSkip,
  YearDef,
} from './story';

/** Moments no other part of the save tells. A save keeps these names: never rename one. */
export const YEAR_7_BEATS = [
  /** The leaves that do not fall: footprints one way, then what Ume left, then the headmaster's coat. */
  'y7TracksSeen',
  'y7NoteRead',
  'y7CoatFound',
  /** The empty school, with Ren: its three wings, then the book Yuki left there. */
  'y7RenComes',
  'y7SchoolIn',
  'y7DormSeen',
  'y7KitchenSeen',
  'y7LibrarySeen',
  'y7RegisterRead',
  'y7WentBack',
  /** The exam: the first lesson, given by the player, and what they answered. */
  'y7CourseOpens',
  'y7ToldSafe',
  'y7ToldTrust',
  'y7ToldBoth',
  'y7SaidWait',
  'y7SaidLeave',
  'y7SaidAsk',
  'y7ExamPassed',
  /** Musubi, and its two gestures; then the evening before. */
  'y7LowTide',
  'y7Knotted',
  'y7EveOver',
  /** The last walk up the island, his lamp, then Sensei Hoshi. */
  'y7WalkBegins',
  'y7WalkedPort',
  'y7WalkedWoods',
  'y7WalkedFields',
  'y7WalkedValley',
  'y7WalkedUp',
  'y7OfficeSeen',
  'y7HoshiMet',
  'y7HoshiOver',
  /** Ren, on the steps; the first name of the register; what the player did of the rope. */
  'y7ThresholdSeen',
  'y7RenDuelled',
  'y7Present',
  'y7Released',
  'y7Stayed',
  /** The morning after, on the beach: the roll, then the boat. */
  'y7Rolled',
  'y7Called',
  /** Or the years after, from under the door. */
  'y7Heard',
] as const;

const WINGS = ['y7DormSeen', 'y7KitchenSeen', 'y7LibrarySeen'] as const;

export const YEAR_7 = [
  { id: 'y7Tracks', done: (s) => s.has('y7TracksSeen') },
  { id: 'y7Bowls', done: (s) => s.has('y7NoteRead') },
  { id: 'y7Lamp', done: (s) => s.has('y7CoatFound') },
  { id: 'y7Home', done: (s) => s.has('y7SchoolIn') },
  { id: 'y7Wings', done: (s) => WINGS.every((beat) => s.has(beat)) },
  { id: 'y7Register', done: (s) => s.has('y7RegisterRead') },
  { id: 'y7Species', done: (s) => s.wanted.every((species) => s.caught.includes(species)) },
  { id: 'y7Back', done: (s) => s.has('y7WentBack') },
  { id: 'y7Exam', done: (s) => s.has('y7CourseOpens') },
  { id: 'y7Course', done: (s) => s.has('y7ExamPassed') },
  { id: 'y7Rope', done: (s) => s.has('y7LowTide') },
  { id: 'y7Knot', done: (s) => s.has('y7Knotted') },
  { id: 'y7Eve', done: (s) => s.has('y7EveOver') },
  { id: 'y7Walk', done: (s) => s.has('y7WalkedUp') },
  { id: 'y7Office', done: (s) => s.has('y7OfficeSeen') },
  { id: 'y7Hoshi', done: (s) => s.has('y7HoshiOver') },
  { id: 'y7Duel', done: (s) => s.has('y7RenDuelled') },
  { id: 'y7Hill', done: (s) => s.has('y7Present') },
  /** The rope in their hands. */
  { id: 'y7Rest', done: (s) => s.has('y7Released') || s.has('y7Stayed') },
  { id: 'y7Call', done: (s) => s.has('y7Rolled') || s.has('y7Stayed') },
  { id: 'y7Quay', done: (s) => s.has('y7Called') || s.has('y7Stayed') },
  { id: 'y7Inside', done: (s) => s.has('y7Heard') || s.has('y7Released') },
  /** What comes next is still to be made: this goes down the list as the year is. */
  { id: 'y7Soon', done: () => false },
] as const satisfies readonly StepDef<string, StoryState>[];

const SOUGHT: Readonly<Partial<Record<StepId, Sought>>> = {
  y7Wings: { beats: WINGS, done: 'y7WingsSeen' },
};

/** Once it is over: nothing is where it was. */
const AFTERWARDS: readonly StepId[] = ['y7Call', 'y7Quay', 'y7Soon'];
const ALL: readonly StepId[] = YEAR_7.map((step) => step.id).filter(
  (id) => id !== 'y7Inside' && !AFTERWARDS.includes(id),
);

/** From this step on. */
const since = (id: StepId): readonly StepId[] => ALL.slice(ALL.indexOf(id));
const FIRST = ['y7Tracks'] as const satisfies readonly StepId[];
/** The village empties, a few of them at each step: the game never says how many (docs/year-7.md, step 1). */
const LATER = since('y7Bowls');
/** What each of the little ones says on the eve. */
const LITTLE_EVE = {
  little1: 'y7EveLittle1',
  little2: 'y7EveLittle2',
  little3: 'y7EveLittle3',
  little4: 'y7EveLittle4',
  little5: 'y7EveLittle5',
} as const satisfies Readonly<Record<string, DialogueId>>;
const WITHOUT_HIM = since('y7Home');
/** The school is Sensei Hoshi's, and those who went across stand there. */
const TAKEN = ALL.slice(ALL.indexOf('y7Home'), ALL.indexOf('y7Walk'));
/** To the wings and back: Ren along. */
const OVER_THERE = ALL.slice(ALL.indexOf('y7Home'), ALL.indexOf('y7Exam'));
/** They read until dark: the rest of that visit is by night. */
const READ_TILL_DARK = ALL.slice(ALL.indexOf('y7Species'), ALL.indexOf('y7Exam'));
/** From then on the shadow of year 5 is wherever nobody looks up: one meets it, very small, in the courtyard. */
const TALL = ALL.slice(ALL.indexOf('y7Home'), ALL.indexOf('y7Species'));
const AT_THE_FIRES = ALL.slice(0, ALL.indexOf('y7Walk'));
const NOT_YET = ALL.slice(0, ALL.indexOf('y7Home'));

/** On the way, whoever the climaxes of five years were: loose, and turned to the hill; or the stone that holds them. */
const ECHOES: readonly {
  readonly of: ClimaxId;
  readonly zone: ZoneKey;
  readonly sheet: SheetKey;
  readonly facing: 'up' | 'left' | 'right';
  readonly loose: DialogueId;
  readonly held: DialogueId;
  /** The stone's tile. */
  readonly stone: readonly [number, number];
  /** All year if left out. */
  readonly steps?: readonly StepId[];
}[] = [
  {
    of: 'year1',
    zone: 'shrine',
    sheet: 'kuromoya',
    facing: 'left',
    loose: 'y7EchoKuromoya',
    held: 'y7StoneKuromoya',
    stone: [17, 27],
  },
  {
    of: 'year2',
    zone: 'port',
    sheet: 'okuroSit',
    facing: 'up',
    loose: 'y7EchoOkuro',
    held: 'y7StoneOkuro',
    stone: [21, 10],
  },
  {
    of: 'year3',
    zone: 'seabed',
    sheet: 'shinro',
    facing: 'up',
    loose: 'y7EchoShinro',
    held: 'y7StoneShinro',
    stone: [33, 24],
  },
  {
    of: 'year4',
    zone: 'port',
    sheet: 'yurazu',
    facing: 'up',
    loose: 'y7EchoYurazu',
    held: 'y7StoneYurazu',
    stone: [7, 25],
  },
  {
    of: 'year5',
    zone: 'outdoor',
    sheet: 'miageroTall',
    facing: 'left',
    loose: 'y7EchoMiagero',
    held: 'y7StoneMiagero',
    steps: TALL,
    stone: [32, 10],
  },
];

/** From Sensei Hoshi's last ofuda on. */
const AFTER_HOSHI = since('y7Hoshi').slice(1);
const HALL_RANKS = ['hall-front', 'hall-front-left', 'taken-hall-left', 'taken-hall-right'];

/** Creatures and people side by side, by the areas they stand on. */
const STILL: readonly CrowdDef[] = (
  [
    [
      'outdoor',
      ['taken-south', 'taken-west', 'taken-path-west', 'taken-path-east', 'ranks-24'],
      'up',
    ],
    ['port', ['taken-strand-west', 'taken-strand-east'], 'up'],
    ['house', ['still-dorm-1', 'still-dorm-2', 'still-dorm-3'], 'down'],
    ['classroom', ['still-class-1', 'still-class-2', 'still-class-3'], 'up'],
    ['library', ['still-library-1', 'still-library-2'], 'down'],
  ] as const
).map(([zone, areas, facing]) => ({
  zone,
  steps: TAKEN,
  areas,
  facing,
  mood: 'ranks',
  folk: true,
}));

/** Round the fires, where the last evening left them (data/year6.ts); what each says, then once Ume has gone. */
const ROUND_THE_FIRES = [
  ['kiku', 'kiku', 'left', 'y7Kiku', 'y7KikuLate'],
  ['mio', { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' }, 'right', 'y7Mio', 'y7MioLate'],
  ['yuki', 'yuki', 'right', 'y7Yuki', 'y7YukiLate'],
  ['keeper', 'keeper', 'down', 'y7Tomo', 'y7TomoLate'],
  ['ren', 'ren', 'up', 'y7Ren', 'y7RenLate'],
  ['priest', 'priest', 'up', 'y7Priest', 'y7PriestLate'],
] as const;

/** The morning after, in the order of no ranks. */
const ON_THE_BEACH = [
  ['kiku', 'count-kiku', 'kiku', 'down', 'y7AfterKiku'],
  ['mio', 'count-mio', { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' }, 'right', 'y7AfterMio'],
  ['yuki', 'count-yuki', 'yuki', 'right', 'y7AfterYuki'],
  ['keeper', 'count-keeper', 'keeper', 'up', 'y7AfterTomo'],
  ['priest', 'count-priest', 'priest', 'up', 'y7AfterPriest'],
  ['ume', 'count-ume', 'ume', 'left', 'y7AfterUme'],
  ['nao', 'count-nao', 'nao', 'up', 'y7AfterNao'],
  ['sora', 'call-sora', 'soraSits', 'up', 'y7AfterSora'],
  ['director', 'y7-director', 'directorSits', 'down', 'y7AfterDirector'],
  ['sensei', 'call-hoshi', 'senseiSeated', 'right', 'y7AfterHoshi'],
  ...LITTLE_ONES.map(
    ({ npc, sheet }) => [npc, `count-${npc}`, sheet, 'right', 'y7AfterLittle'] as const,
  ),
] as const;

/** Where they look, from where they stand on the sand. */
const ROUND_THE_CIRCLE = {
  kiku: 'down',
  mio: 'right',
  yuki: 'right',
  keeper: 'left',
  ren: 'left',
  priest: 'down',
} as const;

/** The feast of a moon that is not there (docs/year-7.md, step 7). */
const ON_THE_EVE: Readonly<
  Record<
    keyof typeof ROUND_THE_CIRCLE,
    { readonly at?: string; readonly facing: Direction; readonly says: DialogueId }
  >
> = {
  kiku: { facing: 'left', says: 'y7EveKiku' },
  mio: { facing: 'right', says: 'y7EveMio' },
  yuki: { facing: 'right', says: 'y7EveYuki' },
  keeper: { at: 'eve-keeper', facing: 'down', says: 'y7EveTomo' },
  ren: { at: 'eve-ren', facing: 'down', says: 'y7EveRen' },
  priest: { at: 'eve-priest', facing: 'left', says: 'y7EvePriest' },
};

/** The island, in the order of the seven years (docs/year-7.md, step 8): from one end of each place to the other. */
const WALK = [
  ['port', 'y7WalkedPort', 'y7WalkPortEnd', 'y7ByTheWoods'],
  ['woods', 'y7WalkedWoods', 'y7WalkWoodsEnd', 'y7ByTheFields'],
  ['fields', 'y7WalkedFields', 'y7WalkFieldsEnd', 'y7ByTheValley'],
  ['valley', 'y7WalkedValley', 'y7WalkValleyEnd', 'y7ByTheCourt'],
  ['outdoor', 'y7WalkedUp', 'y7WalkCourtEnd', 'y7ToTheLamp'],
] as const;
/** Where they stand, in each. */
const WALK_AREAS = {
  port: ['walk-1', 'walk-2', 'taken-strand-west', 'taken-strand-east'],
  woods: ['walk-1'],
  fields: ['walk-1', 'walk-2', 'walk-3'],
  valley: ['walk-1'],
  outdoor: ['walk-1', 'walk-2'],
} as const;
const WALKING = ['y7Walk'] as const satisfies readonly StepId[];

const SCENES: readonly SceneDef[] = [
  { zone: 'port', steps: WALKING, beat: 'y7WalkBegins', dialogue: 'y7WalkBegins' },
  ...WALK.map(([zone, beat, dialogue, skip]) => ({
    zone,
    steps: WALKING,
    beat,
    dialogue,
    skip,
    area: 'walk-end',
  })),
  {
    zone: 'office',
    steps: ['y7Office'],
    asked: 'director',
    beat: 'y7OfficeSeen',
    dialogue: 'y7DirectorStill',
    chat: [
      {
        ask: 'y7KeysAsk',
        replies: [{ say: 'y7KeysLaid' }, { say: 'y7KeysKept' }],
      },
    ],
    then: 'y7RenLamp',
  },
  {
    zone: 'hall',
    steps: ['y7Hoshi'],
    asked: 'sensei',
    beat: 'y7HoshiMet',
    dialogue: 'y7HoshiHello',
    act: 'hoshiShowsDoor',
  },
  // From then on he lets them eat, or change their team, until they say so.
  {
    zone: 'hall',
    steps: ['y7Hoshi'],
    asked: 'sensei',
    beat: 'y7HoshiOver',
    dialogue: 'y7HoshiReady',
    act: 'hoshiCallsFifth',
    then: 'y7RenAhead',
  },
  {
    zone: 'threshold',
    steps: ['y7Duel'],
    beat: 'y7ThresholdSeen',
    dialogue: 'y7ThresholdSeen',
  },
  {
    zone: 'threshold',
    steps: ['y7Duel'],
    asked: 'rival',
    beat: 'y7RenDuelled',
    dialogue: 'y7RenThere',
    act: 'lastDuel',
  },
  {
    zone: 'whiteHill',
    steps: ['y7Hill'],
    area: 'hill-top',
    beat: 'y7Present',
    dialogue: 'y7MachiyoiGlad',
    act: 'machiyoiPlays',
  },
  {
    zone: 'whiteHill',
    steps: ['y7Rest'],
    asked: 'machiyoi',
    leaning: 'light',
    beat: 'y7Released',
    dialogue: 'y7RopeLight',
    act: 'machiyoiFreed',
    skip: 'y7Freed',
  },
  {
    zone: 'whiteHill',
    steps: ['y7Rest'],
    asked: 'machiyoi',
    leaning: 'dark',
    beat: 'y7Stayed',
    dialogue: 'y7RopeDark',
    act: 'machiyoiStayed',
    skip: 'y7Tied',
  },
  {
    zone: 'within',
    steps: ['y7Inside'],
    beat: 'y7Heard',
    before: 'yearsWithin',
    dialogue: WITHIN.asks,
  },
  {
    zone: 'village',
    steps: ['y7Call'],
    beat: 'y7Rolled',
    dialogue: 'y7Morning',
    act: 'lastRoll',
  },
  {
    zone: 'village',
    steps: ['y7Quay'],
    asked: 'rival',
    beat: 'y7Called',
    dialogue: 'y7RenGoes',
    act: 'renLeaves',
  },
  {
    zone: 'village',
    steps: ['y7Eve'],
    asked: 'toki',
    sure: 'y7EveToki',
    beat: 'y7EveOver',
    dialogue: 'y7EveTokiMat',
    skip: 'y7BeforeDawn',
  },
  { zone: 'village', steps: ['y7Home'], beat: 'y7RenComes', dialogue: 'y7RenComes' },
  {
    zone: 'outdoor',
    steps: ['y7Home'],
    beat: 'y7SchoolIn',
    dialogue: 'y7SchoolIn',
    then: 'y7JustTheWings',
  },
  {
    zone: 'house',
    steps: ['y7Wings'],
    beat: 'y7DormSeen',
    dialogue: 'y7DormSeen',
    then: 'y7RenBed',
  },
  {
    zone: 'kitchen',
    steps: ['y7Wings'],
    beat: 'y7KitchenSeen',
    dialogue: 'y7KitchenSeen',
    then: 'y7RenUme',
  },
  {
    zone: 'library',
    steps: ['y7Wings'],
    beat: 'y7LibrarySeen',
    dialogue: 'y7LibrarySeen',
  },
  {
    zone: 'library',
    steps: ['y7Register'],
    beat: 'y7RegisterRead',
    dialogue: 'y7RegisterOpens',
    revealed: 'register',
    act: 'registerRead',
    skip: 'y7ReadTillDark',
  },
  // Out of the school, they go straight home.
  {
    zone: 'shrine',
    steps: ['y7Back'],
    beat: 'y7WentBack',
    dialogue: 'y7WentBack',
    skip: 'y7ToTheFires',
  },
  {
    zone: 'village',
    steps: ['y7Exam'],
    asked: 'kiku',
    beat: 'y7CourseOpens',
    dialogue: 'y7KikuExam',
    skip: 'y7Crates',
  },
  {
    zone: 'village',
    steps: ['y7Course'],
    beat: 'y7ExamPassed',
    dialogue: 'y7LittleHand',
    act: 'firstCourse',
    then: 'y7RenDiploma',
  },
  {
    zone: 'village',
    steps: ['y7Rope'],
    asked: 'priest',
    beat: 'y7LowTide',
    dialogue: 'y7PriestSand',
    skip: 'y7AtLowTide',
  },
  {
    zone: 'village',
    steps: ['y7Knot'],
    beat: 'y7Knotted',
    dialogue: 'y7PriestStick',
    act: 'twoKnots',
    then: 'y7BothSaw',
    skip: 'y7TheEve',
  },
  {
    zone: 'village',
    steps: FIRST,
    beat: 'y7TracksSeen',
    dialogue: 'y7TracksSeen',
    area: 'y7-tracks',
    then: 'y7TracksRen',
    skip: 'y7OtherNights',
  },
  {
    zone: 'village',
    steps: ['y7Bowls'],
    asked: 'toki',
    beat: 'y7NoteRead',
    dialogue: 'y7TokiBowls',
    then: 'y7UmeNote',
    skip: 'y7NoRoll',
  },
  {
    zone: 'village',
    steps: ['y7Lamp'],
    asked: 'nao',
    beat: 'y7CoatFound',
    dialogue: 'y7NaoCoat',
    then: 'y7NobodyLaughs',
  },
];

export const YEAR_7_SKIPS = {
  y7Tied: {
    lines: ['story.skip.moonCloud', 'story.skip.seaBreathes', 'story.skip.islandHeld'],
    hour: 21,
    to: { zone: 'within', spawn: 'beside' },
  },
  y7Freed: {
    lines: [
      'story.skip.seaAgain',
      'story.skip.leavesFall',
      'story.skip.ofudaWhite',
      'story.skip.theyStay',
      'story.skip.schoolDown',
      'story.skip.someWake',
      'story.skip.morningBeach',
    ],
    hour: 9,
    to: { zone: 'village', spawn: 'fire' },
  },
  y7ToTheFires: {
    lines: ['story.skip.toTheFires'],
    hour: 9,
    to: { zone: 'village', spawn: 'fire' },
  },
  y7Crates: {
    lines: ['story.skip.crates'],
    hour: 10,
    to: { zone: 'village', spawn: 'course' },
  },
  y7ByTheWoods: {
    lines: ['story.skip.byTheWoods'],
    hour: 5.7,
    to: { zone: 'woods', spawn: 'coast' },
  },
  y7ByTheFields: {
    lines: ['story.skip.byTheFields'],
    hour: 6,
    to: { zone: 'fields', spawn: 'dyke' },
  },
  y7ByTheValley: {
    lines: ['story.skip.byTheValley'],
    hour: 6.3,
    to: { zone: 'valley', spawn: 'glade' },
  },
  y7ByTheCourt: {
    lines: ['story.skip.byTheCourt'],
    hour: 6.6,
    to: { zone: 'outdoor', spawn: 'valley-path' },
  },
  y7ToTheLamp: {
    lines: ['story.skip.toTheLamp'],
    hour: 6.8,
    to: { zone: 'office', spawn: 'entrance' },
  },
  y7BeforeDawn: {
    lines: ['story.skip.mioAwake', 'story.skip.beforeDawn'],
    hour: 5.4,
    to: { zone: 'port', spawn: 'pier' },
  },
  y7TheEve: {
    lines: ['story.skip.fourteenth'],
    hour: 20,
    to: { zone: 'village', spawn: 'fire' },
  },
  y7AtLowTide: {
    lines: ['story.skip.lowTide'],
    hour: 17.5,
    to: { zone: 'village', spawn: 'circle' },
  },
  y7ReadTillDark: { lines: ['story.skip.readTillDark'], hour: 20 },
  y7OtherNights: {
    lines: ['story.skip.eachNight'],
    hour: 18.6,
    to: { zone: 'village', spawn: 'fire' },
  },
  y7NoRoll: {
    lines: ['story.skip.lampSeen', 'story.skip.notThere'],
    hour: 9,
    to: { zone: 'village', spawn: 'fire' },
  },
} as const satisfies Record<string, TimeSkip>;

export const year7: YearDef = {
  // No rain since, and no wind: the leaves have turned, and hold.
  season: 'heldAutumn',
  // Without him, a last instrument is gone (`TURNS`, data/music/tracks.ts).
  turn: { beat: 'y7CoatFound', season: 'heldAutumn' },
  steps: YEAR_7,
  // It keeps its distance still.
  lags: { gap: 1, restMs: 1400 },
  sought: SOUGHT,
  nights: [],
  rains: [],
  snows: [],
  mists: [],
  crowds: [
    ...STILL,
    // Nobody bars the way: they step aside, and turn.
    ...WALK.map(([zone]): CrowdDef => ({
      zone,
      steps: WALKING,
      areas: WALK_AREAS[zone],
      facing: 'up',
      mood: 'parts',
      folk: true,
    })),
    // One walks between Ume and a Hayute.
    {
      zone: 'kitchen',
      steps: TAKEN,
      areas: ['still-kitchen-1', 'still-kitchen-2'],
      facing: 'down',
      mood: 'ranks',
      folk: true,
      apart: [{ area: 'still-hayute', kind: 'hayute' }],
    },
    {
      zone: 'hall',
      steps: ['y7Office', 'y7Hoshi'],
      areas: HALL_RANKS,
      facing: 'down',
      mood: 'ranks',
      folk: true,
      apart: [{ area: HOSHI.nearest, kind: 'hayute' }],
    },
    {
      zone: 'hall',
      steps: AFTER_HOSHI,
      areas: HALL_RANKS,
      facing: 'down',
      mood: 'ranks',
      folk: true,
    },
  ],
  evenings: {
    y7Bowls: { hour: 18.6, music: 'coast' },
    y7Course: { hour: 10, music: 'lesson' },
    y7Eve: { hour: 20, music: 'eve' },
    y7Walk: { hour: 5.6, music: 'sevenYears' },
    y7Office: { hour: 6.8, music: 'sevenYears' },
    y7Hoshi: { hour: 7.2, music: 'lullaby' },
    y7Duel: { hour: 7.2, music: 'sevenYears' },
    y7Hill: { hour: 7.2, music: 'dream' },
    y7Rest: { hour: 7.2, music: 'dream' },
    y7Inside: { hour: 21, music: 'stayed' },
    // The leaves are down, the sea is back, and so is the moon.
    ...Object.fromEntries(
      AFTERWARDS.map((id) => [id, { hour: 9, music: 'released', season: 'autumn' } as const]),
    ),
    // By day, for once: the port and the shrine too.
    ...Object.fromEntries(
      OVER_THERE.map((id) => [id, { hour: READ_TILL_DARK.includes(id) ? 20 : 15 }]),
    ),
  },
  // Nobody is left to see to them at the school: they came down with him.
  garden: {
    ...Object.fromEntries(
      AT_THE_FIRES.map((id) => [id, { at: 'village', students: 'away' } as const]),
    ),
    y7Knot: { at: 'village', left: true },
    ...Object.fromEntries(
      ALL.slice(ALL.indexOf('y7Walk')).map((id) => [id, { at: 'village', left: true } as const]),
    ),
    y7Eve: { at: 'village', students: 'away', all: true },
    ...Object.fromEntries(
      AFTERWARDS.map((id) => [id, { at: 'village', students: 'away', all: true } as const]),
    ),
  },
  revealHints: ['y7Register'],
  lightHints: [],
  fieldsOpen: [],
  decor: [
    // What the sixth year left.
    {
      zone: 'outdoor',
      steps: ALL,
      props: [
        ['burrow', 2, 19],
        ...Array.from(
          { length: WALL.to - WALL.from + 1 },
          (_, i) => ['roadWallChalk', WALL.from + i, WALL.row] as const,
        ),
      ],
    },
    {
      zone: 'outdoor',
      steps: ALL,
      ending: 'soothed',
      of: 'year6',
      props: [['fallenWing', 11, 7]],
    },
    { zone: 'port', steps: ALL, props: [['wishBambooDown', 7, 13]] },
    { zone: 'hearth', steps: ALL, props: [['oldHearth', 13, 9]] },
    { zone: 'pass', steps: ALL, props: [['splitStone', 14, 8]], ending: 'soothed', of: 'year4' },
    { zone: 'pass', steps: ALL, props: [['nailStone', 14, 8]], ending: 'repelled', of: 'year4' },
    { zone: 'seabed', steps: ALL, props: [['mastBridge', 25, 41]] },
    ...OTHERS.flatMap(({ rivalOf, third, own }): DecorDef[] => [
      {
        zone: CEREMONY.zone,
        steps: ALL,
        rivalOf,
        props: [
          ['renCoat', COURT[rivalOf][0], COURT[rivalOf][1]],
          [UNSEEN.left[third].trace, ...COURT[third]],
          [UNSEEN.left[own].trace, ...COURT[own]],
        ],
      },
    ]),
    ...ECHOES.map(({ of, zone, stone, steps = WITHOUT_HIM }): DecorDef => ({
      zone,
      steps,
      ending: 'repelled',
      of,
      props: [['ropedRock', ...stone]],
    })),
    {
      zone: 'outdoor',
      steps: since('y7Species'),
      ending: 'repelled',
      of: 'year5',
      props: [['splitStone', 32, 10]],
    },
    // Every bed made, by whom one does not know.
    {
      zone: 'house',
      steps: ALL,
      without: 'futonBlue',
      props: [
        ['futonMade', 5, 6],
        ['futonMade', 12, 6],
      ],
    },
    {
      zone: 'house',
      steps: ALL,
      without: 'futonRose',
      props: [
        ['futonMade', 7, 5],
        ['futonMade', 14, 6],
        ['leafVase', 6, 9],
      ],
    },
    // The door is open, and his oldest stands by him.
    {
      zone: 'hall',
      steps: ALL,
      without: 'sealedDoor',
      props: [
        ['openDoor', 8, 4],
        ['oldIwabe', 11, 5],
      ],
    },
    { zone: 'threshold', steps: ALL, props: [['paperLantern', 12, 6]] },
    // The first he untied sleeps where it stood.
    { zone: 'hall', steps: AFTER_HOSHI, props: [['asleepHayute', 10, 7]] },
    { zone: 'village', steps: ALL, props: [['bookBarrow', 14, 15]] },
    { zone: 'village', steps: since('y7Tracks'), props: [['footprints', 29, 21]] },
    // The next nights', beside them.
    {
      zone: 'village',
      steps: LATER,
      props: [
        ['footprints', 21, 22],
        ['footprints', 27, 23],
      ],
    },
    { zone: 'village', steps: FIRST, props: [['bowlsFew', 25, 19]] },
    { zone: 'village', steps: ['y7Bowls'], props: [['bowlsSome', 25, 19]] },
    { zone: 'village', steps: since('y7Lamp'), props: [['bowlsMany', 25, 19]] },
    { zone: 'village', steps: LATER, props: [['cleanStove', 26, 17]] },
    { zone: 'village', steps: ['y7Tracks', 'y7Bowls'], props: [['directorCrate', 21, 18]] },
    { zone: 'village', steps: since('y7Lamp'), props: [['leftCoat', 21, 18]] },
    {
      zone: 'village',
      steps: ['y7Eve'],
      props: [
        ['moonOffering', 22, 21],
        ['emptyCushion', 24, 21],
      ],
    },
    {
      zone: 'village',
      steps: AFTERWARDS,
      props: [
        ['boat', 36, 21],
        ['asleepHayute', 9, 17],
        ['bowlsFew', 25, 19],
        ['coastFire', 27, 14],
      ],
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
    { npc: 'rival', sheet: 'ren', steps: OVER_THERE, dialogue: 'y7RenAlong' },
    { npc: 'rival', sheet: 'ren', steps: ['y7Walk', 'y7Office'], dialogue: 'y7RenWalks' },
    { npc: 'rival', sheet: 'ren', steps: ['y7Hoshi'], dialogue: 'y7RenHall' },
  ],
  // The school is Sensei Hoshi's: nobody leaves the village for now.
  heldWays: [
    // On the last morning, one goes up, and nowhere else.
    ...(
      [
        ['port', 'seabed'],
        ['woods', 'coast'],
        ['fields', 'old-path'],
        ['outdoor', 'shrine'],
        ['outdoor', 'house'],
        ['outdoor', 'classroom'],
        ['outdoor', 'woods'],
        ['outdoor', 'fields'],
        ['outdoor', 'pass'],
        ['outdoor', 'valley'],
      ] as const
    ).map(([zone, to]) => ({
      zone,
      to: to === 'old-path' ? ('oldPath' as const) : to,
      steps: WALKING,
      dialogue: 'y7NotBack' as const,
    })),
    { zone: 'office', to: 'hall', steps: ['y7Office'], dialogue: 'y7NotYetHim' },
    { zone: 'hall', to: 'threshold', steps: ['y7Office', 'y7Hoshi'], dialogue: 'y7NotDownYet' },
    { zone: 'threshold', to: 'whiteHill', steps: ['y7Duel'], dialogue: 'y7RenStands' },
    { zone: 'village', to: 'coast', steps: ALL, dialogue: 'y6RoadTaken' },
    { zone: 'village', to: 'coast', steps: AFTERWARDS, dialogue: 'y7NothingHolds' },
    { zone: 'village', to: 'seabed', steps: AFTERWARDS, dialogue: 'y7SeaIsBack' },
    { zone: 'village', to: 'seabed', steps: NOT_YET, dialogue: 'y7SeaNotYet' },
    { zone: 'outdoor', to: 'hall', steps: TAKEN, dialogue: 'y7HallNotYet' },
    ...(['woods', 'fields', 'pass', 'valley'] as const).map((to) => ({
      zone: 'outdoor' as const,
      to,
      steps: TAKEN,
      dialogue: 'y7RanksAcross' as const,
    })),
  ],
  cast: [
    // Faces one knows, along the way.
    ...(
      [
        ['port', 'fisher', 'fisherBound', 'right', 'y7WalkFisher'],
        ['woods', 'student', 'studentBound', 'right', 'y7WalkStudent'],
        ['fields', 'elder', 'elderBound', 'down', 'y7WalkElder'],
        ['valley', 'mother', 'motherBound', 'down', 'y7WalkMother'],
        ['outdoor', 'ume', 'umeBound', 'right', 'y7WalkUme'],
      ] as const
    ).map(([zone, npc, sheet, facing, dialogue]): CastDef => ({
      zone,
      npc,
      point: 'walk-face',
      steps: WALKING,
      sheet,
      facing,
      dialogue,
    })),
    {
      zone: 'office',
      npc: 'director',
      point: 'office-director',
      steps: since('y7Office'),
      sheet: 'directorBound',
      facing: 'down',
      dialogue: 'y7DirectorAgain',
    },
    {
      zone: 'hall',
      npc: 'sensei',
      point: 'hoshi-sweeps',
      steps: ['y7Office', 'y7Hoshi'],
      sheet: 'senseiBroom',
      facing: 'down',
      dialogue: DUELS.senseiYear7.challenge,
    },
    {
      zone: 'hall',
      npc: 'sensei',
      point: 'hoshi-sits',
      steps: AFTER_HOSHI,
      sheet: 'senseiSeated',
      facing: 'down',
      dialogue: 'y7HoshiUnties',
    },
    {
      zone: 'threshold',
      npc: 'rival',
      point: 'ren-bars',
      steps: ['y7Duel'],
      sheet: DUELS.rivalYear7.sheet,
      facing: 'up',
      dialogue: DUELS.rivalYear7.challenge,
    },
    {
      zone: 'whiteHill',
      npc: 'machiyoi',
      point: 'hill-her',
      steps: ALL,
      until: 'y7Present',
      sheet: 'machiyoi',
      facing: 'down',
      dialogue: 'y7MachiyoiFar',
    },
    {
      zone: 'whiteHill',
      npc: 'machiyoi',
      point: 'hill-her',
      steps: ALL,
      after: 'y7Present',
      sheet: 'machiyoi',
      facing: 'left',
      dialogue: 'y7MachiyoiWaits',
    },
    {
      zone: 'within',
      npc: 'machiyoi',
      point: 'within-her',
      steps: ['y7Inside', 'y7Soon'],
      sheet: 'machiyoi',
      facing: 'right',
      dialogue: 'y7SleepsOn',
    },
    ...ON_THE_BEACH.map(([npc, point, sheet, facing, dialogue]): CastDef => ({
      zone: 'village',
      npc,
      point,
      steps: AFTERWARDS,
      sheet,
      facing,
      dialogue,
    })),
    {
      zone: 'village',
      npc: 'rival',
      point: 'call-ren',
      steps: AFTERWARDS,
      until: 'y7Called',
      sheet: 'renBag',
      facing: 'right',
      dialogue: 'y7RenGoes',
    },
    // He holds the lantern, and waits.
    {
      zone: 'threshold',
      npc: 'rival',
      point: 'ren-waits',
      steps: since('y7Duel').slice(1),
      sheet: DUELS.rivalYear7.sheet,
      facing: 'left',
      dialogue: 'y7RenStays',
    },
    {
      zone: 'hall',
      npc: 'sora',
      point: 'hall-soraSeat',
      steps: since('y7Office'),
      sheet: 'soraBound',
      facing: 'right',
      dialogue: { beat: 'y7HoshiOver', yes: 'y7SoraAfter', no: 'y7SoraSoup' },
    },
    ...ECHOES.map(({ of, zone, sheet, facing, loose, steps = WITHOUT_HIM }): CastDef => ({
      zone,
      npc: `echo-${of}`,
      point: `echo-${of}`,
      steps,
      ending: 'soothed',
      of,
      sheet,
      facing,
      dialogue: loose,
    })),
    // The last guardian, bound again before the hall.
    ...OTHERS.map(({ rivalOf, own }): CastDef => ({
      zone: 'outdoor',
      npc: 'keptGuardian',
      point: 'keeper-sealed',
      steps: ALL,
      ending: 'repelled',
      of: 'year6',
      rivalOf,
      sheet: SEALED[own],
      facing: 'down',
      dialogue: 'y6EyesOpen',
    })),
    {
      zone: 'house',
      npc: 'fisher',
      point: 'still-fisher',
      steps: TAKEN,
      sheet: 'fisherBound',
      facing: 'right',
      dialogue: 'y7FisherStill',
    },
    {
      zone: 'kitchen',
      npc: 'ume',
      point: 'still-ume',
      steps: TAKEN,
      sheet: 'umeBound',
      facing: 'right',
      dialogue: 'y7UmeStill',
    },
    ...ROUND_THE_FIRES.flatMap(([npc, sheet, facing, first, later]): CastDef[] => {
      const them = {
        zone: 'village',
        npc: npc === 'ren' ? 'rival' : npc,
        point: `count-${npc}`,
        sheet,
        facing,
      } as const;
      return [
        { ...them, steps: FIRST, dialogue: first },
        {
          ...them,
          steps: LATER.filter(
            (id) =>
              id !== 'y7Knot' && id !== 'y7Eve' && !(npc === 'ren' && OVER_THERE.includes(id)),
          ),
          dialogue: later,
        },
        // The last evening: each says what they never did.
        {
          ...them,
          ...(ON_THE_EVE[npc].at === undefined ? {} : { point: ON_THE_EVE[npc].at }),
          steps: ['y7Eve'],
          facing: ON_THE_EVE[npc].facing,
          dialogue: ON_THE_EVE[npc].says,
        },
        // On the sand, round the circle.
        {
          ...them,
          point: `rope-${npc}`,
          steps: ['y7Knot'],
          facing: ROUND_THE_CIRCLE[npc],
          dialogue: later,
        },
      ];
    }),
    ...LITTLE_ONES.flatMap(({ npc, sheet }): CastDef[] => {
      const them = {
        zone: 'village',
        npc,
        point: `count-${npc}`,
        sheet,
        facing: 'down',
      } as const;
      return [
        { ...them, steps: FIRST, dialogue: 'y7Little' },
        // His mother, or hers: one of them only.
        {
          ...them,
          steps: LATER,
          dialogue: {
            beat: 'y7Knotted',
            yes: LITTLE_EVE[npc],
            no: npc === 'little1' ? 'y7LittleLate' : 'y7Little',
          },
        },
      ];
    }),
    {
      zone: 'village',
      npc: 'ume',
      point: 'count-ume',
      steps: FIRST,
      sheet: 'ume',
      facing: 'left',
      dialogue: 'y7Ume',
    },
    {
      zone: 'village',
      npc: 'director',
      point: 'y7-director',
      steps: ['y7Tracks', 'y7Bowls'],
      sheet: 'director',
      facing: 'down',
      dialogue: { beat: 'y7TracksSeen', yes: 'y7DirectorLate', no: 'y7Director' },
    },
    {
      zone: 'village',
      npc: 'nao',
      point: 'count-nao',
      steps: ['y7Tracks', 'y7Bowls'],
      sheet: 'nao',
      facing: 'up',
      dialogue: { beat: 'y7TracksSeen', yes: 'y7NaoLate', no: 'y7Nao' },
    },
    {
      zone: 'village',
      npc: 'nao',
      point: 'y7-nao',
      steps: since('y7Lamp').filter((id) => id !== 'y7Knot' && id !== 'y7Eve'),
      sheet: 'nao',
      facing: 'up',
      dialogue: 'y7NaoLate',
    },
    {
      zone: 'village',
      npc: 'nao',
      point: 'y7-nao',
      steps: ['y7Eve'],
      sheet: 'nao',
      facing: 'up',
      dialogue: 'y7EveNao',
    },
    {
      zone: 'village',
      npc: 'nao',
      point: 'rope-nao',
      steps: ['y7Knot'],
      sheet: 'nao',
      facing: 'left',
      dialogue: 'y7NaoLate',
    },
  ],
  absent: [
    // He went with the ranks, and sleeps still.
    { zone: 'village', npc: 'elder', steps: AFTERWARDS },
    { zone: 'village', npc: 'fisher', steps: LATER },
    { zone: 'village', npc: 'elder', steps: since('y7Species') },
    ...(
      [
        ['outdoor', 'sensei'],
        ['outdoor', 'rival'],
        ['outdoor', 'keeper'],
        ['house', 'caretaker'],
        ['house', 'nao'],
        ['hall', 'ume'],
        ['hall', 'sora'],
        ['classroom', 'kiku'],
        ['classroom', 'yuki'],
        ['shrine', 'priest'],
        ['shrine', 'director'],
      ] as const
    ).map(([zone, npc]) => ({ zone, npc, steps: ALL })),
  ],
  lines: [
    { zone: 'village', npc: 'toki', steps: AFTERWARDS, dialogue: 'y7AfterToki' },
    { zone: 'village', npc: 'fisher', steps: AFTERWARDS, dialogue: 'y7AfterFisher' },
    { zone: 'village', npc: 'toki', steps: since('y7Back'), dialogue: 'y7TokiElder' },
    { zone: 'village', npc: 'toki', steps: LATER, dialogue: 'y7TokiLate' },
    { zone: 'village', npc: 'elder', steps: LATER, dialogue: 'y7ElderLate' },
  ],
  usual: [
    { zone: 'village', npc: 'toki', steps: ALL, dialogue: 'y7Toki' },
    { zone: 'village', npc: 'elder', steps: ALL, dialogue: 'y7Elder' },
    { zone: 'village', npc: 'fisher', steps: ALL, dialogue: 'y7Fisher' },
  ],
  scenes: SCENES,
  spots: [
    ...ECHOES.map(({ of, zone, held, steps = WITHOUT_HIM }): SpotDef => ({
      zone,
      area: `echo-stone-${of.slice(-1)}`,
      steps,
      ending: 'repelled',
      of,
      dialogue: held,
    })),
    { zone: 'hall', area: 'sealed-door', steps: since('y7Office'), dialogue: 'y7DoorOpen' },
    {
      zone: 'hall',
      area: 'old-iwabe',
      steps: since('y7Office'),
      dialogue: { beat: 'y7HoshiOver', yes: 'y7OldIwabeAfter', no: 'y7OldIwabe' },
    },
    { zone: 'office', area: 'office-lamp', steps: ALL, dialogue: 'y7OfficeLamp' },
    { zone: 'kitchen', area: 'cold-stove', steps: ALL, dialogue: 'y7ColdStove' },
    { zone: 'kitchen', area: 'kitchen-vase', steps: ALL, dialogue: 'y7Vase' },
    {
      zone: 'library',
      area: 'old-book',
      steps: ALL,
      dialogue: { beat: 'y7RegisterRead', yes: 'y7BookShut', no: 'y7OldBook' },
    },
    // The stone let go by itself.
    {
      zone: 'outdoor',
      area: 'echo-stone-5',
      steps: since('y7Species'),
      ending: 'repelled',
      of: 'year5',
      dialogue: 'y7StoneOpen',
    },
    { zone: 'village', area: 'eve-offering', steps: ['y7Eve'], dialogue: 'y7EveOffering' },
    { zone: 'village', area: 'eve-cushion', steps: ['y7Eve'], dialogue: 'y7EveCushion' },
    { zone: 'village', area: 'y7-bowls', steps: LATER, dialogue: 'y7BowlsLeft' },
    { zone: 'village', area: 'y7-stove', steps: since('y7Lamp'), dialogue: 'y7StoveAgain' },
    { zone: 'village', area: 'y7-crate', steps: WITHOUT_HIM, dialogue: 'y7CoatAgain' },
  ],
  duels: [],
};
