/**
 * Year 4 of the story, on the engine of data/story.ts: it opens, and stops there.
 * Its story is still to be made (it starts on the shiki's dream, docs/year-3.md).
 */
import type { StepDef } from '../src/core/story/steps';
import type { LineDef, SpotDef, StepId, StoryState, YearDef } from './story';

export const YEAR_4 = [
  /** What comes next is still to be made: this goes down the list as the year is. */
  { id: 'y4Soon', done: () => false },
] as const satisfies readonly StepDef<string, StoryState>[];

const ALL: readonly StepId[] = YEAR_4.map((step) => step.id);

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

const SPOTS: readonly SpotDef[] = [
  { zone: 'hall', area: 'sealed-door', steps: ALL, dialogue: 'y3Door' },
  { zone: 'hall', area: 'founder', steps: ALL, dialogue: 'y2Founder' },
];

export const year4: YearDef = {
  season: 'winter',
  steps: YEAR_4,
  sought: {},
  nights: [],
  rains: [],
  snows: ALL,
  mists: [],
  evenings: {},
  garden: {},
  revealHints: [],
  lightHints: [],
  fieldsOpen: [],
  decor: [
    { zone: 'hall', steps: ALL, props: [['founderScreen', 13, 4]] },
    // Toki's fire, kept or put out.
    { zone: 'village', steps: ALL, props: [['coastFire', 27, 14]], ending: 'soothed' },
    { zone: 'village', steps: ALL, props: [['coastHearth', 27, 14]], ending: 'repelled' },
  ],
  companions: [],
  // Low tide was one night's: the strand is under the sea.
  heldWays: [{ zone: 'coast', to: 'strand', steps: ALL, dialogue: 'y3NoStrand' }],
  cast: [
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'party-nao',
      steps: ALL,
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
  absent: [],
  lines: [],
  usual: USUAL,
  scenes: [],
  spots: SPOTS,
  duels: [],
};
