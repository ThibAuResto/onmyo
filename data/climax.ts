import { SPECIES, type SpeciesId } from './combat/creatures';
import type { DialogueId } from './dialogues';
import type { DuelId, Strength } from './duels';
import type { HouseId } from './houses';
import type { ZoneKey } from './maps/zones';
import type { StepId } from './story';
import type { SheetKey } from './characters';
import type { SpeciesDef, StoryEnding } from '../src/core/combat/model';

/**
 * A year's climax (docs/story.md, #176): a story encounter with a creature
 * far above the year's rank. Never captured, and no spell takes it: it is
 * fought until it gives in, then the player lets it go (soothed) or sends it
 * back under the seal (repelled). Once a year: the save keeps the ending. Texts and tuning are provisional.
 */
export interface ClimaxDef {
  /** The year it belongs to: its exam waits for it. */
  readonly year: number;
  /** The step of the story it waits during. */
  readonly step: StepId;
  /** Where it waits: a zone, and its name in that map's `npcs` layer, or in the story's cast. */
  readonly zone: ZoneKey;
  readonly npc: string;
  /** The creature fought: wild, of a rank above the year (the tests check it); or, by the player's house, its own guardian. */
  readonly species: SpeciesId | Readonly<Record<HouseId, SpeciesId>>;
  /** What it goes by that night, and looks like, if not as its kind does. */
  readonly guise?: Readonly<Record<HouseId, { readonly name: string; readonly sheet: SheetKey }>>;
  /** Drawn so that night, if not as its kind is. */
  readonly sheet?: SheetKey;
  /** Its strength that night, if not what it has when wild. */
  readonly strength?: Strength;
  /** The same against a house whose shiki it is weak to: as hard a night for everyone. */
  readonly against?: Partial<Record<HouseId, Strength>>;
  /** Added to the hidden morale gauge, by ending: more than a capture moves it. */
  readonly morale: Readonly<Record<StoryEnding, number>>;
  /** The meeting: it ends on the answers, `accept` among them starts the fight. */
  readonly meet: DialogueId;
  readonly accept: number;
  /** Once it gives in: the player's answer, to let it go or to seal it, is the ending. */
  readonly choose: DialogueId;
  /** What is said: on « not now », after a loss, by ending. */
  readonly declined: DialogueId;
  readonly lost: DialogueId;
  readonly ended: Readonly<Record<StoryEnding, DialogueId>>;
  /**
   * Who lends their shiki that night, by the duel that tells which: it takes the
   * last place, far weaker than in that duel, or it would win the fight alone.
   */
  readonly ally?: { readonly duel: DuelId; readonly strength: Strength };
  /** So big that one stands before it from afar: an area of its map, met by stepping in. */
  readonly reach?: string;
  /** Once over, the zone is laid out anew: where the player stands then. */
  readonly after?: string;
}

/** The share of its HP at which a climax's creature gives in. */
export const YIELDS_AT = 0.25;

/** What the answers of `choose` lead to, in their order. */
export const CHOSEN: readonly StoryEnding[] = ['soothed', 'repelled'];

