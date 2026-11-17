import type Phaser from 'phaser';
import { MORALE_LIMIT } from '../../data/combat/capture';
import type { Bond } from '../core/combat/model';
import { Morale } from '../core/morale/Morale';

const REGISTRY_KEY = 'progress';

/** What the player has done so far: the save (#11) will keep it. */
export interface Progress {
  readonly morale: Morale;
  /** Every captured creature, oldest first. */
  readonly bonds: Bond[];
}

/** One progress for the whole game, shared by the world, the fight and the debug overlay. */
export function installProgress(game: Phaser.Game): void {
  const progress: Progress = { morale: new Morale(MORALE_LIMIT), bonds: [] };
  game.registry.set(REGISTRY_KEY, progress);
}

export function progressOf(owner: { readonly registry: Phaser.Data.DataManager }): Progress {
  const progress: unknown = owner.registry.get(REGISTRY_KEY);
  if (typeof progress !== 'object' || progress === null || !('morale' in progress)) {
    throw new Error('Progress missing: call installProgress(game) first');
  }
  return progress as Progress;
}

/** Keeps a captured creature and moves the morale its way. */
export function recordBond(progress: Progress, bond: Bond): void {
  progress.bonds.push(bond);
  progress.morale.shift(bond.morale);
}
