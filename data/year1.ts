/**
 * Year 1 of the story (docs/story.md), on the engine of data/story.ts. Texts are provisional.
 */
import { RIVAL } from './characters';
import type { ZoneKey } from './maps/zones';
import type { TrackId } from './music/tracks';
import type { Plan } from '../src/core/world/scenery';
import type { StepDef } from '../src/core/story/steps';
import type {
  DecorDef,
  BeatId,
  CastDef,
  StepId,
  StoryState,
  TimeSkip,
  Told,
  YearDef,
} from './story';

/** Moments no other part of the save tells. */
export const YEAR_1_BEATS = [
  /** Off the boat. */
  'landed',
  /** Ren was met on the quay (docs/rival.md). */
  'metRen',
  /** Slept until the first full moon. */
  'firstMoon',
  /** Woken by Nao, who lends a lantern. */
  'woken',
  /** The friends have shared out the woods. */
  'gathered',
  'clueOfuda',
  'clueTracks',
  'clueStones',
  /** Ren was faced at the torii: won or lost, the year goes on. */
  'rivalFaced',
  /** Slept until the next full moon. */
  'secondMoon',
  'wokenAgain',
  /** The first fragment of the secret, on the yokai's traces. */
  'fragment',
  /** Ren came to talk about it, the morning after. */
  'renAfter',
  'examPassed',
  /** How its creature was taken: it will remember (docs/year-7.md, step 9). */
  'examTamed',
  'examBound',
  'partyOpened',
  'partyRen',
  'partyYuki',
  'partyNao',
  /** The moon veiled itself: the shiki was called. */
  'veiled',
] as const;

export const CLUES = ['clueOfuda', 'clueTracks', 'clueStones'] as const satisfies readonly BeatId[];

/** The friends to see at the year's end party (#278), and the beat each one's word keeps. */
export const PARTY_FRIENDS = {
  rival: 'partyRen',
  yuki: 'partyYuki',
  nao: 'partyNao',
} as const satisfies Readonly<Record<string, BeatId>>;

export const PARTY_BEATS: readonly BeatId[] = Object.values(PARTY_FRIENDS);

/**
 * A climax already over means the nights before it are past, for games saved
 * before they existed: nobody is sent back to look for clues. The duel won is
 * not enough: the night lasts until Ren has had his say.
 */
export const YEAR_1 = [
  { id: 'arrival', done: (s) => s.has('metRen') || s.joined },
  { id: 'ceremony', done: (s) => s.joined },
  { id: 'lesson', done: (s) => s.taught },
  { id: 'firstCapture', done: (s) => s.caught.length > 0 || s.climaxOver },
  { id: 'firstMoon', done: (s) => s.has('firstMoon') || s.climaxOver },
  { id: 'investigate', done: (s) => CLUES.every((clue) => s.has(clue)) || s.climaxOver },
  { id: 'rival', done: (s) => s.has('rivalFaced') || s.climaxOver },
  { id: 'secondMoon', done: (s) => s.has('secondMoon') || s.climaxOver },
  { id: 'climax', done: (s) => s.climaxOver },
  { id: 'fragment', done: (s) => s.has('fragment') },
  { id: 'species', done: (s) => s.wanted.every((species) => s.caught.includes(species)) },
  { id: 'exam', done: (s) => s.has('examPassed') },
  { id: 'party', done: (s) => PARTY_BEATS.every((beat) => s.has(beat)) },
  /** The last scene, at the sealed door: it ends the year. */
  { id: 'call', done: () => false },
] as const satisfies readonly StepDef<string, StoryState>[];

/** The steps played at night whatever the clock says, by lantern: outdoors only. */
const NIGHTS = ['investigate', 'rival', 'climax', 'fragment'] as const satisfies readonly StepId[];
export const NIGHT_HOUR = 22;

/**
 * The year's end party (docs/story.md, #278): the school's courtyard at night,
 * lit and laid, until the moon veils itself and the shiki is called.
 */
