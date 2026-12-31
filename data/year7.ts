/**
 * Year 7 of the story (docs/year-7.md), on the engine of data/story.ts. It is being
 * made: `y7Soon` says how far. Texts are provisional.
 */
import type { StepDef } from '../src/core/story/steps';
import { LITTLE_ONES } from './examNight';
import type { CastDef, SceneDef, Sought, StepId, StoryState, TimeSkip, YearDef } from './story';

/** Moments no other part of the save tells. A save keeps these names: never rename one. */
export const YEAR_7_BEATS = [
  /** The leaves that do not fall: footprints one way, then what Ume left, then the headmaster's coat. */
  'y7TracksSeen',
  'y7NoteRead',
  'y7CoatFound',
  /** The empty school, with Ren: its three wings, then the book Yuki left there. */
  'y7SchoolIn',
  'y7DormSeen',
  'y7KitchenSeen',
  'y7LibrarySeen',
  'y7RegisterRead',
  /** The exam: the first lesson, given by the player, and what they answered. */
  'y7ToldSafe',
  'y7ToldTrust',
  'y7ToldBoth',
  'y7SaidWait',
  'y7SaidLeave',
  'y7SaidAsk',
  'y7ExamPassed',
  /** Musubi, and its two gestures; then the evening before. */
  'y7Knotted',
  'y7EveOver',
  /** The last walk up the island, his lamp, then Sensei Hoshi. */
  'y7WalkedUp',
  'y7OfficeSeen',
  'y7HoshiOver',
  /** Ren, on the steps; the first name of the register; what the player did of the rope. */
  'y7RenDuelled',
  'y7Present',
  'y7Released',
  'y7Stayed',
] as const;

const WINGS = ['y7DormSeen', 'y7KitchenSeen', 'y7LibrarySeen'] as const;

export const YEAR_7 = [
  { id: 'y7Tracks', done: (s) => s.has('y7TracksSeen') },
  { id: 'y7Bowls', done: (s) => s.has('y7NoteRead') },
  { id: 'y7Lamp', done: (s) => s.has('y7CoatFound') },
  /** What comes next is still to be made: this goes down the list as the year is. */
  { id: 'y7Soon', done: () => false },
  { id: 'y7Home', done: (s) => s.has('y7SchoolIn') },
  { id: 'y7Wings', done: (s) => WINGS.every((beat) => s.has(beat)) },
  { id: 'y7Register', done: (s) => s.has('y7RegisterRead') },
  { id: 'y7Species', done: (s) => s.wanted.every((species) => s.caught.includes(species)) },
  { id: 'y7Exam', done: (s) => s.has('y7ExamPassed') },
  { id: 'y7Rope', done: (s) => s.has('y7Knotted') },
  { id: 'y7Eve', done: (s) => s.has('y7EveOver') },
  { id: 'y7Walk', done: (s) => s.has('y7WalkedUp') },
  { id: 'y7Office', done: (s) => s.has('y7OfficeSeen') },
  { id: 'y7Hoshi', done: (s) => s.has('y7HoshiOver') },
  { id: 'y7Duel', done: (s) => s.has('y7RenDuelled') },
  { id: 'y7Hill', done: (s) => s.has('y7Present') },
  /** The rope in their hands: it ends the game. */
  { id: 'y7Rest', done: (s) => s.has('y7Released') || s.has('y7Stayed') },
] as const satisfies readonly StepDef<string, StoryState>[];

const SOUGHT: Readonly<Partial<Record<StepId, Sought>>> = {
  y7Wings: { beats: WINGS },
};

const ALL: readonly StepId[] = YEAR_7.map((step) => step.id);

/** From this step on. */
const since = (id: StepId): readonly StepId[] => ALL.slice(ALL.indexOf(id));
const FIRST = ['y7Tracks'] as const satisfies readonly StepId[];
/** The village empties, a few of them at each step: the game never says how many (docs/year-7.md, step 1). */
const LATER = since('y7Bowls');
const WITHOUT_HIM = since('y7Home');

/** Round the fires, where the last evening left them (data/year6.ts); what each says, then once Ume has gone. */
const ROUND_THE_FIRES = [
  ['kiku', 'kiku', 'left', 'y7Kiku', 'y7KikuLate'],
  ['mio', { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' }, 'right', 'y7Mio', 'y7MioLate'],
  ['yuki', 'yuki', 'right', 'y7Yuki', 'y7YukiLate'],
  ['keeper', 'keeper', 'down', 'y7Tomo', 'y7TomoLate'],
  ['ren', 'ren', 'up', 'y7Ren', 'y7RenLate'],
  ['priest', 'priest', 'up', 'y7Priest', 'y7PriestLate'],
] as const;

const SCENES: readonly SceneDef[] = [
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
  crowds: [],
  evenings: {
    y7Bowls: { hour: 18.6, music: 'coast' },
  },
  garden: {},
  revealHints: [],
  lightHints: [],
  fieldsOpen: [],
  decor: [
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
  // The school is Sensei Hoshi's: nobody leaves the village for now.
  heldWays: [{ zone: 'village', to: 'coast', steps: ALL, dialogue: 'y6RoadTaken' }],
  cast: [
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
        { ...them, steps: LATER, dialogue: later },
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
        { ...them, steps: LATER, dialogue: npc === 'little1' ? 'y7LittleLate' : 'y7Little' },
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
      steps: since('y7Lamp'),
      sheet: 'nao',
      facing: 'up',
      dialogue: 'y7NaoLate',
    },
  ],
  absent: [{ zone: 'village', npc: 'fisher', steps: LATER }],
  lines: [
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
    { zone: 'village', area: 'y7-bowls', steps: LATER, dialogue: 'y7BowlsLeft' },
    { zone: 'village', area: 'y7-stove', steps: since('y7Lamp'), dialogue: 'y7StoveAgain' },
    { zone: 'village', area: 'y7-crate', steps: WITHOUT_HIM, dialogue: 'y7CoatAgain' },
  ],
  duels: [],
};
