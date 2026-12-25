import type { Season } from './seasons';
import type { SheetKey } from './characters';
import { RIVAL } from './characters';
import type { DuelId } from './duels';
import type { ExamId } from './exams';
import type { DialogueId } from './dialogues';
import type { TrackId } from './music/tracks';
import type { Plan } from '../src/core/world/scenery';
import type { ZoneKey } from './maps/zones';
import type { Direction } from '../src/core/movement/Walker';
import type { CaptureMethod, StoryEnding, SpellId } from '../src/core/combat/model';
import type { StepDef } from '../src/core/story/steps';
import {
  FIELDS_OPEN,
  YEAR_2,
  YEAR_2_BEATS,
  YEAR_2_CAST,
  YEAR_2_COMPANIONS,
  YEAR_2_ABSENT,
  YEAR_2_DECOR,
  YEAR_2_DUELS,
  YEAR_2_EVENINGS,
  YEAR_2_HELD_WAYS,
  YEAR_2_FILE_AWAY,
  YEAR_2_NIGHTS,
  YEAR_2_LINES,
  YEAR_2_SCENES,
  YEAR_2_SKIPS,
  YEAR_2_REVEAL_HINTS,
  YEAR_2_SOUGHT,
  YEAR_2_SPOTS,
  YEAR_2_UNEASY,
  YEAR_2_USUAL,
  WOODS_MIST,
} from './year2';

/**
 * The story, year by year: year 1 here (docs/story.md), then the next ones
 * (docs/year-2.md). In order: what the player has to do next, who stands
 * where meanwhile and what they say. The step is worked out from the progress,
 * never stored: only the beats nothing else keeps are saved. Texts are provisional.
 */

/** Moments of the story no other part of the save tells. */
const BEATS = [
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
  'partyOpened',
  'partyRen',
  'partyYuki',
  'partyNao',
  /** The moon veiled itself: the shiki was called. */
  'veiled',
  ...YEAR_2_BEATS,
] as const;

export type BeatId = (typeof BEATS)[number];

export function isBeatId(value: string): value is BeatId {
  return BEATS.some((beat) => beat === value);
}

export const CLUES = ['clueOfuda', 'clueTracks', 'clueStones'] as const satisfies readonly BeatId[];

/** The friends to see at the year's end party (#278), and the beat each one's word keeps. */
export const PARTY_FRIENDS = {
  rival: 'partyRen',
  yuki: 'partyYuki',
  nao: 'partyNao',
} as const satisfies Readonly<Record<string, BeatId>>;

export const PARTY_BEATS: readonly BeatId[] = Object.values(PARTY_FRIENDS);

/** What the steps look at. */
export interface StoryState {
  readonly joined: boolean;
  /** Every spell of the year's first lesson is known. */
  readonly taught: boolean;
  readonly caught: readonly string[];
  /** Species the year's exam asks for. */
  readonly wanted: readonly string[];
  readonly climaxOver: boolean;
  knows(spell: SpellId): boolean;
  has(beat: BeatId): boolean;
}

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

/** Year 3 opens on the mist (docs/story.md): its story is still to be made, and the objective says so. */
const YEAR_3 = [{ id: 'y3Soon', done: () => false }] as const satisfies readonly StepDef<
  string,
  StoryState
>[];

/** A step of any year: no two years share a name, so what follows needs no year. */
export type StepId = (typeof YEAR_1 | typeof YEAR_2 | typeof YEAR_3)[number]['id'];

/** The steps of each school year that has a story. */
export const YEARS: Readonly<Partial<Record<number, readonly StepDef<StepId, StoryState>[]>>> = {
  1: YEAR_1,
  2: YEAR_2,
  3: YEAR_3,
};

/** What a step has the player look for, counted by its objective, and what is said once all is found. */
export interface Sought {
  readonly beats: readonly BeatId[];
  readonly done?: DialogueId;
  /** Looked for one after the other: the objective is then the text of the next beat, not of the step. */
  readonly inOrder?: true;
}

export const SOUGHT: Readonly<Partial<Record<StepId, Sought>>> = {
  investigate: { beats: CLUES, done: 'cluesDone' },
  party: { beats: PARTY_BEATS },
  ...YEAR_2_SOUGHT,
};

/** The steps played at night whatever the clock says, by lantern: outdoors only. */
const NIGHTS = ['investigate', 'rival', 'climax', 'fragment'] as const satisfies readonly StepId[];
export const NIGHT_STEPS: ReadonlySet<StepId> = new Set<StepId>([...NIGHTS, ...YEAR_2_NIGHTS]);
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