export const PARTY = {
  zone: 'outdoor',
  steps: ['party', 'call'],
  /** Whatever the clock says: the last glow of the evening, then the night once the moon is veiled. */
  hours: { party: 20.1, call: 21.5 },
  music: { party: 'theme', call: 'night' },
  /** How bright the lanterns stay once the moon is veiled. */
  veiled: 0.35,
  /** What is laid out for the evening, on top of the zone's plan. */
  props: [
    ['noodleStall', 28, 15],
    ['mealTable', 15, 15],
    ['paperLantern', 19, 12],
    ['paperLantern', 27, 12],
    ['paperLantern', 14, 12],
    ['paperLantern', 31, 12],
    ['barrel', 31, 15],
  ],
} as const satisfies {
  zone: ZoneKey;
  steps: readonly StepId[];
  hours: Readonly<Partial<Record<StepId, number>>>;
  music: Readonly<Partial<Record<StepId, TrackId>>>;
  veiled: number;
  props: Plan['props'];
};

const REN_AFTER: Told = { soothed: 'renAfterSoothed', repelled: 'renAfterRepelled' };

const CAST: readonly CastDef[] = [
  {
    zone: 'port',
    npc: 'rival',
    point: 'quay-rival',
    steps: ['arrival'],
    sheet: RIVAL.sheet,
    facing: 'down',
    dialogue: 'renMeets',
  },
  {
    zone: 'outdoor',
    npc: 'rival',
    point: 'meet-rival',
    steps: ['investigate'],
    until: 'gathered',
    sheet: RIVAL.sheet,
    facing: 'right',
    dialogue: 'rivalGate',
  },
  {
    zone: 'outdoor',
    npc: 'yuki',
    point: 'meet-yuki',
    steps: ['investigate', 'rival'],
    sheet: 'yuki',
    facing: 'left',
    dialogue: 'yukiGate',
  },
  {
    zone: 'outdoor',
    npc: 'rival',
    point: 'torii-rival',
    steps: ['rival'],
    sheet: RIVAL.sheet,
    facing: 'down',
    dialogue: 'rivalNight',
  },
  {
    zone: 'shrine',
    npc: 'rival',
    point: 'court-rival',
    steps: ['climax', 'fragment'],
    sheet: RIVAL.sheet,
    facing: 'right',
    dialogue: 'rivalShrine',
  },
  // The morning after: he waits by the dormitory, says his word, and is off.
  {
    zone: 'outdoor',
    npc: 'rival',
    point: 'meet-rival',
    steps: ['species', 'exam'],
    until: 'renAfter',
    backAfter: true,
    sheet: RIVAL.sheet,
    facing: 'right',
    dialogue: REN_AFTER,
  },
  // The party.
  ...(
    [
      ['rival', RIVAL.sheet, 'down', 'renParty'],
      ['yuki', 'yuki', 'down', 'yukiParty'],
      ['nao', 'nao', 'left', 'naoParty'],
      ['sora', 'sora', 'left', 'soraParty'],
      ['ume', 'ume', 'left', 'umeParty'],
      ['kiku', 'kiku', 'up', 'kikuParty'],
    ] as const
  ).map(([npc, sheet, facing, dialogue]): CastDef => ({
    zone: PARTY.zone,
    npc,
    point: `party-${npc}`,
    steps: PARTY.steps,
    sheet,
    facing,
    dialogue,
    // The three to see before the moon veils itself.
    ...(npc in PARTY_FRIENDS ? { beat: PARTY_FRIENDS[npc as keyof typeof PARTY_FRIENDS] } : {}),
  })),
];

export const YEAR_1_SKIPS = {
  /** Off the boat, the sleeping school is crossed on the way to the ceremony. */
  firstCrossing: {
    lines: ['story.skip.firstCrossing'],
    hour: NIGHT_HOUR,
    to: { zone: 'shrine', spawn: 'player' },
  },
  firstMoon: {
    lines: ['story.skip.night', 'story.skip.firstMoon', 'story.skip.cries'],
    hour: NIGHT_HOUR,
  },
  afterRival: { lines: ['story.skip.dawn', 'story.skip.moonWaits'], hour: 8 },
  secondMoon: {
    lines: ['story.skip.month', 'story.skip.secondMoon', 'story.skip.beastShrine'],
    hour: NIGHT_HOUR,
  },
  afterClimax: { lines: ['story.skip.dawn'], hour: 8 },
  /** The exam passed: the party. */
  afterExam: {
    lines: ['story.skip.evening'],
    hour: PARTY.hours.party,
    to: { zone: PARTY.zone, spawn: 'player' },
  },
} as const satisfies Record<string, TimeSkip>;

