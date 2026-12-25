/**
 * Year 3 of the story (docs/year-3.md), on the engine of data/story.ts. Texts are
 * provisional. Its steps are all here; the game stops at `y3Soon`, and says so,
 * wherever the rest is still to be made.
 */
import type { StepDef } from '../src/core/story/steps';
import type { Sought, StepId, StoryState, TimeSkip, YearDef } from './story';
import { WOODS_MIST } from './year2';

/** Moments no other part of the save tells. A save keeps these names: never rename one. */
export const YEAR_3_BEATS = [
  /** Off the boat in the mist: Ren waits for the mail, not for the player. */
  'y3MetRen',
  /** The school, and the line of ofuda the mist does not cross. */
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
  'y3MirageWoods',
  'y3MirageCoast',
  /** The echo of year 2, by what became of Okuro. */
  'y3Echo',
  /** Out of the woods, then at the village. */
  'y3Crossed',
  'y3Arrived',
  /** Toki, who had not written, and what she tells of the great clam. */
  'y3MetToki',
  'y3TokiTold',
  /** The people of the village, tired of the winter. */
  'y3SeenFisher',
  'y3SeenElder',
  'y3SeenNao',
  /** A quiet evening: the feast, the duel, then what an elder asks Ren. */
  'y3Feast',
  'y3RenFaced',
  'y3RenWillGuard',
  /** The great tide: the fire falters, Ren stays and keeps it. */
  'y3TideOut',
  'y3RenStays',
  /** Across the sand to the end of the light, then what the dark shows. */
  'y3SandCrossed',
  'y3MirageStrand',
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
  /** What comes next is still to be made: this goes down the list as the year is. */
  { id: 'y3Soon', done: () => false },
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
  y3Village: { beats: VILLAGERS },
  y3Farewell: { beats: FAREWELLS },
  y3Return: { beats: AGAIN },
};

export const YEAR_3_SKIPS = {} as const satisfies Record<string, TimeSkip>;

export const year3: YearDef = {
  season: 'summer',
  steps: YEAR_3,
  sought: SOUGHT,
  nights: [],
  rains: ['y3Soon', 'y3Quay', 'y3Reunion', 'y3Edge', 'y3Reveal'],
  evenings: {},
  garden: {},
  revealHints: [],
  fieldsOpen: [],
  decor: [{ zone: 'outdoor', steps: ['y3Soon'], props: WOODS_MIST }],
  companions: [],
  heldWays: [],
  cast: [],
  absent: [],
  lines: [],
  usual: [],
  scenes: [],
  spots: [{ zone: 'outdoor', area: 'woods-way', steps: ['y3Soon'], dialogue: 'y3Mist' }],
  duels: [],
};
