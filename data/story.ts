import type { GameEndId } from './gameEnd';
import type { PropKey } from './maps/props';
import type { Look, Season } from './seasons';
import type { SheetKey } from './characters';
import type { DuelId } from './duels';
import type { YearEndId } from './exams';
import type { DialogueId } from './dialogues';
import type { ClimaxId } from './climax';
import type { SpeciesId } from './combat/creatures';
import type { TrackId } from './music/tracks';
import type { ActId } from './acts';
import type { Plan } from '../src/core/world/scenery';
import type { CrowdDef } from './crowds';
import type { MistDef } from './mist';
import type { ZoneKey } from './maps/zones';
import type { HouseId } from './houses';
import type { Direction } from '../src/core/movement/Walker';
import type { CaptureMethod, StoryEnding, SpellId } from '../src/core/combat/model';
import type { StepDef } from '../src/core/story/steps';
import { year1, YEAR_1, YEAR_1_BEATS, YEAR_1_SKIPS } from './year1';
import { year2, YEAR_2, YEAR_2_BEATS, YEAR_2_SKIPS } from './year2';
import { year3, YEAR_3, YEAR_3_BEATS, YEAR_3_SKIPS } from './year3';
import { year4, YEAR_4_BEATS, YEAR_4_SKIPS, type YEAR_4 } from './year4';
import { year5, YEAR_5_BEATS, YEAR_5_SKIPS, type YEAR_5 } from './year5';
import { YEAR_6_BEATS, YEAR_6_SKIPS, year6, type YEAR_6 } from './year6';
import { YEAR_7_BEATS, YEAR_7_SKIPS, year7, type YEAR_7 } from './year7';

/**
 * The story's engine: what a school year is made of, then every year put
 * together. Each year has its own file (data/year1.ts, docs/story.md, and so
 * on), which declares it in one `YearDef`: what is left out does not compile.
 * The step is worked out from the progress, never stored: only the beats
 * nothing else keeps are saved.
 */

/** The beats of each year, the first one first. */
const YEAR_BEATS = [
  YEAR_1_BEATS,
  YEAR_2_BEATS,
  YEAR_3_BEATS,
  YEAR_4_BEATS,
  YEAR_5_BEATS,
  YEAR_6_BEATS,
  YEAR_7_BEATS,
] as const;
/** Of any year: the scroll of a saved game has said what it is (#481). */
const ANY_YEAR_BEATS = ['scrollTold'] as const;
type Step = (
  | typeof YEAR_1
  | typeof YEAR_2
  | typeof YEAR_3
  | typeof YEAR_4
  | typeof YEAR_5
  | typeof YEAR_6
  | typeof YEAR_7
)[number];
export const SKIPS = {
  ...YEAR_1_SKIPS,
  ...YEAR_2_SKIPS,
  ...YEAR_3_SKIPS,
  ...YEAR_4_SKIPS,
  ...YEAR_5_SKIPS,
  ...YEAR_6_SKIPS,
  ...YEAR_7_SKIPS,
} as const satisfies Record<string, TimeSkip>;

/** A moment of the story no other part of the save tells. */
export type BeatId = (typeof YEAR_BEATS)[number][number] | (typeof ANY_YEAR_BEATS)[number];
/** The year of each beat. */
const BEAT_YEARS: ReadonlyMap<string, number> = new Map([
  ...ANY_YEAR_BEATS.map((beat) => [beat, 1] as const),
  ...YEAR_BEATS.flatMap((beats, i) => beats.map((beat) => [beat, i + 1] as const)),
]);
/** A step of any year: no two years share a name, so what follows needs no year. */
export type StepId = Step['id'];

export function isBeatId(value: string): value is BeatId {
  return BEAT_YEARS.has(value);
}

/** The first school year that beat may be lived. */
export const beatSince = (beat: BeatId): number => BEAT_YEARS.get(beat) ?? 1;

