import type { DialogueId } from './dialogues';
import type { ZoneKey } from './maps/zones';
import type { StepId } from './story';

/**
 * Someone led through the mist by the player's light (docs/year-3.md, step 10):
 * they walk at their own pace, and stop for good once the light is too far.
 */
export interface LeadDef {
  readonly step: StepId;
  readonly zone: ZoneKey;
  /** Who, among those who walk behind (data/story.ts). */
  readonly npc: string;
  /** In tiles per second: slower than a walk (data/gait.ts), so one must wait. */
  readonly pace: number;
  /** From how far from the player they fret, then are lost, in tiles. */
  readonly frets: number;
  readonly lost: number;
  /** The objective while they fret, as a text key. */
  readonly wait: string;
  /** What is said once lost; then it starts again, from that spawn. */
  readonly calls: readonly DialogueId[];
  readonly again: string;
}

export const LEAD: LeadDef = {
  step: 'y3Lead',
  zone: 'woods',
  npc: 'mio',
  pace: 3,
  // The light clears 3.4 tiles (data/light.ts): she frets at its edge.
  frets: 3.5,
  lost: 5.5,
  wait: 'objective.y3LeadWait',
  calls: ['y3MioLost', 'y3PriestFinds'],
  again: 'academy',
};
