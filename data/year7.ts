/**
 * Year 7 of the story, on the engine of data/story.ts: it opens in Asanagi, and
 * stops there. Its story is still to be made.
 */
import type { StepDef } from '../src/core/story/steps';
import { LITTLE_ONES } from './examNight';
import type { CastDef, StepId, StoryState, YearDef } from './story';

export const YEAR_7 = [
  /** What comes next is still to be made: this goes down the list as the year is. */
  { id: 'y7Soon', done: () => false },
] as const satisfies readonly StepDef<string, StoryState>[];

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

export const year7: YearDef = {
  // No rain since, and no wind: the leaves have turned, and hold.
  season: 'heldAutumn',
  steps: YEAR_7,
  // It keeps its distance still.
  lags: { gap: 1, restMs: 1400 },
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