/** A school year of the story, whole. */
export interface YearDef {
  /** The island's look all year, but for the evenings that have their own. */
  readonly season: Look;
  /**
   * Once this is lived, the year changes colour: its season, its music (`TURNS`,
   * data/music/tracks.ts), and it may rain. The lanterns of a house go out for good
   * (`darkHouses`, src/story/layZone.ts).
   */
  readonly turn?: { readonly beat: BeatId; readonly season: Season; readonly rains?: true };
  /** The shiki gets left that many tiles further behind, and lies down once the player has stood that long. */
  readonly lags?: { readonly gap: number; readonly restMs: number };
  /** The shiki stays behind from this moment on: it is not on the map. */
  readonly strays?: { readonly after: BeatId; readonly until: BeatId };
  /** The one of its kind left its usual place for these steps: it is not met there. */
  readonly away?: readonly { readonly species: SpeciesId; readonly steps: readonly StepId[] }[];
  /** What the player has to do, in order. */
  readonly steps: readonly StepDef<StepId, StoryState>[];
  readonly sought: Readonly<Partial<Record<StepId, Sought>>>;
  /** The steps played at night whatever the clock says, by lantern: outdoors only. */
  readonly nights: readonly StepId[];
  readonly evenings: Readonly<Partial<Record<StepId, EveningDef>>>;
  /** The steps it rains at, in every zone under the sky. */
  readonly rains: readonly StepId[];
  /** The steps it snows at, the same. */
  readonly snows: readonly StepId[];
  /** Where the mist lies. */
  readonly mists: readonly MistDef[];
  /** Creatures by the hundred. */
  readonly crowds: readonly CrowdDef[];
  /** How the walled garden is, step by step; as usual at the others. */
  readonly garden: Readonly<Partial<Record<StepId, GardenMood>>>;
  /** Arawa has something to show: its key is recalled. */
  readonly revealHints: readonly StepId[];
  /** Akari would help, and does not burn: its key is recalled. */
  readonly lightHints: readonly StepId[];
  /** The way to the rice fields is open: bamboo stands across it at any other step. */
  readonly fieldsOpen: readonly StepId[];
  readonly decor: readonly DecorDef[];
  readonly companions: readonly CompanionDef[];
  readonly heldWays: readonly HeldWayDef[];
  readonly cast: readonly CastDef[];
  readonly absent: readonly AbsentDef[];
  readonly lines: readonly LineDef[];
  /** Said when neither a line of the moment nor where they stand has anything else. */
  readonly usual: readonly LineDef[];
  readonly scenes: readonly SceneDef[];
  readonly spots: readonly SpotDef[];
  readonly duels: readonly StoryDuel[];
}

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

/** What a step has the player look for, counted by its objective, and what is said once all is found. */
export interface Sought {
  readonly beats: readonly BeatId[];
  readonly done?: DialogueId;
  /** Looked for one after the other: the objective is then the text of the next beat, not of the step. */
  readonly inOrder?: true;
}

/** The walled garden during a step (data/garden.ts). */
export interface GardenMood {
  /** They left with their keeper: they are round him there, and he shows the team there. */
  readonly at?: ZoneKey;
  /** All of the player's, the team too, sit by him and stay. */
  readonly all?: true;
  /** The students' creatures: gone, or gathered for the departure (data/departure.ts). */
  readonly students?: 'away' | 'gathered';
  /** Everyone has left, the player's own too, by a gate nobody shut. */
  readonly left?: true;
  /** Gone only until this, and if the last climax ended so. */
  readonly until?: { readonly beat: BeatId; readonly ending: StoryEnding };
  /** They sleep badly and tremble; or nothing moves any more while something is told. */
  readonly mood?: 'uneasy' | 'frozen';
}

/** A step with its own hour and its own music, whatever the clock says. */
export interface EveningDef {
  readonly hour: number;
  /** Each zone's own unless said. */
  readonly music?: TrackId;
  /** The full moon lies in the ponds too. */
  readonly moon?: true;
  /** How loud the music is, from 0 to 1, if it is only heard from afar. */
  readonly level?: number;
  /** How bright the lanterns stay, if they falter. */
  readonly lanterns?: number;
  /** Indoors, the fires are out: what is left of the light, over the whole room. */
  readonly dark?: string;
  /** The season it is then, if not the year's. */
  readonly season?: Look;
  readonly snowing?: true;
  /** Indoors, one sees by Akari alone, over what is left of the light. */
  readonly byAkari?: true;
  /** No wild creature comes near the courtyard. */
  readonly deserted?: true;
  /** Nor anywhere. */
  readonly empty?: true;
  /** Fireworks over the courtyard. */
  readonly fireworks?: true;
}