/** The road to the coast: a cedar fell across it, until the third year. */
export const COAST_SHUT: DecorDef['props'] = [['fallenCedar', 17, 27]];

/** The road to the cherry valley: a gate of bamboo, until the fifth. */
export const VALLEY_SHUT: DecorDef['props'] = [['fieldGate', 38, 15]];

export const year1: YearDef = {
  season: 'spring',
  steps: YEAR_1,
  sought: {
    investigate: { beats: CLUES, done: 'cluesDone' },
    party: { beats: PARTY_BEATS },
  },
  nights: NIGHTS,
  rains: [],
  snows: [],
  mists: [],
  crowds: [],
  evenings: {
    party: {
      hour: PARTY.hours.party,
      music: PARTY.music.party,
      deserted: true,
      fireworks: true,
    },
    call: {
      hour: PARTY.hours.call,
      music: PARTY.music.call,
      deserted: true,
      lanterns: PARTY.veiled,
    },
  },
  garden: {},
  revealHints: [],
  lightHints: [],
  fieldsOpen: [],
  decor: [
    { zone: PARTY.zone, steps: PARTY.steps, props: PARTY.props },
    { zone: 'woods', steps: YEAR_1.map(({ id }) => id), props: COAST_SHUT },
    { zone: 'outdoor', steps: YEAR_1.map(({ id }) => id), props: VALLEY_SHUT },
  ],
  companions: [],
  heldWays: [
    {
      zone: 'outdoor',
      to: 'pass',
      steps: YEAR_1.map(({ id }) => id),
      dialogue: 'passShut',
    },
  ],
  cast: CAST,
  absent: [
    { zone: 'classroom', npc: 'kiku', steps: NIGHTS },
    { zone: 'classroom', npc: 'yuki', steps: ['climax', 'fragment'] },
  ],
  lines: [
    {
      zone: 'outdoor',
      npc: 'rival',
      steps: ['lesson', 'firstCapture', 'firstMoon'],
      dialogue: 'rivalEarly',
    },
    // He still stands there after his scene, until the player leaves the zone.
    { zone: 'outdoor', npc: 'rival', steps: ['investigate'], dialogue: 'rivalGate' },
    { zone: 'shrine', npc: 'rival', steps: ['fragment'], dialogue: 'rivalTraces' },
    {
      zone: 'outdoor',
      npc: 'sensei',
      steps: NIGHTS,
      dialogue: 'senseiNight',
    },
    { zone: 'house', npc: 'nao', steps: ['investigate', 'rival'], dialogue: 'naoNight' },
    { zone: 'house', npc: 'nao', steps: ['secondMoon'], dialogue: 'naoBetween' },
    { zone: 'house', npc: 'nao', steps: ['climax', 'fragment'], dialogue: 'naoSecondNight' },
    { zone: 'house', npc: 'nao', steps: ['species', 'exam'], dialogue: 'naoAfter' },
    {
      zone: 'house',
      npc: 'caretaker',
      steps: NIGHTS,
      dialogue: 'caretakerNight',
    },
    {
      zone: 'hall',
      npc: 'sora',
      steps: NIGHTS,
      dialogue: 'soraNight',
    },
    { zone: 'hall', npc: 'sora', steps: ['species', 'exam'], dialogue: 'soraAfter' },
    { zone: 'classroom', npc: 'yuki', steps: ['secondMoon'], dialogue: 'yukiBetween' },
    { zone: 'classroom', npc: 'yuki', steps: ['species', 'exam'], dialogue: 'yukiAfter' },
    {
      zone: 'hall',
      npc: 'ume',
      steps: NIGHTS,
      dialogue: 'umeNight',
    },
    {
      zone: 'outdoor',
      npc: 'keeper',
      steps: NIGHTS,
      dialogue: 'keeperNight',
    },
    // The party; once the moon is veiled, the friends feel it and the others look up.
    {
      zone: 'outdoor',
      npc: 'sensei',
      steps: ['party'],
      dialogue: { soothed: 'senseiPartySoothed', repelled: 'senseiPartyRepelled' },
    },
    { zone: 'outdoor', npc: 'keeper', steps: ['party'], dialogue: 'keeperParty' },
    { zone: 'house', npc: 'caretaker', steps: ['party', 'call'], dialogue: 'caretakerParty' },
    { zone: 'outdoor', npc: 'rival', steps: ['call'], dialogue: 'renCall' },
    { zone: 'outdoor', npc: 'yuki', steps: ['call'], dialogue: 'yukiCall' },
    { zone: 'outdoor', npc: 'nao', steps: ['call'], dialogue: 'naoCall' },
    ...['sensei', 'sora', 'ume', 'kiku', 'keeper'].map((npc) => ({
      zone: 'outdoor' as const,
      npc,
      steps: ['call'] as const,
      dialogue: 'partyHushed' as const,
    })),
  ],
  usual: [],
  scenes: [
    { zone: 'port', steps: ['arrival'], beat: 'landed', dialogue: 'landed' },
    {
      zone: 'port',
      steps: ['arrival'],
      beat: 'metRen',
      dialogue: 'renMeets',
      area: 'quay',
      leaves: { npc: 'rival', by: ['way-out'], speed: 6 },
    },
    { zone: 'house', steps: ['investigate'], beat: 'woken', dialogue: 'naoWakes' },
    { zone: 'outdoor', steps: ['investigate'], beat: 'gathered', dialogue: 'gathering' },
    { zone: 'house', steps: ['climax'], beat: 'wokenAgain', dialogue: 'naoWakesAgain' },
    {
      zone: 'outdoor',
      steps: ['species', 'exam'],
      beat: 'renAfter',
      dialogue: REN_AFTER,
      area: 'dormitory-front',
      leaves: { npc: 'rival', by: ['hall-front', 'hall-step'], speed: 6 },
    },
    { zone: 'outdoor', steps: ['party'], beat: 'partyOpened', dialogue: 'yearOneParty' },
    {
      zone: 'outdoor',
      steps: ['call'],
      beat: 'veiled',
      dialogue: 'yearOneCall',
      before: 'moonVeils',
    },
  ],
  spots: [
    {
      zone: 'house',
      area: 'bed',
      prompt: 'prompt.sleep',
      steps: ['firstMoon'],
      dialogue: 'bedFirstMoon',
      beat: 'firstMoon',
      skip: 'firstMoon',
    },
    {
      zone: 'house',
      area: 'bed',
      prompt: 'prompt.sleep',
      steps: ['secondMoon'],
      dialogue: 'bedSecondMoon',
      beat: 'secondMoon',
      skip: 'secondMoon',
    },
    {
      zone: 'hall',
      area: 'sealed-door',
      steps: NIGHTS,
      dialogue: 'doorNight',
    },
    {
      zone: 'hall',
      area: 'sealed-door',
      steps: ['call'],
      dialogue: { soothed: 'doorCallSoothed', repelled: 'doorCallRepelled' },
      prompt: 'prompt.listen',
      endsYear: 'year1',
    },
    {
      zone: 'woods',
      area: 'clue-ofuda',
      steps: ['investigate'],
      dialogue: 'clueOfuda',
      beat: 'clueOfuda',
      look: 'paper',
    },
    {
      zone: 'woods',
      area: 'clue-tracks',
      steps: ['investigate'],
      dialogue: 'clueTracks',
      beat: 'clueTracks',
      look: 'tracks',
    },
    {
      zone: 'woods',
      area: 'clue-stones',
      steps: ['investigate'],
      dialogue: 'clueStones',
      beat: 'clueStones',
      look: 'stones',
    },
    {
      zone: 'shrine',
      area: 'traces',
      steps: ['fragment'],
      dialogue: 'fragment',
      beat: 'fragment',
      skip: 'afterClimax',
      look: 'paper',
    },
  ],
  duels: [
    // Ren wants to settle it alone.
    {
      duel: 'rivalYear1',
      step: 'rival',
      challenge: 'rivalNight',
      declined: 'rivalNightDeclined',
      won: 'rivalNightWon',
      lost: 'rivalNightLost',
      beat: 'rivalFaced',
      skip: 'afterRival',
    },
  ],
};
