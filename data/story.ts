import type { SheetKey } from './characters';
import { RIVAL } from './characters';
import type { DuelId } from './duels';
import type { DialogueId } from './dialogues';
import type { ZoneKey } from './maps/zones';
import type { Direction } from '../src/core/movement/Walker';
import type { StepDef } from '../src/core/story/steps';

/**
 * Year 1, in order (docs/story.md): what the player has to do next, who stands
 * where meanwhile and what they say. The step is worked out from the progress,
 * never stored: only the beats nothing else keeps are saved. Texts are provisional.
 */

/** Moments of the story no other part of the save tells. */
export const BEATS = [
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
] as const;

export type BeatId = (typeof BEATS)[number];

export function isBeatId(value: string): value is BeatId {
  return BEATS.some((beat) => beat === value);
}

export const CLUES = ['clueOfuda', 'clueTracks', 'clueStones'] as const satisfies readonly BeatId[];

/** What the steps look at. */
export interface StoryState {
  readonly year: number;
  readonly joined: boolean;
  /** Every spell of the year's first lesson is known. */
  readonly taught: boolean;
  readonly caught: readonly string[];
  /** Species the year's exam asks for. */
  readonly wanted: readonly string[];
  readonly climaxOver: boolean;
  has(beat: BeatId): boolean;
}

/**
 * A climax already over means the nights before it are past, for games saved
 * before they existed: nobody is sent back to look for clues. The duel won is
 * not enough: the night lasts until Ren has had his say.
 */
export const STEPS = [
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
  { id: 'exam', done: (s) => s.year > 1 },
] as const satisfies readonly StepDef<string, StoryState>[];

export type StepId = (typeof STEPS)[number]['id'];

/** The steps played at night whatever the clock says, by lantern: outdoors only. */
export const NIGHT_STEPS: ReadonlySet<StepId> = new Set<StepId>([
  'investigate',
  'rival',
  'climax',
  'fragment',
]);
export const NIGHT_HOUR = 22;

/** The lantern the player carries on those nights: a plain object, not a spell. */
export const HAND_LANTERN = { radius: 150, color: 0xffb35c, intensity: 1.6 } as const;

/** Someone who stands elsewhere than usual, or only then: at a point of the zone's `story` layer. */
export interface CastDef {
  readonly zone: ZoneKey;
  readonly npc: string;
  readonly point: string;
  readonly steps: readonly StepId[];
  readonly sheet: SheetKey;
  readonly tint?: number;
  readonly until?: BeatId;
  readonly facing: Direction;
  readonly dialogue: DialogueId;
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
];

/** Who else has left their usual place meanwhile. */
export const ABSENT: readonly { zone: ZoneKey; npc: string; steps: readonly StepId[] }[] = [
  { zone: 'classroom', npc: 'kiku', steps: ['investigate', 'rival', 'climax', 'fragment'] },
  { zone: 'classroom', npc: 'yuki', steps: ['climax', 'fragment'] },
];

/** What someone says during a step, instead of anything else they do. */
export const LINES: readonly {
  zone: ZoneKey;
  npc: string;
  steps: readonly StepId[];
  dialogue: DialogueId;
}[] = [
  {
    zone: 'outdoor',
    npc: 'rival',
    steps: ['lesson', 'firstCapture', 'firstMoon'],
    dialogue: 'rivalEarly',
  },
  { zone: 'shrine', npc: 'rival', steps: ['fragment'], dialogue: 'rivalTraces' },
  {
    zone: 'outdoor',
    npc: 'sensei',
    steps: ['investigate', 'rival', 'climax', 'fragment'],
    dialogue: 'senseiNight',
  },
  { zone: 'house', npc: 'nao', steps: ['investigate', 'rival'], dialogue: 'naoNight' },
  { zone: 'house', npc: 'nao', steps: ['secondMoon'], dialogue: 'naoBetween' },
  { zone: 'house', npc: 'nao', steps: ['climax', 'fragment'], dialogue: 'naoSecondNight' },
  { zone: 'house', npc: 'nao', steps: ['species', 'exam'], dialogue: 'naoAfter' },
  {
    zone: 'house',
    npc: 'caretaker',
    steps: ['investigate', 'rival', 'climax', 'fragment'],
    dialogue: 'caretakerNight',
  },
  {
    zone: 'hall',
    npc: 'sora',
    steps: ['investigate', 'rival', 'climax', 'fragment'],
    dialogue: 'soraNight',
  },
  { zone: 'hall', npc: 'sora', steps: ['species', 'exam'], dialogue: 'soraAfter' },
  { zone: 'classroom', npc: 'yuki', steps: ['secondMoon'], dialogue: 'yukiBetween' },
];