/** A step with its own hour and its own music, whatever the clock says. */
export interface EveningDef {
  readonly hour: number;
  readonly music: TrackId;
  /** The full moon lies in the ponds too. */
  readonly moon?: true;
  /** How bright the lanterns stay, if they falter. */
  readonly lanterns?: number;
  /** The season it is then, if not the year's. */
  readonly season?: Season;
  readonly snowing?: true;
  /** No wild creature comes near the courtyard. */
  readonly deserted?: true;
  /** Fireworks over the courtyard. */
  readonly fireworks?: true;
}

export const EVENINGS: Readonly<Partial<Record<StepId, EveningDef>>> = {
  party: {
    hour: PARTY.hours.party,
    music: PARTY.music.party,
    deserted: true,
    fireworks: true,
  },
  call: { hour: PARTY.hours.call, music: PARTY.music.call, deserted: true, lanterns: PARTY.veiled },
  ...YEAR_2_EVENINGS,
};

/** The students' creatures are away from the garden. */
export const FILE_AWAY: ReadonlySet<StepId> = new Set(YEAR_2_FILE_AWAY);
/** Those of the garden sleep badly. */
export const UNEASY_STEPS: ReadonlySet<StepId> = new Set(YEAR_2_UNEASY);
/** Arawa has something to show: its key is recalled. */
export const REVEAL_HINTS: ReadonlySet<StepId> = new Set(YEAR_2_REVEAL_HINTS);

/** What stands in a zone during some steps, on top of its plan. */
export interface DecorDef {
  readonly zone: ZoneKey;
  readonly steps: readonly StepId[];
  readonly props: Plan['props'];
  /** Only if the last climax ended so. */
  readonly ending?: StoryEnding;
}

/** The bamboo across the way to the rice fields, and the steps it stands there: every year, but while they are open. */
export const FIELD_GATE = {
  zone: 'outdoor',
  area: 'field-gate',
  props: [['fieldGate', 1, 15]],
} as const satisfies { zone: ZoneKey; area: string; props: Plan['props'] };
const FIELDS_SHUT: readonly StepId[] = [...YEAR_1, ...YEAR_2, ...YEAR_3]
  .map((step) => step.id)
  .filter((id) => !FIELDS_OPEN.includes(id));

export const DECOR: readonly DecorDef[] = [
  { zone: FIELD_GATE.zone, steps: FIELDS_SHUT, props: FIELD_GATE.props },
  { zone: PARTY.zone, steps: PARTY.steps, props: PARTY.props },
  ...YEAR_2_DECOR,
  { zone: 'outdoor', steps: ['y3Soon'], props: WOODS_MIST },
];

/** The lantern the player carries on those nights: a plain object, not a spell. */
export const HAND_LANTERN = { radius: 150, color: 0xffb35c, intensity: 1.6 } as const;

/** One thing, or one of two by whether a moment was lived: an advice the player gave, say. */
export type Kept<T extends string> = T | { readonly beat: BeatId; readonly yes: T; readonly no: T };

/** What is said, or what is said by how the climax ended: soothed or repelled (data/climax.ts). */
export type Told = Kept<DialogueId> | Readonly<Record<StoryEnding, DialogueId>>;

const REN_AFTER: Told = { soothed: 'renAfterSoothed', repelled: 'renAfterRepelled' };

/** A question in the middle of a talk, and what is said to each of its answers, in their order. */
export interface Exchange {
  readonly ask: DialogueId;
  readonly replies: readonly Reply[];
}

export interface Reply {
  readonly say: DialogueId;
  /** Someone does as they were told, before all eyes. */
  readonly casts?: Casting;
  /** Said once it is done. */
  readonly then?: DialogueId;
  /** Kept of the answer. */
  readonly beat?: BeatId;
  /** What the wolf of the old path does then (data/march.ts). */
  readonly wolf?: 'sits' | 'leaps';
  /** What the answer weighs on the hidden morale (GAME_DESIGN.md §5.2). */
  readonly morale?: number;
}

/** A capture someone else makes, in the zone. */
export interface Casting {
  readonly by: string;
  readonly on: string;
  readonly method: CaptureMethod;
  /** The creature goes to them and hides: how they look from then on. */
  readonly becomes?: SheetKey;
}

