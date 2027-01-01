import { RIVAL, type SheetKey } from './characters';
import type { CaptureMethod, SpeciesDef } from '../src/core/combat/model';
import { SPECIES, type SpeciesId } from './combat/creatures';
import { ownSpecies } from './combat/darkness';
import { TYPE_CHART } from './combat/types';
import { duelTeam } from '../src/core/ceremony/ceremony';
import type { DialogueId } from './dialogues';
import { HOUSE_TYPES, shikiOf, type HouseId } from './houses';
import type { ZoneKey } from './maps/zones';

/**
 * A duel (docs/rival.md): someone on the map challenges the player, then
 * fights with a team, one creature after the other. Never captured. Won once:
 * the save keeps it, and the challenger only talks afterwards.
 */
export interface DuelDef {
  /** The school year it is fought in. */
  readonly year: number;
  /** Where the challenger stands: a zone, and their name in its `npcs` layer. */
  readonly zone: ZoneKey;
  readonly npc: string;
  /** Text key of the challenger's name, as the fight says it. */
  readonly name: string;
  /** The challenger's look on the map: the NPC's sheet (checked by the tests). */
  readonly sheet: SheetKey;
  /** The challenge: it ends on the answers, `accept` among them starts the fight. */
  readonly challenge: DialogueId;
  readonly accept: number;
  /** What the challenger says: on « not now », after a win, after a loss, once won. */
  readonly declined: DialogueId;
  readonly won: DialogueId;
  readonly lost: DialogueId;
  readonly done: DialogueId;
  /**
   * Who fights after the challenger's shiki, in order, by the player's house:
   * never a type strong against the player's shiki (docs/rival.md, the tests check it).
   */
  readonly team: Readonly<Record<HouseId, readonly SpeciesId[]>>;
  /** What the challenger's shiki has become, if it no longer fights as a young one. */
  readonly grown?: Strength;
  /** The same of those behind it, trained since they were caught. */
  readonly trained?: Strength;
  /**
   * One more, last, which the player never saw: the morale says which (GAME_DESIGN.md §6).
   * It is where he sways: bound when the player leans to light, tamed and too young when to darkness.
   */
  readonly swayed?: Readonly<Record<Leaning, { readonly species: SpeciesId } & Strength>>;
  /** A year's exam (data/exams.ts): the examiner fights with the team alone, no shiki first, and only when they examine. */
  readonly exam?: true;
  /** The shiki comes last, for once. */
  readonly shikiLast?: true;
  /** No shiki opens it: the team alone. */
  readonly noShiki?: true;
  /** The one the player set free or bound at the exam of year 1, by its place: it may remember. */
  readonly met?: number;
  /** Which of the field he bound, by their place in it: an ofuda on each. */
  readonly bound?: Readonly<Record<Leaning, readonly number[]>>;
  /** The one of those that went over to darkness (data/combat/darkness.ts). */
  readonly turned?: Readonly<Partial<Record<Leaning, number>>>;
  /** What the challenger says as each comes in, by its place in the field: text keys. */
  readonly banter?: Readonly<Record<Leaning, readonly string[]>>;
  /** An act of the story brings it (data/barred.ts): talking to the challenger never does. */
  readonly byAct?: true;
}

/** Which way the hidden morale leans; even, to light. */
export type Leaning = 'light' | 'dark';
export const leaningOf = (morale: number): Leaning => (morale < 0 ? 'dark' : 'light');

export interface Strength {
  readonly hp: number;
  readonly attack: number;
  readonly defense: number;
}

