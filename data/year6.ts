/**
 * Year 6 of the story, on the engine of data/story.ts: it opens, and stops there.
 * Its story is still to be made.
 */
import type { StepDef } from '../src/core/story/steps';
import { CEREMONY } from './ceremony';
import { HOUSE_IDS, shikiOf } from './houses';
import type { CastDef, LineDef, SpotDef, StepId, StoryState, YearDef } from './story';

export const YEAR_6 = [
  /** What comes next is still to be made: this goes down the list as the year is. */
  { id: 'y6Soon', done: () => false },
] as const satisfies readonly StepDef<string, StoryState>[];

const ALL: readonly StepId[] = YEAR_6.map((step) => step.id);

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

export const year6: YearDef = {
  season: 'summer',
  steps: YEAR_6,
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
  ],
  cast: [
    {
      zone: 'outdoor',
      npc: 'mio',
      point: 'party-nao',
      steps: ALL,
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
      steps: ALL,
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
  ],
  lines: [],
  usual: USUAL,
  scenes: [],
  spots: SPOTS,
  duels: [],
};