/** Someone who walks behind the shiki during some steps, from zone to zone. */
export interface CompanionDef {
  readonly npc: string;
  readonly sheet: SheetKey;
  readonly steps: readonly StepId[];
  /** Said when the player turns to them. */
  readonly dialogue: Told;
}

export const COMPANIONS: readonly CompanionDef[] = YEAR_2_COMPANIONS;

/** A way the player is held back from, with a word, until a moment is lived (#340). */
export interface HeldWayDef {
  readonly zone: ZoneKey;
  /** The zone the way leads to. */
  readonly to: ZoneKey;
  readonly steps: readonly StepId[];
  readonly until: BeatId;
  readonly dialogue: DialogueId;
}

export const HELD_WAYS: readonly HeldWayDef[] = YEAR_2_HELD_WAYS;

/** Someone who stands elsewhere than usual, or only then: at a point of the zone's `story` layer. */
export interface CastDef {
  readonly zone: ZoneKey;
  readonly npc: string;
  readonly point: string;
  readonly steps: readonly StepId[];
  readonly sheet: Kept<SheetKey>;
  /** Only there once this is past. */
  readonly after?: BeatId;
  readonly until?: BeatId;
  /** Only if the last climax ended so. */
  readonly ending?: StoryEnding;
  /** Past `until`, they are back at their usual place, not gone. */
  readonly backAfter?: true;
  readonly facing: Direction;
  readonly dialogue: Told;
  /** Kept once they have said it. */
  readonly beat?: BeatId;
  /** They are here for their usual business, such as a lesson: it comes before their dialogue. */
  readonly works?: true;
}

/**
 * Whoever is cast during a step has left their usual place, in every zone; with
 * `until`, they are gone altogether once that beat is past and the zone is left.
 */
export const CAST: readonly CastDef[] = [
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
  ...YEAR_2_CAST,
];

/** Who else has left their usual place meanwhile. */
export interface AbsentDef {
  readonly zone: ZoneKey;
  readonly npc: string;
  readonly steps: readonly StepId[];
}

export const ABSENT: readonly AbsentDef[] = [
  { zone: 'classroom', npc: 'kiku', steps: NIGHTS },
  { zone: 'classroom', npc: 'yuki', steps: ['climax', 'fragment'] },
  ...YEAR_2_ABSENT,
];

/** What someone says during a step, instead of anything else they do. */
export interface LineDef {
  readonly zone: ZoneKey;
  readonly npc: string;
  readonly steps: readonly StepId[];
  /** Said until this is past; then the next entry that holds. */
  readonly until?: BeatId;
  readonly dialogue: Told;
  /** What they ask once it is said. */
  readonly chat?: readonly Exchange[];
  /** Kept once they have said it. */
  readonly beat?: BeatId;
}

/** Said when neither a line of the moment nor where they stand has anything else. */
export const USUAL: readonly LineDef[] = YEAR_2_USUAL;

export const LINES: readonly LineDef[] = [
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
  ...YEAR_2_LINES,
];

/**
 * Said by itself, once, during a step: as the player comes into the zone, or,
 * with an area of the `story` layer, as they step on it.
 */
export interface SceneDef {
  readonly zone: ZoneKey;
  readonly steps: readonly StepId[];
  readonly beat: BeatId;
  readonly dialogue: Told;
  readonly area?: string;
  /** Waits for Arawa to show these traces, by their name (data/traces.ts). */
  readonly revealed?: string;
  /** First, the moon veils itself and the lanterns falter. */
  readonly veil?: true;
  /** Who walks in first, from the first of these points to the last, where the cast has them. */
  readonly enters?: Walk;
  /** Someone breaks cover once it is said, and runs to where they stand from then on. */
  readonly bolts?: Walk;
  /** Asked once the dialogue is said. */
  readonly chat?: readonly Exchange[];
  /** First, heavy steps: the wolf comes up behind them, on the old path (data/march.ts). */
  readonly wolf?: true;
  /** They come back by the same way, if the last climax ended so: nobody leads them. */
  readonly returns?: StoryEnding;
  /** The last of the file goes by once it is said (data/march.ts). */
  readonly passes?: true;
  /** Who walks off once it is said, through which points. */
  readonly leaves?: Walk;
  /** Then a set piece: the garden's creatures leave (data/departure.ts), or the rival asks his guardian (data/snow.ts). */
  readonly act?: 'departure' | 'guardian';
  /** Said last, once they are gone. */
  readonly then?: DialogueId;
  /** Time goes by after it (`SKIPS`). */
  readonly skip?: keyof typeof SKIPS;
  /** The year is over once all is said. */
  readonly endsYear?: ExamId;
}