/** What stands in a zone during some steps, on top of its plan. */
export interface DecorDef {
  readonly zone: ZoneKey;
  readonly steps: readonly StepId[];
  readonly props: Plan['props'];
  /** Only if this is the rival's house. */
  readonly rivalOf?: HouseId;
  /** What of the zone's own plan is put away for it. */
  readonly without?: PropKey;
  /** Only if the last climax ended so. */
  readonly ending?: StoryEnding;
  /** That climax, whichever came after it. */
  readonly of?: ClimaxId;
  /** Not once the player caught one: there is only one of them. */
  readonly unlessCaught?: SpeciesId | undefined;
  /** Only until, or only once, this is past. */
  readonly until?: BeatId;
  readonly after?: BeatId;
  /** It shuts a way: gone at once when the story opens it, not on the next visit. */
  readonly barrier?: true;
}

/** One thing, or one of two by whether a moment was lived: an advice the player gave, say. */
export type Kept<T extends string> = T | { readonly beat: BeatId; readonly yes: T; readonly no: T };

/** What is said, or what is said by how the climax ended: soothed or repelled (data/climax.ts). */
export type Told = Kept<DialogueId> | Readonly<Record<StoryEnding, DialogueId>>;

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
  /** What someone does then (data/acts.ts). */
  readonly act?: ActId;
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
  readonly sheet: Kept<SheetKey>;
  readonly steps: readonly StepId[];
  /** Said when the player turns to them. */
  readonly dialogue: Told;
  /** Only once this is past. */
  readonly after?: BeatId;
  /** In file behind the first, in their order. */
  readonly behind?: true;
  /** What they hold before them, that shines (data/embers.ts). */
  readonly carries?: 'embers';
}

/** A way the player is held back from, with a word, maybe until a moment is lived (#340). */
export interface HeldWayDef {
  readonly zone: ZoneKey;
  /** The zone the way leads to; or an area of the `story` layer, for a way inside the zone. */
  readonly to: ZoneKey | { readonly area: string };
  readonly steps: readonly StepId[];
  /** All through the steps without it. */
  readonly until?: BeatId;
  readonly dialogue: DialogueId;
}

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
  /** That climax, whichever came after it. */
  readonly of?: ClimaxId;
  /** Not once the player caught one: there is only one of them. */
  readonly unlessCaught?: SpeciesId | undefined;
  /** Only if this is the rival's house: his guardian and his shiki are its own. */
  readonly rivalOf?: HouseId;
  /** Past `until`, they are back at their usual place, not gone. */
  readonly backAfter?: true;
  readonly facing: Direction;
  readonly dialogue: Told;
  /** Kept once they have said it. */
  readonly beat?: BeatId;
  /** They are here for their usual business, such as a lesson: it comes before their dialogue. */
  readonly works?: true;
}

/** Who else has left their usual place meanwhile. */
export interface AbsentDef {
  readonly zone: ZoneKey;
  readonly npc: string;
  readonly steps: readonly StepId[];
}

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
  /** Waits for Arawa to show these traces, by their name (data/traces.ts), or cast by that area of the `story` layer. */
  readonly revealed?: string;
  /** Waits for Akari to go out on that area of the `story` layer. */
  readonly dark?: string;
  /** Waits for Akari to burn on that area of the `story` layer. */
  readonly lit?: string;
  /** Waits for the player to talk to them. */
  readonly asked?: string;
  /** On an area: talking to one of these, whom the objective sends the player to, sets it off too (#591). */
  readonly met?: readonly string[];
  /** Only if that is the way the hidden morale leans, even to light: never said. */
  readonly leaning?: 'light' | 'dark';
  /** Asked first: on any answer but the first, they stay where they are. */
  readonly sure?: DialogueId;
  /** What happens first, before a word (data/acts.ts). */
  readonly before?: ActId;
  /** Who walks in first, from the first of these points to the last, where the cast has them. */
  readonly enters?: Walk;
  /** Someone breaks cover once it is said, and runs to where they stand from then on. */
  readonly bolts?: Walk;
  /** Asked once the dialogue is said. */
  readonly chat?: readonly Exchange[];
  /** Who walks off once it is said, through which points. */
  readonly leaves?: Walk;
  /** What happens once it is said (data/acts.ts). */
  readonly act?: ActId;
  /** Said last, once they are gone. */
  readonly then?: DialogueId;
  /** Time goes by after it (`SKIPS`). */
  readonly skip?: keyof typeof SKIPS;
  /** The year is over once all is said. */
  readonly endsYear?: YearEndId;
  /** The whole game is, that way: its recap, then the title, and the eve again (data/gameEnd.ts). */
  readonly endsGame?: GameEndId;
}

