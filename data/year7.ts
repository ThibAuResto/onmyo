/**
 * Year 7 of the story (docs/year-7.md), on the engine of data/story.ts. It is being
 * made: `y7Soon` says how far. Texts are provisional.
 */
import type { StepDef } from '../src/core/story/steps';
import { LITTLE_ONES } from './examNight';
import type { CastDef, Sought, StepId, StoryState, TimeSkip, YearDef } from './story';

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
  /** What comes next is still to be made: this goes down the list as the year is. */
  { id: 'y7Soon', done: () => false },
  { id: 'y7Tracks', done: (s) => s.has('y7TracksSeen') },
  { id: 'y7Bowls', done: (s) => s.has('y7NoteRead') },
  { id: 'y7Lamp', done: (s) => s.has('y7CoatFound') },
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

/** Where the last evening left them, round the fires (data/year6.ts). */
const ROUND_THE_FIRES = [
  ['kiku', 'kiku', 'left', 'y7Kiku'],
  ['mio', { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' }, 'right', 'y7Mio'],
  ['yuki', 'yuki', 'right', 'y7Yuki'],
  ['keeper', 'keeper', 'down', 'y7Tomo'],
  ['nao', 'nao', 'up', 'y7Nao'],
  ['ren', 'ren', 'up', 'y7Ren'],
  ['director', 'director', 'up', 'y7Director'],
  ['ume', 'ume', 'left', 'y7Ume'],
  ['priest', 'priest', 'up', 'y7Priest'],
] as const;

export const YEAR_7_SKIPS = {} as const satisfies Record<string, TimeSkip>;

export const year7: YearDef = {
  // No rain since, and no wind: the leaves have turned, and hold.
  season: 'heldAutumn',
  steps: YEAR_7,
  // It keeps its distance still.
  lags: { gap: 1, restMs: 1400 },
  sought: SOUGHT,
  nights: [],
  rains: [],
  snows: [],
  mists: [],
  crowds: [],
  evenings: {},
  garden: {},
  revealHints: [],
  lightHints: [],
  fieldsOpen: [],
  decor: [
    { zone: 'village', steps: ALL, props: [['bookBarrow', 14, 15]] },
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
    ...ROUND_THE_FIRES.map(([npc, sheet, facing, dialogue]): CastDef => ({
      zone: 'village',
      npc: npc === 'ren' ? 'rival' : npc,
      point: `count-${npc}`,
      steps: ALL,
      sheet,
      facing,
      dialogue,
    })),
    ...LITTLE_ONES.map(({ npc, sheet }): CastDef => ({
      zone: 'village',
      npc,
      point: `count-${npc}`,
      steps: ALL,
      sheet,
      facing: 'down',
      dialogue: 'y7Little',
    })),
  ],
  absent: [],
  lines: [],
  usual: [
    { zone: 'village', npc: 'toki', steps: ALL, dialogue: 'y7Toki' },
    { zone: 'village', npc: 'elder', steps: ALL, dialogue: 'y7Elder' },
    { zone: 'village', npc: 'fisher', steps: ALL, dialogue: 'y7Fisher' },
  ],
  scenes: [],
  spots: [],
  duels: [],
};
