import type { SpeciesId } from './combat/creatures';
import type { DialogueId } from './dialogues';
import type { ZoneKey } from './maps/zones';
import type { StoryEnding, StoryRules } from '../src/core/combat/model';

/**
 * A year's climax (docs/story.md, #176): a story encounter with a creature
 * far above the year's rank. Never captured: taming soothes it, binding
 * repels it, and only the spell that ends the fight counts. Once a year:
 * the save keeps the ending. Texts and tuning are provisional.
 */
export interface ClimaxDef {
  /** The year it belongs to: its exam waits for it. */
  readonly year: number;
  /** Where it waits: a zone, and its name in that map's `npcs` layer. */
  readonly zone: ZoneKey;
  readonly npc: string;
  /** The creature fought: wild, of a rank above the year (the tests check it). */
  readonly species: SpeciesId;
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
}

/** Every climax, by id. Only year 1's for now (#188). */
export const CLIMAXES = {
  year1: {
    year: 1,
    // The shrine: always at night, under the moon (data/maps/zones.ts).
    zone: 'shrine',
    npc: 'kuromoya',
    species: 'kuromoya',
    // Rank 1 asks 100 trust and binds at a third of the HP, 40 % with a landed gesture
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
} as const satisfies Record<string, ClimaxDef>;

export type ClimaxId = keyof typeof CLIMAXES;

export const CLIMAX_IDS = Object.keys(CLIMAXES) as ClimaxId[];

export function isClimaxId(value: string): value is ClimaxId {
  return Object.hasOwn(CLIMAXES, value);
}

/** The climax waiting in `zone` under that name, if any. */
export function climaxOf(zone: ZoneKey, npc: string): ClimaxId | null {
  return CLIMAX_IDS.find((id) => CLIMAXES[id].zone === zone && CLIMAXES[id].npc === npc) ?? null;
}

/** The climaxes of a year: the ones its exam waits for. */
export function climaxesOf(year: number): ClimaxId[] {
  return CLIMAX_IDS.filter((id) => CLIMAXES[id].year === year);
}