/** Someone's way through points of the `story` layer, in tiles per second. */
export interface Walk {
  readonly npc: string;
  readonly by: readonly string[];
  readonly speed: number;
}

export const SCENES: readonly SceneDef[] = [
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
  { zone: 'outdoor', steps: ['call'], beat: 'veiled', dialogue: 'yearOneCall', veil: true },
  ...YEAR_2_SCENES,
];

/** Time going by on black: what is read, then where and when the player is back. */
export interface TimeSkip {
  readonly lines: readonly string[];
  /** The clock's hour then. */
  readonly hour: number;
  /** Where the player is back: by their bed unless said. */
  readonly to?: { readonly zone: ZoneKey; readonly spawn: string };
}

export const SKIPS = {
  firstMoon: { lines: ['story.skip.night', 'story.skip.firstMoon'], hour: NIGHT_HOUR },
  afterRival: { lines: ['story.skip.dawn'], hour: 8 },
  secondMoon: { lines: ['story.skip.month', 'story.skip.secondMoon'], hour: NIGHT_HOUR },
  afterClimax: { lines: ['story.skip.dawn'], hour: 8 },
  /** The exam passed: the party. */
  afterExam: {
    lines: ['story.skip.evening'],
    hour: PARTY.hours.party,
    to: { zone: PARTY.zone, spawn: 'player' },
  },
  ...YEAR_2_SKIPS,
} as const satisfies Record<string, TimeSkip>;

/** Where a skip ends unless it says otherwise: in the dormitory, by the player's bed. */
export const BED = { zone: 'house', spawn: 'bed' } as const;

/** What lies on the ground, drawn in code (src/scenes/storyArt.ts). */
export type SpotLook = 'paper' | 'tracks' | 'stones';

/**
 * Something to look at: an area of the zone's `story` layer, faced or stood on.
 * The first entry of a name whose steps hold wins; without steps, always.
 */
export interface SpotDef {
  readonly zone: ZoneKey;
  readonly area: string;
  readonly steps?: readonly StepId[];
  readonly dialogue: Told;
  /** Text key of what confirm does here. */
  readonly prompt?: string;
  /** Kept once read: the spot is gone. */
  readonly beat?: BeatId;
  /** Read, time goes by. */
  readonly skip?: keyof typeof SKIPS;
  /** Read, it opens the two circles of types (#149). */
  readonly board?: true;
  /** Read, the year is over. */
  readonly endsYear?: ExamId;
  /** How it shows on the ground; nothing for part of the map (a bed, a door). */
  readonly look?: SpotLook;
}

/** Once said by its teacher, it opens the two circles of types too (#149). */
export const TYPES_TEACHING: DialogueId = 'kiku';

export const SPOTS: readonly SpotDef[] = [
  { zone: 'outdoor', area: 'woods-way', steps: ['y3Soon'], dialogue: 'y3Mist' },
  ...YEAR_2_SPOTS,
  {
    zone: FIELD_GATE.zone,
    area: FIELD_GATE.area,
    steps: FIELDS_SHUT,
    dialogue: 'fieldGate',
  },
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
  { zone: 'house', area: 'bed', dialogue: 'bed' },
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
  { zone: 'hall', area: 'sealed-door', dialogue: 'door' },
  { zone: 'classroom', area: 'board', dialogue: 'board', board: true },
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
];

/** A duel the story brings, whatever the challenger's usual words: won or lost, the year goes on. */
export interface StoryDuel {
  readonly duel: DuelId;
  readonly step: StepId;
  readonly challenge: DialogueId;
  readonly declined: DialogueId;
  readonly won: DialogueId;
  readonly lost: DialogueId;
  readonly beat: BeatId;
  readonly skip: keyof typeof SKIPS;
}

/** The rival's, a year each (docs/rival.md); lost, he can be challenged again at his usual place. */
export const STORY_DUELS: readonly StoryDuel[] = [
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
  ...YEAR_2_DUELS,
];

/**
 * A way that leads elsewhere once the ceremony is past: the port's path goes up
 * to the shrine on the night of the arrival, straight to the school afterwards.
 */
export const DETOURS: readonly {
  readonly from: ZoneKey;
  readonly to: ZoneKey;
  readonly then: { readonly zone: ZoneKey; readonly spawn: string };
}[] = [{ from: 'port', to: 'shrine', then: { zone: 'outdoor', spawn: 'player' } }];