/** Every climax, by id, one a year. */
export const CLIMAXES = {
  year1: {
    year: 1,
    step: 'climax',
    // The shrine: always at night, under the moon (data/maps/zones.ts).
    zone: 'shrine',
    npc: 'kuromoya',
    species: 'kuromoya',
    // A capture moves it by 10: the climax is a key decision.
    morale: { soothed: 25, repelled: -25 },
    meet: 'climaxMeet',
    choose: 'climaxChoose',
    accept: 0,
    declined: 'climaxDeclined',
    lost: 'climaxLost',
    ended: { soothed: 'climaxSoothed', repelled: 'climaxRepelled' },
  },
  // The wolf who sees travellers home, between the sleepers and those who look for them (docs/year-2.md).
  year2: {
    year: 2,
    step: 'y2Wolf',
    zone: 'hearth',
    npc: 'okuro',
    species: 'okuro',
    // He stands between them and the sleepers: far stronger than alone (data/combat/creatures.ts).
    strength: { hp: 105, attack: 19, defense: 11 },
    morale: { soothed: 25, repelled: -25 },
    meet: 'y2OkuroMeet',
    choose: 'y2OkuroChoose',
    accept: 0,
    declined: 'y2OkuroDeclined',
    lost: 'y2OkuroLost',
    ended: { soothed: 'y2OkuroSoothed', repelled: 'y2OkuroRepelled' },
    ally: { duel: 'rivalYear2', strength: { hp: 45, attack: 12, defense: 10 } },
    after: 'wolf',
  },
  // The clam who remembers the island, alone with the player: Ren keeps the fire (docs/year-3.md).
  year3: {
    year: 3,
    step: 'y3Shinro',
    zone: 'strand',
    npc: 'shinro',
    species: 'shinro',
    // She keeps everyone in her dream: far stronger than asleep on her strand (data/combat/creatures.ts).
    strength: { hp: 100, attack: 22, defense: 11 },
    morale: { soothed: 25, repelled: -25 },
    meet: 'y3ShinroMeet',
    choose: 'y3ShinroChoose',
    accept: 0,
    declined: 'y3ShinroDeclined',
    lost: 'y3ShinroLost',
    ended: { soothed: 'y3ShinroSoothed', repelled: 'y3ShinroRepelled' },
    after: 'shinro',
  },
  // The catfish under the ice, nailed there by a stone: Ren holds the shore (docs/year-4.md).
  year4: {
    year: 4,
    step: 'y4Yurazu',
    zone: 'pass',
    npc: 'yurazu',
    species: 'yurazu',
    // Nailed under the ice, he shakes the whole island: far stronger than in his hollow (data/combat/creatures.ts).
    strength: { hp: 100, attack: 22, defense: 10 },
    // Fire beats rock: without this, Ardemont's shiki wins alone.
    against: { ardemont: { hp: 130, attack: 26, defense: 10 } },
    morale: { soothed: 25, repelled: -25 },
    meet: 'y4YurazuMeet',
    choose: 'y4YurazuChoose',
    accept: 0,
    declined: 'y4YurazuDeclined',
    lost: 'y4YurazuLost',
    ended: { soothed: 'y4YurazuSoothed', repelled: 'y4YurazuRepelled' },
    after: 'ice',
  },
  // The shadow at the head of the parade, as big as everyone's fear: nobody at the player's side (docs/year-5.md).
  year5: {
    year: 5,
    step: 'y5Parade',
    zone: 'outdoor',
    npc: 'miagero',
    species: 'miagero',
    // Everyone's fear at its back: far taller, and stronger, than whom one meets later (data/combat/creatures.ts).
    sheet: 'miageroTall',
    strength: { hp: 112, attack: 21, defense: 10 },
    morale: { soothed: 25, repelled: -25 },
    meet: 'y5MiageroMeet',
    choose: 'y5MiageroChoose',
    accept: 0,
    declined: 'y5MiageroDeclined',
    lost: 'y5MiageroLost',
    ended: { soothed: 'y5MiageroSoothed', repelled: 'y5MiageroRepelled' },
    reach: 'parade-reach',
    after: 'parade',
  },
  // The last of the three, the player's: he keeps the door, from everyone (docs/year-6.md, step 10).
  year6: {
    year: 6,
    step: 'y6Keeper',
    zone: 'outdoor',
    npc: 'lastGuardian',
    species: { ardemont: 'aobi', sagemer: 'kawaro', sylvegarde: 'takoro' },
    // Said of a parent: whose young the player's shiki is.
    guise: {
      ardemont: { name: 'Oyaobi', sheet: 'guardianAobiRoused' },
      sagemer: { name: 'Oyawaro', sheet: 'guardianKawaroRoused' },
      sylvegarde: { name: 'Oyatoro', sheet: 'guardianTakoroRoused' },
    },
    strength: { hp: 130, attack: 22, defense: 11 },
    morale: { soothed: 25, repelled: -25 },
    meet: 'y6KeeperMeet',
    choose: 'y6KeeperChoose',
    accept: 0,
    declined: 'y6KeeperDeclined',
    lost: 'y6KeeperLost',
    ended: { soothed: 'y6KeeperUntied', repelled: 'y6KeeperTied' },
    ally: { duel: 'rivalYear6', strength: { hp: 45, attack: 11, defense: 10 } },
    after: 'keeper-after',
  },
} as const satisfies Record<string, ClimaxDef>;

export type ClimaxId = keyof typeof CLIMAXES;

export const CLIMAX_IDS = Object.keys(CLIMAXES) as ClimaxId[];

export function isClimaxId(value: string): value is ClimaxId {
  return Object.hasOwn(CLIMAXES, value);
}

/** Which creature it is, for a player of that house. */
export function climaxSpecies(id: ClimaxId, house: HouseId): SpeciesId {
  const { species }: ClimaxDef = CLIMAXES[id];
  return typeof species === 'string' ? species : species[house];
}

/** Its creature as it fights that night. */
export function climaxFoe(id: ClimaxId, house: HouseId): SpeciesDef {
  const { strength, against, guise, sheet }: ClimaxDef = CLIMAXES[id];
  return {
    ...SPECIES[climaxSpecies(id, house)],
    ...(sheet && { sheet }),
    ...guise?.[house],
    ...strength,
    ...against?.[house],
  };
}

/** The climax waiting in `zone` under that name, if any. */
export function climaxOf(zone: ZoneKey, npc: string): ClimaxId | null {
  return CLIMAX_IDS.find((id) => CLIMAXES[id].zone === zone && CLIMAXES[id].npc === npc) ?? null;
}

/** Whose shiki fights beside the player's in that climax, if anyone's. */
export const allyOf = (id: ClimaxId): NonNullable<ClimaxDef['ally']> | null =>
  (CLIMAXES[id] as ClimaxDef).ally ?? null;

/** The climaxes of a year: the ones its exam waits for. */
export function climaxesOf(year: number): ClimaxId[] {
  return CLIMAX_IDS.filter((id) => CLIMAXES[id].year === year);
}