/**
 * Said by itself, once, during a step: as the player comes into the zone, or,
 * with an area of the `story` layer, as they step on it.
 */
export const SCENES: readonly {
  zone: ZoneKey;
  step: StepId;
  beat: BeatId;
  dialogue: DialogueId;
  area?: string;
  /** Who walks off once it is said, through which points, in tiles per second. */
  leaves?: { npc: string; by: readonly string[]; speed: number };
}[] = [
  { zone: 'port', step: 'arrival', beat: 'landed', dialogue: 'landed' },
  {
    zone: 'port',
    step: 'arrival',
    beat: 'metRen',
    dialogue: 'renMeets',
    area: 'quay',
    leaves: { npc: 'rival', by: ['way-out'], speed: 6 },
  },
  { zone: 'house', step: 'investigate', beat: 'woken', dialogue: 'naoWakes' },
  { zone: 'outdoor', step: 'investigate', beat: 'gathered', dialogue: 'gathering' },
  { zone: 'house', step: 'climax', beat: 'wokenAgain', dialogue: 'naoWakesAgain' },
];

/** Time going by on black: what is read, then where and when the player is back. */
export interface TimeSkip {
  readonly lines: readonly string[];
  /** The clock's hour then. */
  readonly hour: number;
}

export const SKIPS = {
  firstMoon: { lines: ['story.skip.night', 'story.skip.firstMoon'], hour: NIGHT_HOUR },
  afterRival: { lines: ['story.skip.dawn'], hour: 8 },
  secondMoon: { lines: ['story.skip.month', 'story.skip.secondMoon'], hour: NIGHT_HOUR },
  afterClimax: { lines: ['story.skip.dawn'], hour: 8 },
} as const satisfies Record<string, TimeSkip>;

/** Every skip ends in the dormitory, by the player's bed. */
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
  readonly dialogue: DialogueId;
  /** Text key of what confirm does here. */
  readonly prompt?: string;
  /** Kept once read: the spot is gone. */
  readonly beat?: BeatId;
  /** Read, time goes by. */
  readonly skip?: keyof typeof SKIPS;
  /** Read, it opens the two circles of types (#149). */
  readonly board?: true;
  /** How it shows on the ground; nothing for part of the map (a bed, a door). */
  readonly look?: SpotLook;
}

/** Once said by its teacher, it opens the two circles of types too (#149). */
export const TYPES_TEACHING: DialogueId = 'kiku';

export const SPOTS: readonly SpotDef[] = [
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
    steps: ['investigate', 'rival', 'climax', 'fragment'],
    dialogue: 'doorNight',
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

/** Said once the last clue is found: the shiki looks towards the shrine. */
export const CLUES_DONE: DialogueId = 'cluesDone';

/**
 * The duel the story brings (docs/rival.md): Ren wants to settle it alone. Won or
 * lost, the year goes on; lost, he can be challenged again at his usual place.
 */
export const STORY_DUEL = {
  duel: 'rivalYear1',
  step: 'rival',
  challenge: 'rivalNight',
  declined: 'rivalNightDeclined',
  won: 'rivalNightWon',
  lost: 'rivalNightLost',
  beat: 'rivalFaced',
  skip: 'afterRival',
} as const satisfies {
  duel: DuelId;
  step: StepId;
  challenge: DialogueId;
  declined: DialogueId;
  won: DialogueId;
  lost: DialogueId;
  beat: BeatId;
  skip: keyof typeof SKIPS;
};
