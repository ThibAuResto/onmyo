import { RIVAL, type SheetKey } from './characters';
import type { SpeciesDef } from '../src/core/combat/model';
import { SPECIES, type SpeciesId } from './combat/creatures';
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
  /** A year's exam (data/exams.ts): the examiner fights with the team alone, no shiki first, and only when they examine. */
  readonly exam?: true;
}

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

/** The year's duel whose challenger stands in `zone` under that name, if any; an exam's is asked for by the exam. */
export function duelOf(zone: ZoneKey, npc: string, year: number): DuelId | null {
  return (
    DUEL_IDS.find((id) => {
      const def: DuelDef = DUELS[id];
      return def.exam !== true && def.year === year && def.zone === zone && def.npc === npc;
    }) ?? null
  );
}

/** Whom the challenger fields against a player of `house`, in order. */
export function fieldOf(duel: DuelId, house: HouseId): SpeciesId[] {
  const { team, exam }: DuelDef = DUELS[duel];
  return exam === true ? [...team[house]] : duelTeam(house, team, HOUSE_TYPES, TYPE_CHART, shikiOf);
}

/** The duel's team as it fights: the first, then the others, as strong as they have become. */
export function duelists({ grown, trained }: DuelDef, team: readonly SpeciesId[]): SpeciesDef[] {
  return team.map((id, i) => ({ ...SPECIES[id], ...(i === 0 ? grown : trained) }));
}