/** Every duel, by id. The rival's, one a year (docs/rival.md). */
export const DUELS = {
  rivalYear1: {
    year: 1,
    zone: 'outdoor',
    npc: 'rival',
    name: RIVAL.name,
    sheet: RIVAL.sheet,
    challenge: 'rivalChallenge',
    accept: 0,
    declined: 'rivalDeclined',
    won: 'rivalWon',
    lost: 'rivalLost',
    done: 'rivalDone',
    // Year 1: his young shiki, and a creature of rank 1 caught since the first course,
    // one the player's shiki is not weak against: rock beats water and forest, wind beats fire.
    team: { ardemont: ['iwabe'], sagemer: ['hayute'], sylvegarde: ['hayute'] },
    grown: { hp: 44, attack: 13, defense: 10 },
  },
  rivalYear2: {
    year: 2,
    zone: 'fields',
    npc: 'rival',
    name: RIVAL.name,
    sheet: RIVAL.sheet,
    challenge: 'y2RenWater',
    accept: 0,
    declined: 'y2RenDeclined',
    won: 'y2RenWon',
    lost: 'y2RenLost',
    done: 'y2RenPact',
    // His shiki alone: the second place is empty, and that is the point (docs/year-2.md).
    team: { ardemont: [], sagemer: [], sylvegarde: [] },
    // Alone against a team of four: strong enough to down two of them (duels.test.ts).
    grown: { hp: 120, attack: 16, defense: 12 },
  },
  rivalYear3: {
    year: 3,
    zone: 'village',
    npc: 'rival',
    name: RIVAL.name,
    sheet: RIVAL.sheet,
    challenge: 'y3RenAsks',
    accept: 0,
    declined: 'y3RenLater',
    won: 'y3RenWon',
    lost: 'y3RenLost',
    done: 'y3RenKeeps',
    // The one he found again, then one of the coast: of the type of the player's shiki, so neither beats the other.
    team: {
      ardemont: ['iwabe', 'isabi'],
      sagemer: ['hayute', 'tsuyuma'],
      sylvegarde: ['hayute', 'hamatsu'],
    },
    // Three against four: one or two of them go down (duels.test.ts).
    grown: { hp: 70, attack: 15, defense: 11 },
    trained: { hp: 56, attack: 14, defense: 10 },
  },
  rivalYear4: {
    year: 4,
    zone: 'outdoor',
    npc: 'rival',
    name: RIVAL.name,
    sheet: RIVAL.sheet,
    challenge: 'y4RenShow',
    accept: 0,
    declined: 'y4RenShowLater',
    won: 'y4RenShowWon',
    lost: 'y4RenShowLost',
    done: 'y4RenShowDone',
    // Last year's three, and one of those that fled the rice field.
    team: {
      ardemont: ['iwabe', 'tadoro', 'isabi'],
      sagemer: ['hayute', 'teruga', 'tsuyuma'],
      sylvegarde: ['hayute', 'tsuzumo', 'hamatsu'],
    },
    grown: { hp: 62, attack: 13, defense: 11 },
    trained: { hp: 49, attack: 11, defense: 9 },
  },
  // The other way round: the player bars the torii (docs/year-5.md, step 9).
  rivalYear5: {
    year: 5,
    zone: 'outdoor',
    npc: 'rival',
    name: RIVAL.name,
    sheet: RIVAL.sheet,
    challenge: 'y5RenMove',
    accept: 0,
    declined: 'y5RenWaits',
    won: 'y5RenBeaten',
    lost: 'y5RenWins',
    done: 'y5RenBeaten',
    // Last year's four, and one more.
    team: {
      ardemont: ['iwabe', 'tadoro', 'isabi'],
      sagemer: ['hayute', 'teruga', 'tsuyuma'],
      sylvegarde: ['hayute', 'tsuzumo', 'hamatsu'],
    },
    grown: { hp: 62, attack: 13, defense: 11 },
    trained: { hp: 43, attack: 10, defense: 9 },
    swayed: {
      light: { species: 'madeka', hp: 34, attack: 10, defense: 7 },
      dark: { species: 'oboroga', hp: 30, attack: 10, defense: 7 },
    },
    byAct: true,
  },
  // « Like the first time » (docs/year-6.md, step 9): five again, but he went the player's other way.
  rivalYear6: {
    year: 6,
    zone: 'outdoor',
    npc: 'rival',
    name: RIVAL.name,
    sheet: RIVAL.sheet,
    challenge: 'y6RenOnceMore',
    accept: 0,
    declined: 'y6RenNotYet',
    won: 'y6RenBeaten',
    lost: 'y6RenWins',
    done: 'y6RenBeaten',
    team: {
      ardemont: ['iwabe', 'tadoro', 'isabi'],
      sagemer: ['hayute', 'teruga', 'tsuyuma'],
      sylvegarde: ['hayute', 'tsuzumo', 'hamatsu'],
    },
    grown: { hp: 62, attack: 13, defense: 11 },
    trained: { hp: 43, attack: 10, defense: 9 },
    // The one that trembled last year, grown.
    swayed: {
      light: { species: 'madeka', hp: 46, attack: 11, defense: 8 },
      dark: { species: 'oboroga', hp: 46, attack: 11, defense: 8 },
    },
    bound: { light: [2, 3, 4], dark: [] },
    turned: { light: 2 },
    banter: {
      light: [
        'battle.ren.elbow',
        'battle.ren.remembers',
        'battle.ren.obeys',
        'battle.ren.seasick',
        'battle.ren.still',
      ],
      dark: [
        'battle.ren.elbow',
        'battle.ren.remembers',
        'battle.ren.untied',
        'battle.ren.seasick',
        'battle.ren.trembled',
      ],
    },
    byAct: true,
  },
  // The great hall, two against one (docs/year-7.md, step 9): four of those he keeps quiet.
  senseiYear7: {
    year: 7,
    zone: 'hall',
    npc: 'sensei',
    name: 'npc.sensei.name',
    sheet: 'senseiBroom',
    challenge: 'y7HoshiAsks',
    accept: 0,
    declined: 'y7HoshiSweeps',
    won: 'y7LastOneDown',
    lost: 'y7HoshiGentle',
    done: 'y7LastOneDown',
    // The last is the one of the first exam: bound for six years, it went over to darkness.
    team: {
      ardemont: ['taruhi', 'obiko', 'isabi', 'hayute'],
      sagemer: ['taruhi', 'obiko', 'tsuyuma', 'hayute'],
      sylvegarde: ['taruhi', 'obiko', 'hamatsu', 'hayute'],
    },
    noShiki: true,
    grown: { hp: 46, attack: 12, defense: 8 },
    trained: { hp: 46, attack: 12, defense: 8 },
    bound: { light: [0, 1, 2, 3], dark: [0, 1, 2, 3] },
    turned: { light: 3, dark: 3 },
    met: 3,
    banter: {
      light: [
        'battle.hoshi.calm',
        'battle.hoshi.cried',
        'battle.hoshi.brushed',
        'battle.hoshi.exam',
      ],
      dark: [
        'battle.hoshi.calm',
        'battle.hoshi.cried',
        'battle.hoshi.brushed',
        'battle.hoshi.exam',
      ],
    },
    byAct: true,
  },
  // Before the door, the other ending's defender (docs/year-7.md, step 10): his shiki last, for once.
  rivalYear7: {
    year: 7,
    zone: 'threshold',
    npc: 'rival',
    name: RIVAL.name,
    sheet: RIVAL.sheet,
    challenge: 'y7RenLast',
    accept: 0,
    declined: 'y7RenNoHurry',
    won: 'y7RenCounts',
    lost: 'y7RenBreath',
    done: 'y7RenStays',
    team: {
      ardemont: ['tadoro', 'isabi', 'taruhi'],
      sagemer: ['teruga', 'tsuyuma', 'obiko'],
      sylvegarde: ['tsuzumo', 'hamatsu', 'taruhi'],
    },
    shikiLast: true,
    grown: { hp: 52, attack: 12, defense: 9 },
    trained: { hp: 38, attack: 9, defense: 7 },
    swayed: {
      light: { species: 'madeka', hp: 42, attack: 10, defense: 7 },
      dark: { species: 'oboroga', hp: 42, attack: 10, defense: 7 },
    },
    bound: { light: [1, 2, 3], dark: [] },
    turned: { light: 1 },
    banter: {
      light: [
        'battle.renLast.tricks',
        'battle.renLast.tied',
        'battle.renLast.mud',
        'battle.renLast.stands',
        'battle.renLast.last',
      ],
      dark: [
        'battle.renLast.tricks',
        'battle.renLast.look',
        'battle.renLast.mud',
        'battle.renLast.stayed',
        'battle.renLast.last',
      ],
    },
    byAct: true,
  },
  // The exam of year 3 (docs/year-3.md, step 10): Sensei Hoshi, with creatures of the three years.
  senseiYear3: {
    year: 3,
    zone: 'outdoor',
    npc: 'sensei',
    name: 'npc.sensei.name',
    sheet: 'sensei',
    challenge: 'y3ExamReady',
    accept: 0,
    declined: 'y3ExamDeclined',
    won: 'y3ExamPassed',
    lost: 'y3ExamFailed',
    done: 'y3ExamPassed',
    // One of each year, the last of the coast.
    team: {
      ardemont: ['iwabe', 'teruga', 'hamatsu'],
      sagemer: ['hayute', 'tadoro', 'tsuyuma'],
      sylvegarde: ['hayute', 'teruga', 'hamatsu'],
    },
    // Won by a good hand, never by numbers alone: two go down on the way (duels.test.ts).
    grown: { hp: 62, attack: 13, defense: 9 },
    trained: { hp: 58, attack: 13, defense: 9 },
    exam: true,
  },
} as const satisfies Record<string, DuelDef>;

