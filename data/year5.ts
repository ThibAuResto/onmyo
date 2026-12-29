/**
 * Year 5 of the story, on the engine of data/story.ts: it opens, and stops there.
 * Its story is still to be made.
 */
import type { StepDef } from '../src/core/story/steps';
import type { LineDef, SpotDef, StepId, StoryState, YearDef } from './story';

/** The moments of the year, in order: never renamed nor removed, a save keeps them. */
export const YEAR_5_BEATS = [
  /** Ren's guardian has gone out: the spring turns. */
  'y5GuardianGone',
] as const;

export const YEAR_5 = [
  /** What comes next is still to be made: this goes down the list as the year is. */
  { id: 'y5Soon', done: () => false },
] as const satisfies readonly StepDef<string, StoryState>[];

const ALL: readonly StepId[] = YEAR_5.map((step) => step.id);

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

const SPOTS: readonly SpotDef[] = [
  { zone: 'hall', area: 'sealed-door', steps: ALL, dialogue: 'y3Door' },
  { zone: 'hall', area: 'founder', steps: ALL, dialogue: 'y2Founder' },
];

export const year5: YearDef = {
  season: 'spring',
  turn: { beat: 'y5GuardianGone', season: 'lateSpring' },
  steps: YEAR_5,
  sought: {},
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
    { zone: 'hall', steps: ALL, props: [['founderScreen', 13, 4]] },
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
  heldWays: [{ zone: 'coast', to: 'strand', steps: ALL, dialogue: 'y3NoStrand' }],
  cast: [
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'party-nao',
      steps: ALL,
      sheet: { beat: 'y2MioTame', yes: 'mioSleeve', no: 'mio' },
      facing: 'right',
      dialogue: 'y5Mio',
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
  absent: [],
  lines: [],
  usual: USUAL,
  scenes: [],
  spots: SPOTS,
  duels: [],
};