/** Someone's way through points of the `story` layer, in tiles per second. */
export interface Walk {
  readonly npc: string;
  readonly by: readonly string[];
  readonly speed: number;
}

/** Time going by on black: what is read, then where and when the player is back. */
export interface TimeSkip {
  readonly lines: readonly string[];
  /** The clock's hour then. */
  readonly hour: number;
  /** Where the player is back: by their bed unless said. */
  readonly to?: { readonly zone: ZoneKey; readonly spawn: string };
}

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
  /** Only if this is the rival's house. */
  readonly rivalOf?: HouseId;
  /** Only if that climax ended so. */
  readonly ending?: StoryEnding;
  readonly of?: ClimaxId;
  /** Not once the player caught one: there is only one of them. */
  readonly unlessCaught?: SpeciesId | undefined;
  readonly dialogue: Told;
  /** Text key of what confirm does here. */
  readonly prompt?: string;
  /** Kept once read: the spot is gone. */
  readonly beat?: BeatId;
  /** It is a knot (data/knots.ts): Hodoki first, and what is said only once it is open. */
  readonly knot?: true;
  /** Read, time goes by. */
  readonly skip?: keyof typeof SKIPS;
  /** Read, it opens the two circles of types (#149). */
  readonly board?: true;
  /** Read, the year is over. */
  readonly endsYear?: YearEndId;
  /** How it shows on the ground; nothing for part of the map (a bed, a door). */
  readonly look?: SpotLook;
}

/** A duel the story brings, whatever the challenger's usual words: won or lost, the year goes on. */
export interface StoryDuel {
  readonly duel: DuelId;
  readonly step: StepId;
  readonly challenge: DialogueId;
  readonly declined: DialogueId;
  readonly won: DialogueId;
  readonly lost: DialogueId;
  /** Said right after, won or lost. */
  readonly then?: DialogueId;
  readonly beat: BeatId;
  readonly skip: keyof typeof SKIPS;
}

/** Every year of the story, by its number. */
export const STORY: Readonly<Partial<Record<number, YearDef>>> = {
  1: year1,
  2: year2,
  3: year3,
  4: year4,
  5: year5,
  6: year6,
  7: year7,
};
const EVERY_YEAR = Object.values(STORY).filter((year) => year !== undefined);

const all = <T>(part: (year: YearDef) => readonly T[]): readonly T[] => EVERY_YEAR.flatMap(part);
const byStep = <T>(
  part: (year: YearDef) => Readonly<Partial<Record<StepId, T>>>,
): Readonly<Partial<Record<StepId, T>>> =>
  Object.assign({}, ...EVERY_YEAR.map(part)) as Partial<Record<StepId, T>>;

export const SOUGHT = byStep((year) => year.sought);
export const EVENINGS = byStep((year) => year.evenings);
export const GARDEN_MOODS = byStep((year) => year.garden);
export const NIGHT_STEPS: ReadonlySet<StepId> = new Set(all((year) => year.nights));
export const RAIN_STEPS: ReadonlySet<StepId> = new Set(all((year) => year.rains));
export const SNOW_STEPS: ReadonlySet<StepId> = new Set(all((year) => year.snows));
export const MISTS = all((year) => year.mists);
export const CROWDS = all((year) => year.crowds);
export const REVEAL_HINTS: ReadonlySet<StepId> = new Set(all((year) => year.revealHints));
export const LIGHT_HINTS: ReadonlySet<StepId> = new Set(all((year) => year.lightHints));
export const COMPANIONS = all((year) => year.companions);
/** The kitchen and the library: nobody but Ume and Yuki goes in, until the school is empty (docs/year-7.md, step 3). */
const ROOMS_SHUT = EVERY_YEAR.slice(0, 6).flatMap(({ steps }) => steps.map((step) => step.id));
export const HELD_WAYS: readonly HeldWayDef[] = [
  ...all((year) => year.heldWays),
  { zone: 'house', to: 'kitchen', steps: ROOMS_SHUT, dialogue: 'kitchenDoor' },
  { zone: 'classroom', to: 'library', steps: ROOMS_SHUT, dialogue: 'libraryDoor' },
];
/**
 * Whoever is cast during a step has left their usual place, in every zone; with
 * `until`, they are gone altogether once that beat is past and the zone is left.
 */