export type DuelId = keyof typeof DUELS;

export const DUEL_IDS = Object.keys(DUELS) as DuelId[];

export function isDuelId(value: string): value is DuelId {
  return Object.hasOwn(DUELS, value);
}

/** Whose shiki fights beside the player's in a duel, and how strong: it takes the team's last place. */
const ALLIES: Readonly<
  Partial<Record<DuelId, { readonly duel: DuelId; readonly strength: Strength }>>
> = {
  senseiYear7: { duel: 'rivalYear6', strength: { hp: 45, attack: 11, defense: 10 } },
};

export const duelAlly = (id: DuelId): NonNullable<(typeof ALLIES)[DuelId]> | null =>
  ALLIES[id] ?? null;

/** The year's duel whose challenger stands in `zone` under that name, if any; an exam's is asked for by the exam. */
export function duelOf(zone: ZoneKey, npc: string, year: number): DuelId | null {
  return (
    DUEL_IDS.find((id) => {
      const def: DuelDef = DUELS[id];
      return (
        def.exam !== true &&
        def.byAct !== true &&
        def.year === year &&
        def.zone === zone &&
        def.npc === npc
      );
    }) ?? null
  );
}

/** Whom the challenger fields against a player of `house`, whose morale leans that way, in order. */
export function fieldOf(duel: DuelId, house: HouseId, leaning: Leaning = 'light'): SpeciesId[] {
  const { team, exam, noShiki, shikiLast, swayed }: DuelDef = DUELS[duel];
  if (exam === true || noShiki === true) return [...team[house]];
  const field = duelTeam(house, team, HOUSE_TYPES, TYPE_CHART, shikiOf);
  const [shiki, ...others] = swayed === undefined ? field : [...field, swayed[leaning].species];
  if (shiki === undefined) return [];
  return shikiLast === true ? [...others, shiki] : [shiki, ...others];
}

/** The duel's team as it fights: the first, the others, then the one that sways, as strong as they have become. */
export function duelists(
  { grown, trained, swayed, bound, turned, met, shikiLast }: DuelDef,
  team: readonly SpeciesId[],
  leaning: Leaning = 'light',
  /** How the player took the exam's creature, years ago; null if nobody remembers. */
  taken: CaptureMethod | null = null,
): SpeciesDef[] {
  const last = team.length - 1;
  const [first, sways] = shikiLast === true ? [last, last - 1] : [0, last];
  return team.map((id, i) => {
    const own = i === sways ? swayed?.[leaning] : undefined;
    const { hp, attack, defense } = own ?? (i === first ? grown : trained) ?? SPECIES[id];
    return {
      ...(turned?.[leaning] === i ? ownSpecies({ species: id, dark: true }) : SPECIES[id]),
      hp,
      attack,
      defense,
      ...(bound?.[leaning].includes(i) === true ? { bound: true as const } : {}),
      ...(met === i && taken !== null ? { knows: taken } : {}),
    };
  });
}
