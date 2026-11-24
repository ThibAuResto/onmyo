import { rivalHouse } from '../src/core/ceremony/ceremony';
import { RIVAL, type SheetKey } from './characters';
import type { SpeciesId } from './combat/creatures';
import { TYPE_CHART } from './combat/types';
import type { DialogueId } from './dialogues';
import { HOUSE_TYPES, shikiOf, type HouseId } from './houses';
import type { ZoneKey } from './maps/zones';

/**
 * A duel (docs/rival.md): someone on the map challenges the player, then
 * fights with a team, one creature after the other. Never captured. Won once:
 * the save keeps it, and the challenger only talks afterwards.
 */
export interface DuelDef {
  /** Where the challenger stands: a zone, and their name in its `npcs` layer. */
  readonly zone: ZoneKey;
  readonly npc: string;
  /** Text key of the challenger's name, as the fight says it. */
  readonly name: string;
  /** The challenger's look on the map: the NPC's sheet (checked by the tests), tinted. */
  readonly sheet: SheetKey;
  readonly tint: number;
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
}

/** Every duel, by id. Only the rival's of year 1 for now (#117); texts are provisional. */
export const DUELS = {
  rivalYear1: {
    zone: 'outdoor',
    npc: 'rival',
    name: RIVAL.name,
    sheet: RIVAL.sheet,
    tint: RIVAL.tint,
    challenge: 'rivalChallenge',
    accept: 0,
    declined: 'rivalDeclined',
    won: 'rivalWon',
    lost: 'rivalLost',
    done: 'rivalDone',
    // Year 1: his young shiki, and a creature of rank 1 caught since the first course,
    // one the player's shiki is not weak against: rock beats water and forest, wind beats fire.
    team: { ardemont: ['iwabe'], sagemer: ['hayute'], sylvegarde: ['hayute'] },
  },
} as const satisfies Record<string, DuelDef>;

export type DuelId = keyof typeof DUELS;

export const DUEL_IDS = Object.keys(DUELS) as DuelId[];

export function isDuelId(value: string): value is DuelId {
  return Object.hasOwn(DUELS, value);
}

/** The duel whose challenger stands in `zone` under that name, if any. */
export function duelOf(zone: ZoneKey, npc: string): DuelId | null {
  return DUEL_IDS.find((id) => DUELS[id].zone === zone && DUELS[id].npc === npc) ?? null;
}

/**
 * The challenger's whole team, in fighting order: first the rival's shiki,
 * the young of the house whose type the player's shiki beats (docs/rival.md).
 */
export function duelTeam(duel: DuelId, playerHouse: HouseId): SpeciesId[] {
  const rival = rivalHouse(playerHouse, HOUSE_TYPES, TYPE_CHART);
  return [shikiOf(rival), ...DUELS[duel].team[playerHouse]];
}