export const CAST = all((year) => year.cast);
/** Who else has left their usual place meanwhile. */
export const ABSENT = all((year) => year.absent);
export const LINES = all((year) => year.lines);
export const USUAL = all((year) => year.usual);
export const SCENES = all((year) => year.scenes);
/** The rival's, a year each (docs/rival.md); lost, he can be challenged again at his usual place. */
export const STORY_DUELS = all((year) => year.duels);

/** The bamboo across the way to the rice fields, and the steps it stands there: every year, but while they are open. */
export const FIELD_GATE = {
  zone: 'outdoor',
  area: 'field-gate',
  props: [['fieldGate', 1, 15]],
} as const satisfies { zone: ZoneKey; area: string; props: Plan['props'] };
const FIELDS_SHUT = EVERY_YEAR.flatMap(({ steps, fieldsOpen }) =>
  steps.map((step) => step.id).filter((id) => !fieldsOpen.includes(id)),
);

/** Bamboo across the path to the port too: the story takes one there, until year 6 has the sea drawn back. */
export const PORT_GATE = {
  zone: 'shrine',
  area: 'port-gate',
  props: [['fieldGate', 15, 28]],
} as const satisfies { zone: ZoneKey; area: string; props: Plan['props'] };
const PORT_SHUT = EVERY_YEAR.slice(0, 5).flatMap(({ steps }) => steps.map((step) => step.id));

export const DECOR: readonly DecorDef[] = [
  { zone: PORT_GATE.zone, steps: PORT_SHUT, props: PORT_GATE.props, barrier: true },
  { zone: FIELD_GATE.zone, steps: FIELDS_SHUT, props: FIELD_GATE.props, barrier: true },
  ...all((year) => year.decor),
];

export const SPOTS: readonly SpotDef[] = [
  ...all((year) => year.spots),
  {
    zone: FIELD_GATE.zone,
    area: FIELD_GATE.area,
    steps: FIELDS_SHUT,
    dialogue: 'fieldGate',
  },
  { zone: PORT_GATE.zone, area: PORT_GATE.area, steps: PORT_SHUT, dialogue: 'portGate' },
  // At any other time.
  { zone: 'house', area: 'bed', dialogue: 'bed' },
  { zone: 'hall', area: 'sealed-door', dialogue: 'door' },
  { zone: 'classroom', area: 'board', dialogue: 'board', board: true },
];

/** The lantern the player carries on those nights: a plain object, not a spell. */
export const HAND_LANTERN = { radius: 150, color: 0xffb35c, intensity: 1.6 } as const;
/** How high a lantern's light hangs, by its radius. */
export const LANTERN_HEIGHT = 0.5;

/** Where a skip ends unless it says otherwise: in the dormitory, by the player's bed. */
export const BED = { zone: 'house', spawn: 'bed' } as const;

/** Once said by its teacher, it opens the two circles of types too (#149). */
export const TYPES_TEACHING: DialogueId = 'kiku';

/**
 * A way that leads elsewhere once the ceremony is past: the port's path goes up
 * to the shrine on the night of the arrival, straight to the school afterwards.
 */
export const DETOURS: readonly {
  readonly from: ZoneKey;
  readonly to: ZoneKey;
  readonly then: { readonly zone: ZoneKey; readonly spawn: string };
  /** From that school year on. */
  readonly since?: number;
}[] = [
  // By the sixth year, one walks up and down between the two (PORT_GATE).
  { from: 'port', to: 'shrine', then: { zone: 'shrine', spawn: 'port-path' }, since: 6 },
  { from: 'port', to: 'shrine', then: { zone: 'outdoor', spawn: 'player' } },
];
