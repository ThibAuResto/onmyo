import { SPECIES, type SpeciesId } from './combat/creatures';
import type { DialogueId } from './dialogues';
import type { DuelId } from './duels';
import type { ZoneKey } from './maps/zones';
import type { StepId } from './story';
import type { SpeciesDef, StoryEnding, StoryRules } from '../src/core/combat/model';

/**
 * A year's climax (docs/story.md, #176): a story encounter with a creature
 * far above the year's rank. Never captured: taming soothes it, binding
 * repels it, and only the spell that ends the fight counts. Once a year:
 * the save keeps the ending. Texts and tuning are provisional.
 */
export interface ClimaxDef {
  /** The year it belongs to: its exam waits for it. */
  readonly year: number;
  /** The step of the story it waits during. */
  readonly step: StepId;
  /** Where it waits: a zone, and its name in that map's `npcs` layer, or in the story's cast. */
  readonly zone: ZoneKey;
  readonly npc: string;
  /** The creature fought: wild, of a rank above the year (the tests check it). */
  readonly species: SpeciesId;
  /** Its strength that night, if not what it has when wild. */
  readonly strength?: Pick<SpeciesDef, 'hp' | 'attack' | 'defense'>;
  /** Both spells, harder than at rank 1 (the tests check it). */
  readonly rules: StoryRules;
  /** Added to the hidden morale gauge, by ending: more than a capture moves it. */
  readonly morale: Readonly<Record<StoryEnding, number>>;
  /** The meeting: it ends on the answers, `accept` among them starts the fight. */
  readonly meet: DialogueId;
  readonly accept: number;
  /** What is said: on « not now », after a loss, by ending. */
  readonly declined: DialogueId;
  readonly lost: DialogueId;
  readonly ended: Readonly<Record<StoryEnding, DialogueId>>;
  /** Who lends their shiki that night, by the duel that tells its strength: it takes the last place. */
  readonly ally?: DuelId;
  /** Once over, the zone is laid out anew: where the player stands then. */
  readonly after?: string;
}

/** Every climax, by id, one a year. */
export const CLIMAXES = {
  year1: {
    year: 1,
    step: 'climax',
    // The shrine: always at night, under the moon (data/maps/zones.ts).
    zone: 'shrine',
    npc: 'kuromoya',
    species: 'kuromoya',
    // Rank 1 asks 130 trust and binds at 40 % of the HP, half with a landed gesture
    // (data/combat/capture.ts). Here: 3 healthy casts to soothe it, 2 with landed gestures,
    // and it must be weakened further to repel it (data/combat/creatures.ts sets its strength).
    rules: {
      tame: { goal: 150, gain: 30, healthyGain: 50, healthyShare: 0.5, gestureFactor: 1.5 },
      bind: { maxHpShare: 0.3, gestureHpShare: 0.35 },
    },
    // A capture moves it by 10: the climax is a key decision.
    morale: { soothed: 25, repelled: -25 },
    meet: 'climaxMeet',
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
    strength: { hp: 95, attack: 17, defense: 11 },
    // A step above year 1, for a team of four: five healthy casts, three if every gesture lands.
    rules: {
      tame: { goal: 220, gain: 30, healthyGain: 50, healthyShare: 0.5, gestureFactor: 1.5 },
      bind: { maxHpShare: 0.25, gestureHpShare: 0.32 },
    },
    morale: { soothed: 25, repelled: -25 },
    meet: 'y2OkuroMeet',
    accept: 0,
    declined: 'y2OkuroDeclined',
    lost: 'y2OkuroLost',
    ended: { soothed: 'y2OkuroSoothed', repelled: 'y2OkuroRepelled' },
    ally: 'rivalYear2',
    after: 'wolf',
  },
  // The clam who remembers the island, alone with the player: Ren keeps the fire (docs/year-3.md).
  year3: {
    year: 3,
    step: 'y3Shinro',
    zone: 'strand',
    npc: 'shinro',
    species: 'shinro',
    // Six healthy casts to put her back to sleep, four or five as gestures land.
    rules: {
      tame: { goal: 320, gain: 30, healthyGain: 50, healthyShare: 0.5, gestureFactor: 1.5 },
      bind: { maxHpShare: 0.25, gestureHpShare: 0.32 },
    },
    morale: { soothed: 25, repelled: -25 },
    meet: 'y3ShinroMeet',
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
    // Seven healthy casts to calm him, five or so as gestures land.
    rules: {
      tame: { goal: 340, gain: 30, healthyGain: 50, healthyShare: 0.5, gestureFactor: 1.5 },
      bind: { maxHpShare: 0.25, gestureHpShare: 0.32 },
    },
    morale: { soothed: 25, repelled: -25 },
    meet: 'y4YurazuMeet',
    accept: 0,
    declined: 'y4YurazuDeclined',
    lost: 'y4YurazuLost',
    ended: { soothed: 'y4YurazuSoothed', repelled: 'y4YurazuRepelled' },
    after: 'ice',
  },
} as const satisfies Record<string, ClimaxDef>;

export type ClimaxId = keyof typeof CLIMAXES;

export const CLIMAX_IDS = Object.keys(CLIMAXES) as ClimaxId[];

export function isClimaxId(value: string): value is ClimaxId {
  return Object.hasOwn(CLIMAXES, value);
}

/** Its creature as it fights that night. */
export function climaxFoe(id: ClimaxId): SpeciesDef {
  const { species, strength }: ClimaxDef = CLIMAXES[id];
  return { ...SPECIES[species], ...strength };
}

/** The climax waiting in `zone` under that name, if any. */
export function climaxOf(zone: ZoneKey, npc: string): ClimaxId | null {
  return CLIMAX_IDS.find((id) => CLIMAXES[id].zone === zone && CLIMAXES[id].npc === npc) ?? null;
}

/** Whose shiki fights beside the player's in that climax, if anyone's. */
export const allyOf = (id: ClimaxId): DuelId | null => (CLIMAXES[id] as ClimaxDef).ally ?? null;

/** The climaxes of a year: the ones its exam waits for. */
export function climaxesOf(year: number): ClimaxId[] {
  return CLIMAX_IDS.filter((id) => CLIMAXES[id].year === year);
}
